'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { formatReadableDate } from '@/lib/utils/date';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CancelSubscriptionButton } from './CancelSubscriptionButton';
import { ManageSubscriptionButton } from './ManageSubscriptionButton';

export function CancelSubscriptionSection() {
  const { user, loading: authLoading } = useAuth();
  const {
    plan,
    status,
    renewsAt,
    cancelAtPeriodEnd,
    dodoCustomerId,
    loading: subLoading,
  } = useSubscription();

  const isLoading = authLoading || subLoading;
  const isCancelledScheduled = cancelAtPeriodEnd || status === 'cancelled';

  return (
    <Card padding="lg" className="border-border shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
          <ShieldCheck className="h-5 w-5 text-accent-500" />
          Manage &amp; Cancel Subscription
        </h2>
        {plan === 'pro' && (
          <Badge variant="pro">
            {isCancelledScheduled ? 'Cancellation Scheduled' : 'Active Pro Subscriber'}
          </Badge>
        )}
      </div>

      <p className="mt-2 text-sm text-ink-muted">
        Recurring {BRAND_CONFIG.name} Pro subscriptions are cancelled exclusively on this page with
        zero cancellation fees.
      </p>

      <div className="mt-5">
        {isLoading ? (
          <div className="rounded-xl border border-border bg-surface-muted/40 p-4 text-xs text-ink-muted">
            Checking your subscription status...
          </div>
        ) : !user ? (
          <div className="space-y-3 rounded-xl border border-border bg-surface-muted/40 p-4">
            <p className="text-sm text-ink-muted">
              Sign in with the Google or Email account linked to your Pro subscription to manage or
              cancel renewal.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/login?next=/refund-policy">
                <Button size="sm">Sign In to Cancel Subscription</Button>
              </Link>
            </div>
          </div>
        ) : plan === 'pro' ? (
          <div className="space-y-4">
            {isCancelledScheduled ? (
              <div className="space-y-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm">
                <div className="flex items-center gap-2 font-bold text-ink">
                  <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>Subscription Cancelled</span>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Your recurring Pro renewal has been stopped and you will not be billed again.
                  {renewsAt
                    ? ` All Pro features remain active until ${formatReadableDate(renewsAt)}.`
                    : ' All Pro features remain active through the end of your current paid billing cycle.'}
                </p>
                {dodoCustomerId && (
                  <div className="pt-2">
                    <ManageSubscriptionButton returnPath="/refund-policy" size="sm">
                      View Billing Portal &amp; Invoices
                    </ManageSubscriptionButton>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4 rounded-xl border border-border bg-surface-muted/40 p-4">
                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <span className="block uppercase tracking-wider text-ink-muted">
                      Current Plan
                    </span>
                    <span className="mt-0.5 block text-sm font-bold text-ink">
                      {BRAND_CONFIG.name} Pro ({BRAND_CONFIG.pricing.pro.label}/month)
                    </span>
                  </div>
                  {renewsAt && (
                    <div>
                      <span className="flex items-center gap-1 uppercase tracking-wider text-ink-muted">
                        <Calendar className="h-3.5 w-3.5" />
                        Current Period Ends
                      </span>
                      <span className="mt-0.5 block font-mono text-sm font-bold text-ink">
                        {formatReadableDate(renewsAt)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  <CancelSubscriptionButton variant="outline" size="sm">
                    Cancel Subscription
                  </CancelSubscriptionButton>
                  {dodoCustomerId && (
                    <ManageSubscriptionButton returnPath="/refund-policy" size="sm" variant="ghost">
                      Billing Portal
                    </ManageSubscriptionButton>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3 rounded-xl border border-border bg-surface-muted/40 p-4 text-sm text-ink-muted">
            <p>
              You are currently on the <strong className="text-ink">Free plan</strong>. There is no
              active recurring subscription on this account ({user.email}).
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/pricing">
                <Button size="sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  Compare Free vs Pro
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  Open App
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
