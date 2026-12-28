'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  Crown,
  Dumbbell,
  Minus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { PRICING_FAQS } from '@/lib/content/pricing';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { formatReadableDate } from '@/lib/utils/date';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';
import { UpgradeButton } from '@/components/subscription/UpgradeButton';

const DAY_ONE_OUTCOMES = [
  {
    icon: Dumbbell,
    title: 'Custom Weekly Workouts',
    desc: 'Home or gym splits with built-in rest timer, 1-tap swaps & weekly progression.',
  },
  {
    icon: CalendarDays,
    title: '7-Day Meal Plan + Grocery List',
    desc: 'Omnivore, Veg, Eggetarian, Vegan, Halal & Keto menus tailored to your calories.',
  },
  {
    icon: Utensils,
    title: '1-Tap Food, Macro & Water Log',
    desc: 'Track 327 everyday & international foods plus custom recipes and vitamins.',
  },
  {
    icon: BarChart3,
    title: 'Goal Forecasts & Weekly PDFs',
    desc: 'Smooth 7-day weight trend, goal date estimate, private photos & scorecards.',
  },
];

const COMPARISON_ROWS: Array<{
  feature: string;
  free: string | boolean;
  pro: string | boolean;
}> = [
  {
    feature: 'BMR, TDEE, Macro & Protein calculators',
    free: true,
    pro: true,
  },
  {
    feature: '327 Food nutrition profiles & 162 exercise form guides',
    free: true,
    pro: true,
  },
  {
    feature: 'Personalized calorie, protein, carb, fat & water targets',
    free: false,
    pro: true,
  },
  {
    feature: 'Custom weekly workouts + live set tracker & rest timer',
    free: false,
    pro: true,
  },
  {
    feature: '1-tap exercise swaps & automatic next-week weights',
    free: false,
    pro: true,
  },
  {
    feature: '7-day allergy-safe meal plans + 1-tap meal logging + grocery list',
    free: false,
    pro: true,
  },
  {
    feature: 'Daily food & water log + custom homemade foods + vitamin totals',
    free: false,
    pro: true,
  },
  {
    feature: 'Weight trend chart, goal date, body measurements & private photos',
    free: false,
    pro: true,
  },
  {
    feature: 'Weekly progress scorecard (PDF & shareable image export)',
    free: false,
    pro: true,
  },
  {
    feature: 'Ad-free multi-device sync, kg/lb switch & JSON backup',
    free: false,
    pro: true,
  },
];

function ReadyFromSignupBanner({ email }: { email: string | null }) {
  const searchParams = useSearchParams();
  if (searchParams.get('ready') !== '1' || !email) return null;
  return (
    <div className="mx-auto mt-6 flex max-w-2xl items-center gap-3 rounded-2xl border border-accent-500/40 bg-accent-500/10 px-4 py-3 text-xs sm:text-sm">
      <CheckCircle2 className="h-5 w-5 shrink-0 text-accent-600 dark:text-accent-400" />
      <p className="text-ink">
        <strong>Step 2 of 2: Account ready ({email}).</strong> Click <strong>Unlock Pro</strong>{' '}
        below to complete checkout and activate your custom plan right away.
      </p>
    </div>
  );
}

export function PricingView() {
  const { user } = useAuth();
  const { plan, status, renewsAt, cancelAtPeriodEnd } = useSubscription();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-14">
      <div className="text-center">
        <Badge variant="pro" className="mb-3">
          <Crown className="h-3.5 w-3.5" />
          FitsForge Pro · $9.99/mo (~$0.33/day)
          <LocalCurrencyPrice />
        </Badge>
        <h1 className="text-2xl font-extrabold text-ink sm:text-5xl">
          Simple Pricing: Free Fitness Tools or $9.99/mo Pro Plan
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-ink-muted sm:text-base">
          Skip juggling separate workout loggers, calorie counters, and meal planners. Get your
          complete ad-free workout, meal plan, and tracking system for{' '}
          <strong className="text-ink">
            $9.99 USD/month
            <LocalCurrencyPrice suffix="/month" />
          </strong>
          .
        </p>
      </div>

      {/* Direct AEO Answer */}
      <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-left text-xs leading-relaxed text-ink sm:text-sm">
        <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
          What Do You Get With FitsForge Pro for $9.99/Month?
        </h2>
        <p className="mt-1">
          FitsForge Free ($0) includes Mifflin-St Jeor calorie and macro calculators, 327 food
          nutrition profiles, and 162 exercise guides with zero ads. Pro ($9.99 USD/month, cancel
          anytime) unlocks custom weekly workouts with a live rest timer, 7-day allergy-safe meal
          plans, daily food and water tracking, weight goal projections, and weekly PDF reports.
        </p>
      </div>

      {user && plan === 'free' && (
        <Suspense fallback={null}>
          <ReadyFromSignupBanner email={user.email} />
        </Suspense>
      )}

      {/* Main Conversion Grid: Pro Hero Card + Free Card */}
      <div className="mt-8 grid gap-6 md:grid-cols-5">
        {/* Pro Card (takes 3 cols on desktop, 1st on mobile) */}
        <Card
          padding="lg"
          className="order-1 flex flex-col justify-between border-2 border-accent-500 shadow-elevated md:order-2 md:col-span-3"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-ink sm:text-2xl">Pro Membership</h2>
                <Crown className="h-5 w-5 text-accent-500" />
              </div>
              {user && plan === 'pro' ? (
                <Badge variant="pro">Active ({status})</Badge>
              ) : (
                <Badge variant="pro">Full System · Best Value</Badge>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-4xl font-extrabold text-ink sm:text-5xl">
                {BRAND_CONFIG.pricing.pro.label}
              </span>
              <span className="text-sm font-medium text-ink-muted">USD / month (~$0.33/day)</span>
            </div>

            <LocalCurrencyPrice variant="card" suffix="/month" showSelector />

            <p className="mt-2.5 text-sm text-ink-muted">{BRAND_CONFIG.pricing.pro.description}</p>

            {user && plan === 'pro' && renewsAt && (
              <p className="mt-2 text-xs font-semibold text-accent-600 dark:text-accent-400">
                {status === 'cancelled' || cancelAtPeriodEnd
                  ? 'Access active until '
                  : 'Next renewal: '}
                {formatReadableDate(renewsAt)}
              </p>
            )}

            <div className="mt-5">
              {plan === 'pro' ? (
                <Link
                  href="/dashboard"
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-accent-600 font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
                >
                  Open App Dashboard
                </Link>
              ) : (
                <UpgradeButton
                  label={`Unlock Pro Now · ${BRAND_CONFIG.pricing.pro.label}/mo`}
                  className="w-full"
                  size="lg"
                />
              )}
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-accent-500" />
                  Unlocks immediately
                </span>
                <span className="inline-flex items-center gap-1">
                  <Smartphone className="h-3 w-3 text-accent-500" />
                  Phone, tablet &amp; laptop sync
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3 text-accent-500" />
                  Cancel renewal anytime in 1 click
                </span>
              </div>
            </div>

            {/* 4 Clear Outcomes */}
            <div className="mt-6 grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
              {DAY_ONE_OUTCOMES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-border bg-surface-muted/45 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-accent-600 dark:text-accent-400" />
                      <p className="text-xs font-bold text-ink">{item.title}</p>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Free Card (2 cols on desktop, 2nd on mobile) */}
        <Card
          padding="lg"
          className="order-2 flex flex-col justify-between md:order-1 md:col-span-2"
        >
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-ink">Free Tools</h2>
              {user && plan === 'free' && <Badge variant="default">Current Plan</Badge>}
            </div>
            <p className="mt-3 font-mono text-4xl font-extrabold text-ink">
              $0 <span className="text-sm font-normal text-ink-muted">/ forever</span>
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              Great for quick one-off lookups without saving daily logs or building custom plans.
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm text-ink-muted">
              {[
                'Calorie, BMR, macro & protein calculators',
                '327+ global & everyday food nutrition lookup',
                '162+ exercise form guides',
                'Nutrition & split guides',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-2">
            <Link
              href={user ? '/dashboard' : '/calculators'}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border font-semibold text-ink transition hover:bg-surface-muted"
            >
              {user ? 'Go to Dashboard' : 'Try Free Calculators'}
            </Link>
            <p className="text-center text-[11px] text-ink-muted">
              No card required for free tools
            </p>
          </div>
        </Card>
      </div>

      {/* Clear Side-by-Side Comparison Table (visible on all screen sizes) */}
      <Card padding="none" className="mt-10 overflow-hidden">
        <div className="border-b border-border bg-surface-muted/50 px-5 py-4">
          <h2 className="text-lg font-bold text-ink">Free vs Pro: Side-by-Side Comparison</h2>
          <p className="text-xs text-ink-muted">
            See exactly why upgrading to Pro turns reference tools into daily results.
          </p>
        </div>
        <div className="divide-y divide-border">
          <div className="grid grid-cols-12 bg-surface-muted/30 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
            <div className="col-span-8">Feature</div>
            <div className="col-span-2 text-center">Free</div>
            <div className="col-span-2 text-center text-accent-600 dark:text-accent-400">Pro</div>
          </div>
          {COMPARISON_ROWS.map((row) => (
            <div
              key={row.feature}
              className="grid grid-cols-12 items-center px-5 py-3 text-xs sm:text-sm"
            >
              <div className="col-span-8 pr-3 font-medium text-ink">{row.feature}</div>
              <div className="col-span-2 flex justify-center">
                {row.free ? (
                  <Check className="h-4 w-4 text-accent-500" />
                ) : (
                  <Minus className="h-4 w-4 text-ink-muted/40" />
                )}
              </div>
              <div className="col-span-2 flex justify-center">
                <Check className="h-4 w-4 text-accent-600 dark:text-accent-400" />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Pricing FAQ */}
      <div className="mt-14">
        <h2 className="text-center text-2xl font-bold text-ink">Common Questions</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {PRICING_FAQS.map((faq) => (
            <Card key={faq.q} padding="md">
              <h3 className="text-sm font-bold text-ink">{faq.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{faq.a}</p>
            </Card>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-ink-muted">
          Questions about billing? View our{' '}
          <Link href="/refund-policy" className="font-semibold underline hover:text-ink">
            Cancellation &amp; Refund Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
