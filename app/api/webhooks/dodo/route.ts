import { NextResponse } from 'next/server';
import type { UnwrapWebhookEvent } from 'dodopayments/resources/webhooks/webhooks';
import { getDodoClient, isDodoWebhookConfigured } from '@/lib/dodo/client';
import { getAdminDb, isFirebaseAdminConfigured } from '@/lib/firebase/admin';
import { subscriptionDocPath, webhookIdempotencyDocPath } from '@/lib/firebase/paths';
import type { PlanTier, SubscriptionState, SubscriptionStatus } from '@/types';

export const runtime = 'nodejs';

async function resolveFirebaseUid(
  metadata: Record<string, string> | undefined,
  customerId: string | undefined,
  subscriptionId: string | undefined,
): Promise<string | null> {
  const fromMeta = metadata?.firebaseUid;
  if (fromMeta && fromMeta.trim().length > 0) {
    return fromMeta.trim();
  }

  const db = getAdminDb();
  if (subscriptionId) {
    const subLookup = await db.doc(`dodo_subscriptions/${subscriptionId}`).get();
    const uid = subLookup.data()?.uid as string | undefined;
    if (uid) return uid;
  }

  if (customerId) {
    const custLookup = await db.doc(`dodo_customers/${customerId}`).get();
    const uid = custLookup.data()?.uid as string | undefined;
    if (uid) return uid;
  }

  return null;
}

function deriveCancelledPlan(renewsAt: string | null): PlanTier {
  if (!renewsAt) return 'free';
  const ts = new Date(renewsAt).getTime();
  return !Number.isNaN(ts) && ts > Date.now() ? 'pro' : 'free';
}

function buildUpdateFromEvent(
  event: UnwrapWebhookEvent,
  existing: Partial<SubscriptionState>,
  webhookId: string,
): {
  update: SubscriptionState;
  customerId: string | null;
  subscriptionId: string | null;
} | null {
  const nowIso = new Date().toISOString();

  switch (event.type) {
    case 'subscription.active': {
      const data = event.data;
      return {
        customerId: data.customer.customer_id,
        subscriptionId: data.subscription_id,
        update: {
          plan: 'pro',
          status: 'active',
          renewsAt: data.next_billing_date ?? existing.renewsAt ?? null,
          cancelAtPeriodEnd: Boolean(data.cancel_at_next_billing_date),
          dodoCustomerId: data.customer.customer_id,
          dodoSubscriptionId: data.subscription_id,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.renewed': {
      const data = event.data;
      return {
        customerId: data.customer.customer_id,
        subscriptionId: data.subscription_id,
        update: {
          plan: 'pro',
          status: 'renewed',
          renewsAt: data.next_billing_date ?? existing.renewsAt ?? null,
          cancelAtPeriodEnd: Boolean(data.cancel_at_next_billing_date),
          dodoCustomerId: data.customer.customer_id,
          dodoSubscriptionId: data.subscription_id,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.on_hold': {
      const data = event.data;
      return {
        customerId: data.customer.customer_id,
        subscriptionId: data.subscription_id,
        update: {
          plan: 'free',
          status: 'on_hold',
          renewsAt: data.next_billing_date ?? existing.renewsAt ?? null,
          cancelAtPeriodEnd: Boolean(data.cancel_at_next_billing_date),
          dodoCustomerId: data.customer.customer_id,
          dodoSubscriptionId: data.subscription_id,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.cancelled': {
      const data = event.data;
      const renewsAt = data.next_billing_date ?? existing.renewsAt ?? null;
      return {
        customerId: data.customer.customer_id,
        subscriptionId: data.subscription_id,
        update: {
          plan: deriveCancelledPlan(renewsAt),
          status: 'cancelled',
          renewsAt,
          cancelAtPeriodEnd: true,
          dodoCustomerId: data.customer.customer_id,
          dodoSubscriptionId: data.subscription_id,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.expired': {
      const data = event.data;
      return {
        customerId: data.customer.customer_id,
        subscriptionId: data.subscription_id,
        update: {
          plan: 'free',
          status: 'expired',
          renewsAt: data.next_billing_date ?? existing.renewsAt ?? null,
          cancelAtPeriodEnd: false,
          dodoCustomerId: data.customer.customer_id,
          dodoSubscriptionId: data.subscription_id,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.failed': {
      const data = event.data;
      return {
        customerId: data.customer.customer_id,
        subscriptionId: data.subscription_id,
        update: {
          plan: 'free',
          status: 'failed',
          renewsAt: existing.renewsAt ?? null,
          cancelAtPeriodEnd: false,
          dodoCustomerId: data.customer.customer_id,
          dodoSubscriptionId: data.subscription_id,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.past_due': {
      const data = event.data;
      return {
        customerId: data.customer.customer_id,
        subscriptionId: data.subscription_id,
        update: {
          plan: existing.plan ?? 'free',
          status: 'past_due',
          renewsAt: data.next_billing_date ?? existing.renewsAt ?? null,
          cancelAtPeriodEnd: Boolean(data.cancel_at_next_billing_date),
          dodoCustomerId: data.customer.customer_id,
          dodoSubscriptionId: data.subscription_id,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'payment.succeeded': {
      const data = event.data;
      const subscriptionId = data.subscription_ids[0] ?? existing.dodoSubscriptionId ?? null;
      const currentStatus: SubscriptionStatus =
        existing.status === 'renewed' ? 'renewed' : 'active';
      return {
        customerId: data.customer.customer_id,
        subscriptionId,
        update: {
          plan: 'pro',
          status: currentStatus,
          renewsAt: existing.renewsAt ?? null,
          cancelAtPeriodEnd: Boolean(existing.cancelAtPeriodEnd),
          dodoCustomerId: data.customer.customer_id,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'payment.failed': {
      const data = event.data;
      const subscriptionId = data.subscription_ids[0] ?? existing.dodoSubscriptionId ?? null;
      return {
        customerId: data.customer.customer_id,
        subscriptionId,
        update: {
          plan: 'free',
          status: 'failed',
          renewsAt: existing.renewsAt ?? null,
          cancelAtPeriodEnd: false,
          dodoCustomerId: data.customer.customer_id,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    default:
      return null;
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isFirebaseAdminConfigured() || !isDodoWebhookConfigured()) {
    return NextResponse.json(
      { error: 'Webhook verification or Firebase Admin is not configured.' },
      { status: 503 },
    );
  }

  const webhookId = request.headers.get('webhook-id') ?? '';
  const webhookSignature = request.headers.get('webhook-signature') ?? '';
  const webhookTimestamp = request.headers.get('webhook-timestamp') ?? '';

  if (!webhookId || !webhookSignature || !webhookTimestamp) {
    return NextResponse.json({ error: 'Missing required webhook headers.' }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: UnwrapWebhookEvent;

  try {
    const client = getDodoClient();
    event = client.webhooks.unwrap(rawBody, {
      headers: {
        'webhook-id': webhookId,
        'webhook-signature': webhookSignature,
        'webhook-timestamp': webhookTimestamp,
      },
      key: process.env.DODO_PAYMENTS_WEBHOOK_KEY!,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid Dodo webhook signature.' }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    const idempotencyRef = db.doc(webhookIdempotencyDocPath(webhookId));

    const dataUnknown = event.data as unknown as {
      metadata?: Record<string, string>;
      customer?: { customer_id?: string };
      subscription_id?: string;
      subscription_ids?: string[];
    };

    const customerId = dataUnknown.customer?.customer_id;
    const subscriptionId =
      dataUnknown.subscription_id ?? dataUnknown.subscription_ids?.[0] ?? undefined;

    const uid = await resolveFirebaseUid(dataUnknown.metadata, customerId, subscriptionId);

    const outcome = await db.runTransaction(async (tx) => {
      const seenSnap = await tx.get(idempotencyRef);
      if (seenSnap.exists) {
        return { duplicate: true, updated: false };
      }

      if (!uid) {
        tx.set(idempotencyRef, {
          eventType: event.type,
          processedAt: new Date().toISOString(),
          uid: null,
          note: 'No firebaseUid resolved',
        });
        return { duplicate: false, updated: false };
      }

      const userSubRef = db.doc(subscriptionDocPath(uid));
      const existingSnap = await tx.get(userSubRef);
      const existingData = (
        existingSnap.exists ? existingSnap.data() : {}
      ) as Partial<SubscriptionState>;

      const mapped = buildUpdateFromEvent(event, existingData, webhookId);
      if (mapped) {
        tx.set(userSubRef, mapped.update, { merge: true });
        if (mapped.customerId) {
          tx.set(
            db.doc(`dodo_customers/${mapped.customerId}`),
            { uid, updatedAt: new Date().toISOString() },
            { merge: true },
          );
        }
        if (mapped.subscriptionId) {
          tx.set(
            db.doc(`dodo_subscriptions/${mapped.subscriptionId}`),
            { uid, updatedAt: new Date().toISOString() },
            { merge: true },
          );
        }
      }

      tx.set(idempotencyRef, {
        eventType: event.type,
        processedAt: new Date().toISOString(),
        uid,
      });

      return { duplicate: false, updated: Boolean(mapped) };
    });

    return NextResponse.json({ received: true, ...outcome });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to process Dodo webhook.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
