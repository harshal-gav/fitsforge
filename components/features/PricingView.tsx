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
  free: string | boolean;
  pro: string | boolean;
}> = [
  { feature: 'Account login & Free/Pro status saved in Firestore', free: true, pro: true },
  { feature: 'Interactive BMR, TDEE, Macro & Protein calculators', free: true, pro: true },
  { feature: '327+ regional food nutrition lookup (Indian/UK/EU/US)', free: true, pro: true },
  { feature: '162+ exercise form guides & movement alternatives', free: true, pro: true },
  { feature: 'Personalized onboarding profile & targets saved in DB', free: false, pro: true },
  {
    feature: 'Workout splits, set/rep logger, swaps & adaptive progression in DB',
    free: false,
    pro: true,
  },
  {
    feature: 'Daily food & water diary, custom foods & full macros/micros in DB',
    free: false,
    pro: true,
  },
  {
    feature: 'Personalized 7-day meal plans, swaps & grocery checklist in DB',
    free: false,
    pro: true,
  },
  {
    feature: 'Weight check-ins, moving-average forecast, measurements & photos in DB',
    free: false,
    pro: true,
  },
  { feature: 'Weekly printable PDF & shareable PNG performance reports', free: false, pro: true },
  {
    feature: 'Automatic cross-device Cloud Firestore sync & JSON backup export',
    free: false,
    pro: true,
  },
];

export function PricingView() {
  const { user } = useAuth();
  const { plan, status, renewsAt, cancelAtPeriodEnd, dodoCustomerId } = useSubscription();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="text-center">
        <Badge variant="accent" className="mb-3">
          Pro Membership · $9.99 USD / month
        </Badge>
        <h1 className="text-3xl font-extrabold text-ink sm:text-5xl">
          Free Calculators &amp; Guides. Full Cloud App for $9.99/mo.
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-ink-muted">
          Use free interactive calculators and our global food/exercise libraries anytime, or unlock
          Pro ($9.99 USD/month) to save workouts, food logs, 7-day meal plans, body progress, and
          reports across devices in Cloud Firestore.
        </p>
      </div>

      {/* Two Column Comparison Cards */}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <Card padding="lg" className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-ink">Free</h2>
              {user && plan === 'free' && <Badge variant="default">Current Plan</Badge>}
            </div>
            <p className="mt-3 font-mono text-4xl font-extrabold text-ink">
              $0 <span className="text-sm font-normal text-ink-muted">/ forever</span>
            </p>
            <p className="mt-2 text-sm text-ink-muted">{BRAND_CONFIG.pricing.free.description}</p>

            <ul className="mt-6 space-y-3 text-sm">
              {COMPARISON_ROWS.map((row) => (
                <li key={row.feature} className="flex items-center justify-between gap-2">
                  <span className={row.free ? 'text-ink' : 'text-ink-muted/60 line-through'}>
                    {row.feature}
                  </span>
                  {row.free === true ? (
                    <Check className="h-4 w-4 shrink-0 text-accent-500" />
                  ) : row.free === false ? (
                    <Minus className="h-4 w-4 shrink-0 text-ink-muted/40" />
                  ) : (
                    <span className="shrink-0 text-xs font-semibold text-ink-muted">
                      {row.free}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <Link
              href={user ? '/dashboard' : '/signup'}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border font-semibold text-ink transition hover:bg-surface-muted"
            >
              {user ? 'Go to Dashboard' : 'Create Free Account'}
            </Link>
          </div>
        </Card>

        <Card
          padding="lg"
          className="flex flex-col justify-between border-2 border-accent-500 shadow-elevated"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-ink">Pro Monthly</h2>
                <Crown className="h-5 w-5 text-accent-500" />
              </div>
              {user && plan === 'pro' ? (
                <Badge variant="pro">Active ({status})</Badge>
              ) : (
                <Badge variant="pro">Best Value</Badge>
              )}
            </div>

            <p className="mt-3 font-mono text-4xl font-extrabold text-ink">
              {BRAND_CONFIG.pricing.pro.label}{' '}
              <span className="text-sm font-normal text-ink-muted">/ month</span>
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

            <ul className="mt-6 space-y-3 text-sm">
              {COMPARISON_ROWS.map((row) => (
                <li key={row.feature} className="flex items-center justify-between gap-2">
                  <span className="font-medium text-ink">{row.feature}</span>
                  {row.pro === true ? (
                    <Check className="h-4 w-4 shrink-0 text-accent-500" />
                  ) : (
                    <span className="shrink-0 text-xs font-bold text-accent-600 dark:text-accent-400">
                      {row.pro}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 space-y-2.5">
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
              <UpgradeButton className="w-full" size="lg" />
            )}
          </div>
        </Card>
      </div>

      {/* Billing FAQ */}
      <div className="mt-16">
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
