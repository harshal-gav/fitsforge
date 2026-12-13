'use client';

import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase/client';
import { subscriptionDocSegments } from '@/lib/firebase/paths';
import type { PlanTier, SubscriptionState, SubscriptionStatus } from '@/types';
import { useAuth } from './useAuth';

const DEFAULT_SUBSCRIPTION: SubscriptionState = {
  plan: 'free',
  status: 'free',
  renewsAt: null,
  cancelAtPeriodEnd: false,
  dodoCustomerId: null,
  dodoSubscriptionId: null,
  lastEventId: null,
  updatedAt: null,
};

function hasValidPeriod(renewsAt: string | null): boolean {
  if (!renewsAt) return true;
  const endTime = new Date(renewsAt).getTime();
  return !Number.isNaN(endTime) && endTime > Date.now();
}

function resolvePlanFromDoc(data: Partial<SubscriptionState>): PlanTier {
  const status = data.status ?? 'free';
  const renewsAt = data.renewsAt ?? null;

  if (status === 'active' || status === 'renewed') {
    return hasValidPeriod(renewsAt) ? 'pro' : 'free';
  }
  // Cancelled subscriptions keep Pro access until the end of the paid billing period
  if (status === 'cancelled' && renewsAt) {
    const endTime = new Date(renewsAt).getTime();
    if (!Number.isNaN(endTime) && endTime > Date.now()) {
      return 'pro';
    }
  }
  if (
    data.plan === 'pro' &&
    status !== 'expired' &&
    status !== 'failed' &&
    status !== 'on_hold' &&
    status !== 'past_due'
  ) {
    return hasValidPeriod(renewsAt) ? 'pro' : 'free';
  }
  return 'free';
}

export interface UseSubscriptionResult {
  plan: PlanTier;
  status: SubscriptionStatus;
  renewsAt: string | null;
  cancelAtPeriodEnd: boolean;
  dodoCustomerId: string | null;
  dodoSubscriptionId: string | null;
  loading: boolean;
  subscription: SubscriptionState;
}

export function useSubscription(): UseSubscriptionResult {
  const { user, loading: authLoading } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionState>(DEFAULT_SUBSCRIPTION);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    const db = getFirebaseDb();
    if (!user || !db) {
      setSubscription(DEFAULT_SUBSCRIPTION);
      setLoading(false);
      return;
    }

    setLoading(true);
    const ref = doc(db, ...subscriptionDocSegments(user.uid));

    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        if (!snapshot.exists()) {
          setSubscription(DEFAULT_SUBSCRIPTION);
          setLoading(false);
          return;
        }
        const raw = snapshot.data() as Partial<SubscriptionState>;
        const resolvedPlan = resolvePlanFromDoc(raw);
        setSubscription({
          plan: resolvedPlan,
          status: raw.status ?? (resolvedPlan === 'pro' ? 'active' : 'free'),
          renewsAt: raw.renewsAt ?? null,
          cancelAtPeriodEnd: Boolean(raw.cancelAtPeriodEnd),
          dodoCustomerId: raw.dodoCustomerId ?? null,
          dodoSubscriptionId: raw.dodoSubscriptionId ?? null,
          lastEventId: raw.lastEventId ?? null,
          updatedAt: raw.updatedAt ?? null,
        });
        setLoading(false);
      },
      () => {
        // Fallback cleanly to Free tier if Firestore rules/network fail
        setSubscription(DEFAULT_SUBSCRIPTION);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user, authLoading]);

  return {
    plan: subscription.plan,
    status: subscription.status,
    renewsAt: subscription.renewsAt,
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    dodoCustomerId: subscription.dodoCustomerId,
    dodoSubscriptionId: subscription.dodoSubscriptionId,
    loading: authLoading || loading,
    subscription,
  };
}
