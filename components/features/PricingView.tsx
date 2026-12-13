'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Crown, Minus } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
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
  { feature: 'BMR / TDEE & calorie target calculator', free: true, pro: true },
  { feature: 'Personalized workout split & swaps', free: true, pro: true },
  { feature: 'Adaptive weekly workout regeneration', free: false, pro: true },
  { feature: 'Calorie diary (320+ US, UK, EU & Indian foods)', free: true, pro: true },
  { feature: 'Full macro & micronutrient tracking', free: false, pro: true },
  { feature: 'Personalized meal plan', free: '1 sample day', pro: 'Full 7 days + grocery list' },
  { feature: 'Unlimited meal plan regeneration', free: false, pro: true },
  { feature: 'Weight trend chart & local progress photos', free: true, pro: true },
  { feature: '160+ exercise library & form guides', free: true, pro: true },
  { feature: 'Weekly printable progress reports', free: 'Blurred preview', pro: true },
  { feature: 'AI Fitness & Nutrition Coach', free: false, pro: true },
  { feature: 'JSON backup export & import', free: true, pro: true },
];

export function PricingView() {
  const { user } = useAuth();
  const { plan, status, renewsAt, dodoCustomerId } = useSubscription();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="text-center">
        <Badge variant="accent" className="mb-3">
          USD Pricing · Available Globally
        </Badge>
        <h1 className="text-3xl font-extrabold text-ink sm:text-5xl">
          Start free, upgrade when you want the full edge
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-ink-muted">
          No hidden fees. Manage or cancel anytime through the Dodo Payments customer portal.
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
                {status === 'cancelled' ? 'Access active until ' : 'Next renewal: '}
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
            {plan === 'pro' && dodoCustomerId ? (
              <ManageSubscriptionButton className="w-full" size="lg" />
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
          {[
            {
              q: 'How do payments and taxes work globally?',
              a: 'All plans are priced in USD ($9.99/month) and processed securely via Dodo Payments, supporting major international cards and regional payment methods.',
            },
            {
              q: 'What happens if I cancel Pro?',
              a: 'You retain full Pro access until the end of your current paid billing period. After that, your account gracefully reverts to Free without deleting any of your local logs.',
            },
            {
              q: 'How fast does Pro unlock after checkout?',
              a: 'Immediately after checkout, Dodo sends a signed webhook to update your Firestore subscription document, unlocking all Pro features in real time.',
            },
            {
              q: 'Can I switch units or diet preferences later?',
              a: 'Yes! Toggle metric/imperial (kg/lb, cm/ft-in) or edit dietary preferences and allergies anytime in Settings.',
            },
          ].map((faq) => (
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
