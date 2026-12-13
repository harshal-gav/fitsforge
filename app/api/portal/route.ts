import { NextResponse } from 'next/server';
import { getAppBaseUrl, getDodoClient, isDodoConfigured } from '@/lib/dodo/client';
import { findActiveDodoSubscription } from '@/lib/dodo/sync';
import { hasActiveExpiry } from '@/lib/dodo/webhook';
import {
  getAdminAuth,
  getAdminDb,
  isFirebaseAdminConfigured,
  UnauthorizedError,
  verifyFirebaseBearerToken,
} from '@/lib/firebase/admin';
import { subscriptionDocPath, userDocPath } from '@/lib/firebase/paths';
import { portalRequestSchema } from '@/lib/validation/schemas';
import type { SubscriptionState } from '@/types';

export const runtime = 'nodejs';

export async function POST(request: Request): Promise<NextResponse> {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Firebase Admin SDK is not configured on the server.' },
      { status: 503 },
    );
  }
  if (!isDodoConfigured()) {
    return NextResponse.json(
      { error: 'Dodo Payments is not configured on the server.' },
      { status: 503 },
    );
  }

  try {
    const decoded = await verifyFirebaseBearerToken(request);
    const rawBody: unknown = await request.json().catch(() => ({}));
    const parsed = portalRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid portal request payload', issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const db = getAdminDb();
    const subRef = db.doc(subscriptionDocPath(decoded.uid));
    const userRef = db.doc(userDocPath(decoded.uid));
    const subSnap = await subRef.get();
    const existing = subSnap.exists ? (subSnap.data() as Partial<SubscriptionState>) : {};

    let customerId = existing.dodoCustomerId ?? null;
    let subscriptionId = existing.dodoSubscriptionId ?? null;

    // Self-heal missing Dodo IDs by looking up customer/subscription via Firebase Auth email
    if (!customerId || !subscriptionId) {
      const authUser = await getAdminAuth()
        .getUser(decoded.uid)
        .catch(() => null);
      const userEmail = decoded.email ?? authUser?.email ?? null;
      const found = await findActiveDodoSubscription(decoded.uid, userEmail);
      customerId = customerId ?? found.customerId;
      subscriptionId = subscriptionId ?? found.subscription?.subscription_id ?? null;

      if (customerId || subscriptionId) {
        const nowIso = new Date().toISOString();
        await subRef.set(
          {
            ...(customerId && { dodoCustomerId: customerId }),
            ...(subscriptionId && { dodoSubscriptionId: subscriptionId }),
            updatedAt: nowIso,
          },
          { merge: true },
        );
      }
    }

    const client = getDodoClient();

    if (parsed.data.action === 'cancel') {
      if (!subscriptionId) {
        return NextResponse.json(
          { error: 'No active Dodo subscription found for your account.' },
          { status: 404 },
        );
      }

      let alreadyCancelled = false;
      let revokeImmediately = false;
      let upstreamNextBilling: string | null = existing.renewsAt ?? null;

      try {
        const updatedSub = await client.subscriptions.update(subscriptionId, {
          cancel_at_next_billing_date: true,
          cancel_reason: 'cancelled_by_customer',
        });
        upstreamNextBilling = updatedSub.next_billing_date ?? upstreamNextBilling;
      } catch {
        // Check whether Dodo already marks it cancelled or expired
        try {
          const retrieved = await client.subscriptions.retrieve(subscriptionId);
          upstreamNextBilling = retrieved.next_billing_date ?? upstreamNextBilling;
          if (
            retrieved.status === 'cancelled' ||
            retrieved.status === 'expired' ||
            retrieved.cancel_at_next_billing_date
          ) {
            alreadyCancelled = true;
            revokeImmediately = retrieved.status === 'expired';
          } else {
            return NextResponse.json(
              { error: 'Failed to cancel subscription with Dodo Payments.' },
              { status: 502 },
            );
          }
        } catch {
          return NextResponse.json(
            { error: 'Failed to cancel subscription with Dodo Payments.' },
            { status: 502 },
          );
        }
      }

      const now = new Date();
      const keepUntilEnd = !revokeImmediately && hasActiveExpiry(upstreamNextBilling, now);
      const nowIso = now.toISOString();

      const nextPlan = keepUntilEnd ? 'pro' : 'free';
      const nextStatus = keepUntilEnd ? 'cancelled' : revokeImmediately ? 'expired' : 'cancelled';
      const nextPayload = {
        plan: nextPlan,
        status: nextStatus,
        renewsAt: keepUntilEnd ? upstreamNextBilling : null,
        cancelAtPeriodEnd: keepUntilEnd,
        ...(customerId && { dodoCustomerId: customerId }),
        dodoSubscriptionId: subscriptionId,
        updatedAt: nowIso,
      };

      await subRef.set(nextPayload, { merge: true });
      await userRef.set(
        {
          uid: decoded.uid,
          plan: nextPlan,
          isPro: keepUntilEnd,
          subscriptionStatus: nextStatus,
          renewsAt: keepUntilEnd ? upstreamNextBilling : null,
          cancelAtPeriodEnd: keepUntilEnd,
          ...(customerId && { dodoCustomerId: customerId }),
          dodoSubscriptionId: subscriptionId,
          updatedAt: nowIso,
        },
        { merge: true },
      );

      return NextResponse.json({
        cancelled: true,
        alreadyCancelled,
        cancelAtPeriodEnd: keepUntilEnd,
        renewsAt: keepUntilEnd ? upstreamNextBilling : null,
      });
    }

    if (!customerId) {
      return NextResponse.json(
        { error: 'No active Dodo customer record found for your account yet.' },
        { status: 404 },
      );
    }

    const baseUrl = getAppBaseUrl(request);
    const returnPath = parsed.data.returnPath?.startsWith('/')
      ? parsed.data.returnPath
      : '/settings';

    const portalSession = await client.customers.customerPortal.create(customerId, {
      return_url: `${baseUrl}${returnPath}`,
    });

    return NextResponse.json({ portalUrl: portalSession.link });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    const message =
      error instanceof Error ? error.message : 'Unable to manage subscription portal.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
