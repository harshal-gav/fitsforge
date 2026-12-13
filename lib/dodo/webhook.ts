import type { firestore } from 'firebase-admin';
import type { UnwrapWebhookEvent } from 'dodopayments/resources/webhooks/webhooks';
import { subscriptionDocPath, userDocPath, webhookIdempotencyDocPath } from '@/lib/firebase/paths';
import type { PlanTier, SubscriptionState, SubscriptionStatus } from '@/types';

export interface DodoWebhookDeps {
  db: firestore.Firestore;
  getUserByEmail?: (email: string) => Promise<{ uid: string } | null>;
  now?: () => Date;
}

export interface DodoWebhookOutcome {
  duplicate: boolean;
  updated: boolean;
  uid: string | null;
  eventType: string;
}

interface RawWebhookPayload {
  metadata?: Record<string, string>;
  customer?: { customer_id?: string; email?: string };
  subscription_id?: string;
  subscription_ids?: string[];
  payment_id?: string;
  refund_id?: string;
  dispute_id?: string;
  status?: string;
  next_billing_date?: string;
  cancel_at_next_billing_date?: boolean;
  service_periods?: Array<{ subscription_id?: string; ends_at?: string; starts_at?: string }>;
  is_partial?: boolean;
  total_amount?: number;
  amount?: number;
  currency?: string;
}

const REVOCATION_STATUSES = new Set(['failed', 'expired', 'on_hold', 'paused', 'past_due']);

export function computeExpiresAt(candidates: Array<string | null | undefined>, now: Date): string {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const parsed = new Date(candidate);
    if (!Number.isNaN(parsed.getTime()) && parsed > now) {
      return parsed.toISOString();
    }
  }
  return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
}

export function hasActiveExpiry(expiresAt: string | null | undefined, now: Date): boolean {
  if (!expiresAt) return false;
  const ts = new Date(expiresAt).getTime();
  return !Number.isNaN(ts) && ts > now.getTime();
}

function isCurrentSubscription(
  existing: Partial<SubscriptionState>,
  subscriptionId: string | undefined,
): boolean {
  if (!existing.dodoSubscriptionId || !subscriptionId) {
    return true;
  }
  return existing.dodoSubscriptionId === subscriptionId;
}

function resolveMetadataUid(metadata: Record<string, string> | undefined): string | null {
  if (!metadata) return null;
  const candidate =
    metadata.firebaseUid ?? metadata.uid ?? metadata.userId ?? metadata.metadata_uid;
  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    return candidate.trim();
  }
  return null;
}

export async function resolveFirebaseUid(
  payload: RawWebhookPayload,
  deps: DodoWebhookDeps,
): Promise<string | null> {
  const fromMeta = resolveMetadataUid(payload.metadata);
  if (fromMeta) return fromMeta;

  const subscriptionId = payload.subscription_id ?? payload.subscription_ids?.[0];
  if (subscriptionId) {
    const subLookup = await deps.db.doc(`dodo_subscriptions/${subscriptionId}`).get();
    const uid = subLookup.data()?.uid as string | undefined;
    if (uid) return uid;
  }

  const customerId = payload.customer?.customer_id;
  if (customerId) {
    const custLookup = await deps.db.doc(`dodo_customers/${customerId}`).get();
    const uid = custLookup.data()?.uid as string | undefined;
    if (uid) return uid;
  }

  const customerEmail =
    payload.customer?.email ?? payload.metadata?.email ?? payload.metadata?.metadata_email;
  if (customerEmail && deps.getUserByEmail) {
    try {
      const userRecord = await deps.getUserByEmail(customerEmail.trim());
      if (userRecord?.uid) {
        return userRecord.uid;
      }
    } catch {
      // User not found by email in Firebase Auth
    }
  }

  return null;
}

function buildUpdateFromEvent(
  event: UnwrapWebhookEvent,
  existing: Partial<SubscriptionState>,
  webhookId: string,
  now: Date,
): {
  update: SubscriptionState;
  customerId: string | null;
  subscriptionId: string | null;
} | null {
  const nowIso = now.toISOString();
  const data = event.data as unknown as RawWebhookPayload;
  const customerId = data.customer?.customer_id ?? existing.dodoCustomerId ?? null;
  const subscriptionId =
    data.subscription_id ?? data.subscription_ids?.[0] ?? existing.dodoSubscriptionId ?? null;

  switch (event.type) {
    case 'payment.succeeded': {
      if (data.status && data.status !== 'succeeded') {
        return null;
      }
      const renewsAt = computeExpiresAt(
        [data.service_periods?.[0]?.ends_at, data.next_billing_date, existing.renewsAt],
        now,
      );
      const currentStatus: SubscriptionStatus =
        existing.status === 'renewed' ? 'renewed' : 'active';
      return {
        customerId,
        subscriptionId,
        update: {
          plan: 'pro',
          status: currentStatus,
          renewsAt,
          cancelAtPeriodEnd: false,
          dodoCustomerId: customerId,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.active':
    case 'subscription.renewed':
    case 'subscription.unpaused':
    case 'subscription.plan_changed': {
      if (data.status !== 'active') {
        return null;
      }
      const renewsAt = computeExpiresAt([data.next_billing_date, existing.renewsAt], now);
      const nextStatus: SubscriptionStatus =
        event.type === 'subscription.renewed' ? 'renewed' : 'active';
      const cancelAtPeriodEnd = Boolean(data.cancel_at_next_billing_date);
      return {
        customerId,
        subscriptionId,
        update: {
          plan: 'pro',
          status: cancelAtPeriodEnd ? 'cancelled' : nextStatus,
          renewsAt,
          cancelAtPeriodEnd,
          dodoCustomerId: customerId,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.updated': {
      if (!isCurrentSubscription(existing, subscriptionId ?? undefined)) {
        return null;
      }
      const subStatus = typeof data.status === 'string' ? data.status.toLowerCase() : undefined;

      // Dodo sends subscription.updated(active) ahead of charges and when cancelling at period end.
      // Never grant Pro to an unpaid user solely on subscription.updated(active).
      if (subStatus === 'active') {
        const hasValidPro =
          existing.plan === 'pro' && hasActiveExpiry(existing.renewsAt ?? null, now);
        if (!hasValidPro) {
          return null;
        }
        const cancelAtPeriodEnd = Boolean(data.cancel_at_next_billing_date);
        return {
          customerId,
          subscriptionId,
          update: {
            plan: 'pro',
            status: cancelAtPeriodEnd ? 'cancelled' : 'active',
            renewsAt: existing.renewsAt ?? null,
            cancelAtPeriodEnd,
            dodoCustomerId: customerId,
            dodoSubscriptionId: subscriptionId,
            lastEventId: webhookId,
            updatedAt: nowIso,
          },
        };
      }

      if (subStatus === 'cancelled') {
        const renewsAt = data.next_billing_date ?? existing.renewsAt ?? null;
        const keepUntilEnd =
          Boolean(data.cancel_at_next_billing_date) && hasActiveExpiry(renewsAt, now);
        return {
          customerId,
          subscriptionId,
          update: {
            plan: keepUntilEnd ? 'pro' : 'free',
            status: 'cancelled',
            renewsAt: keepUntilEnd ? renewsAt : null,
            cancelAtPeriodEnd: keepUntilEnd,
            dodoCustomerId: customerId,
            dodoSubscriptionId: subscriptionId,
            lastEventId: webhookId,
            updatedAt: nowIso,
          },
        };
      }

      if (subStatus && REVOCATION_STATUSES.has(subStatus)) {
        const mappedStatus = (subStatus === 'paused' ? 'on_hold' : subStatus) as SubscriptionStatus;
        return {
          customerId,
          subscriptionId,
          update: {
            plan: 'free',
            status: mappedStatus,
            renewsAt: null,
            cancelAtPeriodEnd: false,
            dodoCustomerId: customerId,
            dodoSubscriptionId: subscriptionId,
            lastEventId: webhookId,
            updatedAt: nowIso,
          },
        };
      }

      return null;
    }

    case 'subscription.cancelled': {
      if (!isCurrentSubscription(existing, subscriptionId ?? undefined)) {
        return null;
      }
      const renewsAt = data.next_billing_date ?? existing.renewsAt ?? null;
      const keepUntilEnd =
        Boolean(data.cancel_at_next_billing_date) && hasActiveExpiry(renewsAt, now);
      const plan: PlanTier = keepUntilEnd ? 'pro' : 'free';
      return {
        customerId,
        subscriptionId,
        update: {
          plan,
          status: 'cancelled',
          renewsAt: keepUntilEnd ? renewsAt : null,
          cancelAtPeriodEnd: keepUntilEnd,
          dodoCustomerId: customerId,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.expired': {
      if (!isCurrentSubscription(existing, subscriptionId ?? undefined)) {
        return null;
      }
      return {
        customerId,
        subscriptionId,
        update: {
          plan: 'free',
          status: 'expired',
          renewsAt: null,
          cancelAtPeriodEnd: false,
          dodoCustomerId: customerId,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.failed':
    case 'payment.failed':
    case 'payment.cancelled': {
      if (!isCurrentSubscription(existing, subscriptionId ?? undefined)) {
        return null;
      }
      return {
        customerId,
        subscriptionId,
        update: {
          plan: 'free',
          status: 'failed',
          renewsAt: null,
          cancelAtPeriodEnd: false,
          dodoCustomerId: customerId,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.on_hold':
    case 'subscription.paused': {
      if (!isCurrentSubscription(existing, subscriptionId ?? undefined)) {
        return null;
      }
      return {
        customerId,
        subscriptionId,
        update: {
          plan: 'free',
          status: 'on_hold',
          renewsAt: null,
          cancelAtPeriodEnd: false,
          dodoCustomerId: customerId,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'subscription.past_due': {
      if (!isCurrentSubscription(existing, subscriptionId ?? undefined)) {
        return null;
      }
      return {
        customerId,
        subscriptionId,
        update: {
          plan: 'free',
          status: 'past_due',
          renewsAt: null,
          cancelAtPeriodEnd: false,
          dodoCustomerId: customerId,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'refund.succeeded': {
      if (data.is_partial) {
        return null;
      }
      return {
        customerId,
        subscriptionId,
        update: {
          plan: 'free',
          status: 'cancelled',
          renewsAt: null,
          cancelAtPeriodEnd: false,
          dodoCustomerId: customerId,
          dodoSubscriptionId: subscriptionId,
          lastEventId: webhookId,
          updatedAt: nowIso,
        },
      };
    }

    case 'dispute.opened':
    case 'dispute.lost':
    case 'dispute.accepted': {
      return {
        customerId,
        subscriptionId,
        update: {
          plan: 'free',
          status: 'cancelled',
          renewsAt: null,
          cancelAtPeriodEnd: false,
          dodoCustomerId: customerId,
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

export async function processDodoWebhookEvent(
  event: UnwrapWebhookEvent,
  webhookId: string,
  deps: DodoWebhookDeps,
): Promise<DodoWebhookOutcome> {
  const now = deps.now ? deps.now() : new Date();
  const rawPayload = event.data as unknown as RawWebhookPayload;
  const uid = await resolveFirebaseUid(rawPayload, deps);

  if (!uid) {
    // Do not poison idempotency if the customer/UID wasn't matched yet
    return { duplicate: false, updated: false, uid: null, eventType: event.type };
  }

  const idempotencyRef = deps.db.doc(webhookIdempotencyDocPath(webhookId));

  const outcome = await deps.db.runTransaction(async (tx) => {
    const seenSnap = await tx.get(idempotencyRef);
    if (seenSnap.exists) {
      return { duplicate: true, updated: false, uid, eventType: event.type };
    }

    const userSubRef = deps.db.doc(subscriptionDocPath(uid));
    const userDocRef = deps.db.doc(userDocPath(uid));
    const existingSnap = await tx.get(userSubRef);
    const existingData = (
      existingSnap.exists ? existingSnap.data() : {}
    ) as Partial<SubscriptionState>;

    const mapped = buildUpdateFromEvent(event, existingData, webhookId, now);
    if (mapped) {
      tx.set(userSubRef, mapped.update, { merge: true });
      const mirroredEmail =
        rawPayload.customer?.email ??
        rawPayload.metadata?.email ??
        rawPayload.metadata?.metadata_email ??
        undefined;
      tx.set(
        userDocRef,
        {
          uid,
          ...(mirroredEmail ? { email: mirroredEmail } : {}),
          plan: mapped.update.plan,
          isPro: mapped.update.plan === 'pro',
          subscriptionStatus: mapped.update.status,
          renewsAt: mapped.update.renewsAt,
          cancelAtPeriodEnd: mapped.update.cancelAtPeriodEnd,
          dodoCustomerId: mapped.update.dodoCustomerId,
          dodoSubscriptionId: mapped.update.dodoSubscriptionId,
          lastEventId: mapped.update.lastEventId,
          updatedAt: now.toISOString(),
        },
        { merge: true },
      );
      if (mapped.customerId) {
        tx.set(
          deps.db.doc(`dodo_customers/${mapped.customerId}`),
          { uid, updatedAt: now.toISOString() },
          { merge: true },
        );
      }
      if (mapped.subscriptionId) {
        tx.set(
          deps.db.doc(`dodo_subscriptions/${mapped.subscriptionId}`),
          { uid, updatedAt: now.toISOString() },
          { merge: true },
        );
      }
    }

    tx.set(idempotencyRef, {
      eventType: event.type,
      processedAt: now.toISOString(),
      uid,
      subscriptionId: mapped?.subscriptionId ?? rawPayload.subscription_id ?? null,
    });

    return {
      duplicate: false,
      updated: Boolean(mapped),
      uid,
      eventType: event.type,
    };
  });

  return outcome;
}
