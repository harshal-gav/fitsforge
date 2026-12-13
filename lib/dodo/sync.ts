import type { SubscriptionListResponse } from 'dodopayments/resources/subscriptions';
import { getDodoClient, getDodoProProductId } from '@/lib/dodo/client';
import { computeExpiresAt, hasActiveExpiry } from '@/lib/dodo/webhook';
import { getAdminDb } from '@/lib/firebase/admin';
import { subscriptionDocPath, userDocPath } from '@/lib/firebase/paths';
import type { SubscriptionState } from '@/types';

export interface SyncSubscriptionResult {
  synced: boolean;
  isPro: boolean;
  source: 'firestore' | 'dodo_api' | 'none';
  subscription: Partial<SubscriptionState> | null;
}

function matchesUser(sub: SubscriptionListResponse, uid: string, normalizedEmail: string): boolean {
  const meta = sub.metadata ?? {};
  if (
    meta.firebaseUid === uid ||
    meta.uid === uid ||
    meta.userId === uid ||
    meta.metadata_uid === uid
  ) {
    return true;
  }
  const subEmail = sub.customer?.email?.trim().toLowerCase();
  return Boolean(normalizedEmail && subEmail && subEmail === normalizedEmail);
}

export async function findActiveDodoSubscription(
  uid: string,
  email?: string | null,
): Promise<{ customerId: string | null; subscription: SubscriptionListResponse | null }> {
  const client = getDodoClient();
  const normalizedEmail = email?.trim().toLowerCase() ?? '';
  const targetProductId = getDodoProProductId();

  const candidates: SubscriptionListResponse[] = [];
  let resolvedCustomerId: string | null = null;

  if (normalizedEmail) {
    const custPage = await client.customers.list({ email: normalizedEmail, page_size: 10 });
    for (const cust of custPage.items) {
      if (!cust.customer_id) continue;
      if (!resolvedCustomerId) {
        resolvedCustomerId = cust.customer_id;
      }
      const subPage = await client.subscriptions.list({
        customer_id: cust.customer_id,
        status: 'active',
        page_size: 20,
      });
      candidates.push(...subPage.items);
    }
  }

  if (candidates.length === 0) {
    const recentSubs = await client.subscriptions.list({
      status: 'active',
      page_size: 50,
    });
    candidates.push(...recentSubs.items);
  }

  const matching = candidates.filter((sub) => {
    if (sub.status !== 'active') return false;
    if (targetProductId && sub.product_id && sub.product_id !== targetProductId) {
      return false;
    }
    return matchesUser(sub, uid, normalizedEmail);
  });

  if (matching.length === 0) {
    return { customerId: resolvedCustomerId, subscription: null };
  }

  // Prefer non-cancelled or newest subscription
  matching.sort((a, b) => {
    if (a.cancel_at_next_billing_date !== b.cancel_at_next_billing_date) {
      return a.cancel_at_next_billing_date ? 1 : -1;
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const chosen = matching[0]!;
  return {
    customerId: chosen.customer?.customer_id ?? resolvedCustomerId,
    subscription: chosen,
  };
}

export async function syncSubscriptionFromDodo(
  uid: string,
  email?: string | null,
): Promise<SyncSubscriptionResult> {
  const db = getAdminDb();
  const now = new Date();
  const subRef = db.doc(subscriptionDocPath(uid));
  const userRef = db.doc(userDocPath(uid));
  const existingSnap = await subRef.get();
  const existingData = existingSnap.exists
    ? (existingSnap.data() as Partial<SubscriptionState>)
    : null;

  if (
    existingData?.plan === 'pro' &&
    (existingData.status === 'active' || existingData.status === 'renewed') &&
    hasActiveExpiry(existingData.renewsAt ?? null, now)
  ) {
    await userRef.set(
      {
        uid,
        ...(email ? { email } : {}),
        plan: 'pro',
        isPro: true,
        subscriptionStatus: existingData.status,
        renewsAt: existingData.renewsAt ?? null,
        cancelAtPeriodEnd: Boolean(existingData.cancelAtPeriodEnd),
        dodoCustomerId: existingData.dodoCustomerId ?? null,
        dodoSubscriptionId: existingData.dodoSubscriptionId ?? null,
        updatedAt: now.toISOString(),
      },
      { merge: true },
    );
    return {
      synced: true,
      isPro: true,
      source: 'firestore',
      subscription: existingData,
    };
  }

  const { customerId, subscription } = await findActiveDodoSubscription(uid, email);
  if (!subscription) {
    return {
      synced: false,
      isPro: Boolean(
        existingData?.plan === 'pro' && hasActiveExpiry(existingData.renewsAt ?? null, now),
      ),
      source: 'none',
      subscription: existingData,
    };
  }

  const nowIso = now.toISOString();
  const renewsAt = computeExpiresAt([subscription.next_billing_date], now);
  const cancelAtPeriodEnd = Boolean(subscription.cancel_at_next_billing_date);
  const resolvedCustomerId = subscription.customer?.customer_id ?? customerId ?? null;

  const update: SubscriptionState = {
    plan: 'pro',
    status: cancelAtPeriodEnd ? 'cancelled' : 'active',
    renewsAt,
    cancelAtPeriodEnd,
    dodoCustomerId: resolvedCustomerId,
    dodoSubscriptionId: subscription.subscription_id,
    lastEventId: existingData?.lastEventId ?? 'dodo_sync',
    updatedAt: nowIso,
  };

  await subRef.set(update, { merge: true });
  await userRef.set(
    {
      uid,
      ...(email ? { email } : {}),
      plan: update.plan,
      isPro: true,
      subscriptionStatus: update.status,
      renewsAt: update.renewsAt,
      cancelAtPeriodEnd: update.cancelAtPeriodEnd,
      dodoCustomerId: update.dodoCustomerId,
      dodoSubscriptionId: update.dodoSubscriptionId,
      lastEventId: update.lastEventId,
      updatedAt: nowIso,
    },
    { merge: true },
  );
  if (resolvedCustomerId) {
    await db
      .doc(`dodo_customers/${resolvedCustomerId}`)
      .set({ uid, updatedAt: nowIso }, { merge: true });
  }
  await db
    .doc(`dodo_subscriptions/${subscription.subscription_id}`)
    .set({ uid, updatedAt: nowIso }, { merge: true });

  return {
    synced: true,
    isPro: true,
    source: 'dodo_api',
    subscription: update,
  };
}
