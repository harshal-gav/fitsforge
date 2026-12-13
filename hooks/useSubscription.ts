'use client';

import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase/client';
import { subscriptionDocSegments, userDocSegments } from '@/lib/firebase/paths';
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
    const subRef = doc(db, ...subscriptionDocSegments(user.uid));
    const userRef = doc(db, ...userDocSegments(user.uid));

    let subRaw: Partial<SubscriptionState> | null = null;
    let userRaw: Partial<SubscriptionState> | null = null;
    let subResolved = false;
    let userResolved = false;

    const recompute = () => {
      if (!subResolved && !userResolved) return;

      // Prefer the authoritative subcollection doc when present; fall back to users/{uid}
      const primary = subRaw ?? userRaw;
      if (!primary) {
        setSubscription(DEFAULT_SUBSCRIPTION);
        setLoading(false);
        return;
      }

      const resolvedPrimaryPlan = resolvePlanFromDoc(primary);
      const resolvedFallbackPlan = userRaw ? resolvePlanFromDoc(userRaw) : 'free';
      const resolvedPlan: PlanTier =
        resolvedPrimaryPlan === 'pro' || resolvedFallbackPlan === 'pro' ? 'pro' : 'free';
      const chosen = resolvedPrimaryPlan === 'pro' ? primary : (userRaw ?? primary);

      setSubscription({
        plan: resolvedPlan,
        status: chosen.status ?? (resolvedPlan === 'pro' ? 'active' : 'free'),
        renewsAt: chosen.renewsAt ?? null,
        cancelAtPeriodEnd: Boolean(chosen.cancelAtPeriodEnd),
        dodoCustomerId: chosen.dodoCustomerId ?? primary.dodoCustomerId ?? null,
        dodoSubscriptionId: chosen.dodoSubscriptionId ?? primary.dodoSubscriptionId ?? null,
        lastEventId: chosen.lastEventId ?? null,
        updatedAt: chosen.updatedAt ?? null,
      });
      setLoading(false);
    };

    const unsubSub = onSnapshot(
      subRef,
      (snapshot) => {
        subResolved = true;
        subRaw = snapshot.exists() ? (snapshot.data() as Partial<SubscriptionState>) : null;
        recompute();
      },
      () => {
        subResolved = true;
        recompute();
      },
    );

    const unsubUser = onSnapshot(
      userRef,
      (snapshot) => {
        userResolved = true;
        if (snapshot.exists()) {
          const d = snapshot.data() as Record<string, unknown>;
          const mappedPlan: PlanTier = d.isPro === true || d.plan === 'pro' ? 'pro' : 'free';
          const rawStatus =
            (d.subscriptionStatus as SubscriptionStatus | undefined) ??
            (d.status as SubscriptionStatus | undefined) ??
            'free';
          userRaw = {
            plan: mappedPlan,
            status: rawStatus,
            renewsAt: (d.renewsAt as string | null | undefined) ?? null,
            cancelAtPeriodEnd: Boolean(d.cancelAtPeriodEnd),
            dodoCustomerId: (d.dodoCustomerId as string | null | undefined) ?? null,
            dodoSubscriptionId: (d.dodoSubscriptionId as string | null | undefined) ?? null,
            lastEventId: (d.lastEventId as string | null | undefined) ?? null,
            updatedAt: (d.updatedAt as string | null | undefined) ?? null,
          };
        } else {
          userRaw = null;
        }
        recompute();
      },
      () => {
        userResolved = true;
        recompute();
      },
    );

    return () => {
      unsubSub();
      unsubUser();
    };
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
