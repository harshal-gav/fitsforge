'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle2, Crown, Loader2, RefreshCw } from 'lucide-react';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useSubscription } from '@/hooks/useSubscription';
import { formatReadableDate } from '@/lib/utils/date';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { trackEvent } from '@/lib/analytics/ga';

function CheckoutSuccessInner() {
  const { plan, status, renewsAt, loading } = useSubscription();
  const isUnlocked = plan === 'pro';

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
              Your subscription is active and synced in real time via Firestore. All Pro training,
              meal planning, report, and AI coaching features are unlocked.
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
              <Link href="/dashboard">
                <Button className="w-full sm:w-auto">Go to Dashboard</Button>
              </Link>
              <Link href="/nutrition/meal-plan">
                <Button variant="outline" className="w-full sm:w-auto">
                  Explore 7-Day Meal Plan
                </Button>
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              {loading ? (
                <Loader2 className="h-7 w-7 animate-spin" />
              ) : (
                <RefreshCw className="h-7 w-7 animate-spin" />
              )}
            </div>
            <h1 className="text-2xl font-bold text-ink">Confirming your payment...</h1>
            <p className="mt-2 text-sm text-ink-muted">
              We are listening for the Dodo Payments webhook confirmation in Firestore. This page
              updates automatically as soon as the event arrives (typically 2–5 seconds).
            </p>
            <div className="mt-5 rounded-xl border border-border bg-surface-muted/60 px-4 py-3 text-xs text-ink-muted">
              Current live subscription status: <strong className="uppercase">{status}</strong>
            </div>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/dashboard">
                <Button variant="outline">Continue to Dashboard</Button>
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
