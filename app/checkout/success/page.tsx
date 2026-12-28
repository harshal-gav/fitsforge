'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Crown, Loader2, RefreshCw } from 'lucide-react';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useAppStore } from '@/store/useAppStore';
import { formatReadableDate } from '@/lib/utils/date';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';
import { trackEvent } from '@/lib/analytics/ga';

function CheckoutSuccessInner() {
  const { user, getIdToken } = useAuth();
  const { plan, status, renewsAt, loading } = useSubscription();
  const profile = useAppStore((s) => s.bundle.profile);
  const isUnlocked = plan === 'pro';
  const [syncing, setSyncing] = useState(false);
  const autoSyncedRef = useRef(false);

  const syncWithDodo = useCallback(async () => {
    if (!user || syncing) return;
    setSyncing(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: 'sync' }),
      });
    } catch {
      // Realtime Firestore listener still catches webhook updates
    } finally {
      setSyncing(false);
    }
  }, [user, syncing, getIdToken]);

  useEffect(() => {
    if (!isUnlocked || typeof window === 'undefined') return;
    if (window.sessionStorage.getItem('fitsforge_tracked_pro_purchase')) return;
    window.sessionStorage.setItem('fitsforge_tracked_pro_purchase', '1');
    void trackEvent('purchase', {
      currency: 'USD',
      value: BRAND_CONFIG.pricing.pro.priceUsd,
      item_name: 'FitsForge Pro Monthly',
    });
  }, [isUnlocked]);

  // Fallback sync against Dodo API in case the webhook is delayed
  useEffect(() => {
    if (loading || isUnlocked || !user || autoSyncedRef.current) return;
    autoSyncedRef.current = true;
    const t1 = window.setTimeout(() => {
      void syncWithDodo();
    }, 1200);
    const t2 = window.setTimeout(() => {
      void syncWithDodo();
    }, 5000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [loading, isUnlocked, user, syncWithDodo]);

  const needsSetup = !profile?.onboarded;

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <Card className="w-full max-w-lg text-center" padding="lg">
        {isUnlocked ? (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-ink">
              Welcome to {BRAND_CONFIG.name} Pro!
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              {needsSetup ? (
                <>
                  Your Pro membership ($9.99 USD/month
                  <LocalCurrencyPrice suffix="/month" />) is active. Take 60 seconds to tell us your
                  goal, equipment, and diet so we can generate your custom plan.
                </>
              ) : (
                <>
                  Your Pro membership ($9.99 USD/month
                  <LocalCurrencyPrice suffix="/month" />) is active. Custom workouts, full macro
                  tracking, 7-day meal plans, progress forecasts, and weekly reports are unlocked.
                </>
              )}
            </p>
            <div className="mt-5 rounded-xl border border-border bg-surface-muted/60 p-4 text-left text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Status</span>
                <span className="inline-flex items-center gap-1 font-semibold capitalize text-accent-600 dark:text-accent-400">
                  <Crown className="h-4 w-4" />
                  {status}
                </span>
              </div>
              {renewsAt && (
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-ink-muted">Next renewal</span>
                  <span className="font-mono font-semibold text-ink">
                    {formatReadableDate(renewsAt)}
                  </span>
                </div>
              )}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {needsSetup ? (
                <>
                  <Link href="/onboarding">
                    <Button className="w-full sm:w-auto">
                      Build My Custom Plan (60s)
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/dashboard">
                    <Button variant="outline" className="w-full sm:w-auto">
                      Go to Dashboard
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/dashboard">
                    <Button className="w-full sm:w-auto">
                      Go to Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/nutrition/meal-plan">
                    <Button variant="outline" className="w-full sm:w-auto">
                      Open 7-Day Meal Plan
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              {loading || syncing ? (
                <Loader2 className="h-7 w-7 animate-spin" />
              ) : (
                <RefreshCw className="h-7 w-7 animate-spin" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-ink">Confirming your payment...</h1>
            <p className="mt-2 text-sm text-ink-muted">
              We are verifying your payment and activating your Pro membership. This usually unlocks
              within a few seconds.
            </p>
            <div className="mt-5 rounded-xl border border-border bg-surface-muted/60 px-4 py-3 text-xs text-ink-muted">
              Current live subscription status: <strong className="uppercase">{status}</strong>
            </div>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button onClick={() => void syncWithDodo()} loading={syncing}>
                Verify Payment Now
              </Button>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full sm:w-auto">
                  Continue to Dashboard
                </Button>
              </Link>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <AuthGuard requireOnboarding={false}>
      <CheckoutSuccessInner />
    </AuthGuard>
  );
}
