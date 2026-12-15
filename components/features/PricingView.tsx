'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Crown, Minus } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { PRICING_FAQS } from '@/lib/content/pricing';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { formatReadableDate } from '@/lib/utils/date';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ManageSubscriptionButton } from '@/components/subscription/ManageSubscriptionButton';
import { UpgradeButton } from '@/components/subscription/UpgradeButton';

const COMPARISON_ROWS: Array<{
  feature: string;
  free: boolean;
  pro: boolean;
}> = [
  { feature: 'Free calorie, BMR, macro & protein calculators', free: true, pro: true },
  { feature: '327+ Indian, UK, EU & US food nutrition lookup', free: true, pro: true },
  { feature: '162+ exercise form guides & movement tips', free: true, pro: true },
  { feature: 'Personal daily calorie, protein, carb, fat & water targets', free: false, pro: true },
  { feature: 'Custom weekly workouts + live set tracker & rest timer', free: false, pro: true },
  { feature: '1-tap exercise swaps & automatic next-week weight updates', free: false, pro: true },
  {
    feature: 'Daily food & water log, custom recipes & full vitamin tracking',
    free: false,
    pro: true,
  },
  { feature: '7-day allergy-safe meal plans, 1-tap swaps & grocery list', free: false, pro: true },
  {
    feature: 'Smooth weight trend chart, goal date, measurements & photos',
    free: false,
    pro: true,
  },
  { feature: 'Weekly progress report (PDF & image download)', free: false, pro: true },
  {
    feature: '100% ad-free sync across devices, kg/lb switch & data backup',
    free: false,
    pro: true,
  },
];

export function PricingView() {
  const { user } = useAuth();
  const { plan, status, renewsAt, cancelAtPeriodEnd, dodoCustomerId } = useSubscription();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-14">
      <div className="text-center">
        <Badge variant="pro" className="mb-3">
          <Crown className="h-3.5 w-3.5" />
          Pro Membership · $9.99 USD / month
        </Badge>
        <h1 className="text-2xl font-extrabold text-ink sm:text-5xl">
          One simple plan. Everything included.
        </h1>
        <p className="mx-auto mt-2.5 max-w-2xl text-sm text-ink-muted sm:mt-3 sm:text-base">
          Get custom workouts, 7-day meal plans, daily food &amp; water tracking, weight goal
          forecasts, and weekly reports — all for{' '}
          <strong className="text-ink">$9.99 USD/month</strong>. Cancel anytime.
        </p>
      </div>

      {/* Pricing Cards: 1-column $9.99 Pro on mobile (Free skipped on mobile), 2-column comparison on md+ */}
      <div className="mt-7 grid gap-6 md:mt-10 md:grid-cols-2">
        {/* Free ($0) card — hidden on mobile so users directly see the $9.99 subscription */}
        <Card padding="lg" className="hidden flex-col justify-between md:flex">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-ink">Free Tools</h2>
              {user && plan === 'free' && <Badge variant="default">Current Plan</Badge>}
            </div>
            <p className="mt-3 font-mono text-4xl font-extrabold text-ink">
              $0 <span className="text-sm font-normal text-ink-muted">/ forever</span>
            </p>
            <p className="mt-2 text-sm text-ink-muted">{BRAND_CONFIG.pricing.free.description}</p>

            <div className="mt-5">
              <Link
                href={user ? '/dashboard' : '/signup'}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border font-semibold text-ink transition hover:bg-surface-muted"
              >
                {user ? 'Go to Dashboard' : 'Create Free Account'}
              </Link>
            </div>

            <ul className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
              {COMPARISON_ROWS.map((row) => (
                <li key={row.feature} className="flex items-start justify-between gap-2">
                  <span className={row.free ? 'text-ink' : 'text-ink-muted/60 line-through'}>
                    {row.feature}
                  </span>
                  {row.free ? (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                  ) : (
                    <Minus className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted/40" />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </Card>

        {/* Pro ($9.99/mo) card — 1-column primary card on mobile, right column on desktop */}
        <Card
          padding="lg"
          className="flex flex-col justify-between border-2 border-accent-500 shadow-elevated"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-ink">Pro Monthly</h2>
                <Crown className="h-5 w-5 text-accent-500" />
              </div>
              {user && plan === 'pro' ? (
                <Badge variant="pro">Active ({status})</Badge>
              ) : (
                <Badge variant="pro">Full Access</Badge>
              )}
            </div>

            <p className="mt-3 font-mono text-4xl font-extrabold text-ink">
              {BRAND_CONFIG.pricing.pro.label}{' '}
              <span className="text-sm font-normal text-ink-muted">USD / month</span>
            </p>
            <p className="mt-2 text-sm text-ink-muted">{BRAND_CONFIG.pricing.pro.description}</p>
            {user && plan === 'pro' && renewsAt && (
              <p className="mt-2 text-xs font-semibold text-accent-600 dark:text-accent-400">
                {status === 'cancelled' || cancelAtPeriodEnd
                  ? 'Access active until '
                  : 'Next renewal: '}
                {formatReadableDate(renewsAt)}
              </p>
            )}

            <div className="mt-5 space-y-2">
              {plan === 'pro' || dodoCustomerId ? (
                <>
                  <ManageSubscriptionButton returnPath="/pricing" className="w-full" size="lg" />
                  {plan === 'pro' && !cancelAtPeriodEnd && status !== 'cancelled' && (
                    <Link
                      href="/refund-policy"
                      className="block pt-1 text-center text-xs font-medium text-ink-muted underline hover:text-ink"
                    >
                      Need to cancel? Manage cancellation on Refund Policy
                    </Link>
                  )}
                </>
              ) : (
                <UpgradeButton
                  label={`Subscribe to Pro · ${BRAND_CONFIG.pricing.pro.label}/mo`}
                  className="w-full"
                  size="lg"
                />
              )}
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
                Everything included in Pro ($9.99/mo):
              </p>
              <ul className="space-y-3 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <li key={row.feature} className="flex items-start justify-between gap-2">
                    <span className="font-medium text-ink">{row.feature}</span>
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* Billing FAQ */}
      <div className="mt-14 sm:mt-16">
        <h2 className="text-center text-2xl font-bold text-ink">Pricing &amp; Billing FAQ</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {PRICING_FAQS.map((faq) => (
            <Card key={faq.q} padding="md">
              <h3 className="text-sm font-bold text-ink">{faq.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{faq.a}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
