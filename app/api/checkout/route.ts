import { NextResponse } from 'next/server';
import { BRAND_CONFIG } from '@/lib/config/brand';
import {
  getAppBaseUrl,
  getDodoClient,
  getDodoProProductId,
  isDodoConfigured,
} from '@/lib/dodo/client';
import { syncSubscriptionFromDodo } from '@/lib/dodo/sync';
import { hasActiveExpiry } from '@/lib/dodo/webhook';
import {
  getAdminAuth,
  getAdminDb,
  isFirebaseAdminConfigured,
  UnauthorizedError,
  verifyFirebaseBearerToken,
} from '@/lib/firebase/admin';
import { subscriptionDocPath } from '@/lib/firebase/paths';
import { checkoutRequestSchema } from '@/lib/validation/schemas';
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
      { error: 'Dodo Payments credentials are not configured on the server.' },
      { status: 503 },
    );
  }

  try {
    const decoded = await verifyFirebaseBearerToken(request);

    const rawBody: unknown = await request.json().catch(() => ({}));
    const parsedBody = checkoutRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: 'Invalid checkout request payload', issues: parsedBody.error.flatten() },
        { status: 400 },
      );
    }

    // Fetch authoritative Auth user record so Google and fresh Email/Password users
    // both get up-to-date email + displayName reliably.
    const authUser = await getAdminAuth()
      .getUser(decoded.uid)
      .catch(() => null);
    const customerEmail =
      decoded.email ?? authUser?.email ?? `${decoded.uid}@${BRAND_CONFIG.domain}`;

    if (parsedBody.data.action === 'sync') {
      const syncResult = await syncSubscriptionFromDodo(decoded.uid, customerEmail);
      return NextResponse.json(syncResult);
    }

    // Prevent accidental duplicate Pro checkouts for an active non-cancelled subscriber
    const subSnap = await getAdminDb().doc(subscriptionDocPath(decoded.uid)).get();
    if (subSnap.exists) {
      const existing = subSnap.data() as Partial<SubscriptionState>;
      const activeNotCancelled =
        existing.plan === 'pro' &&
        !existing.cancelAtPeriodEnd &&
        (existing.status === 'active' || existing.status === 'renewed') &&
        hasActiveExpiry(existing.renewsAt ?? null, new Date());

      if (activeNotCancelled) {
        return NextResponse.json(
          {
            error:
              'You already have an active Pro subscription. Open Manage Subscription to update billing.',
            alreadyPro: true,
          },
          { status: 409 },
        );
      }
    }

    const baseUrl = getAppBaseUrl(request);
    const returnPath = parsedBody.data.returnPath?.startsWith('/')
      ? parsedBody.data.returnPath
      : '/checkout/success';
    const cancelPath = parsedBody.data.cancelPath?.startsWith('/')
      ? parsedBody.data.cancelPath
      : '/checkout/cancel';

    const productId = getDodoProProductId()!;
    const client = getDodoClient();

    const rawName = decoded.name ?? authUser?.displayName ?? '';
    const customerName =
      typeof rawName === 'string' && rawName.trim().length > 0
        ? rawName.trim()
        : (customerEmail.split('@')[0] ?? `${BRAND_CONFIG.name} Member`);

    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: {
        email: customerEmail,
        name: customerName,
      },
      minimal_address: true,
      feature_flags: {
        allow_customer_editing_name: false,
        allow_customer_editing_email: false,
        allow_phone_number_collection: false,
        redirect_immediately: true,
      },
      metadata: {
        firebaseUid: decoded.uid,
        uid: decoded.uid,
        email: customerEmail,
        plan: 'pro',
      },
      return_url: `${baseUrl}${returnPath}`,
      cancel_url: `${baseUrl}${cancelPath}`,
    });

    if (!session.checkout_url) {
      return NextResponse.json(
        { error: 'Dodo Payments did not return a checkout URL.' },
        { status: 502 },
      );
    }

    return NextResponse.json({
      checkoutUrl: session.checkout_url,
      sessionId: session.session_id,
    });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    const message = error instanceof Error ? error.message : 'Unable to create checkout session.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
