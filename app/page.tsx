import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  Check,
  Crown,
  Dumbbell,
  FileText,
  Flame,
  Sparkles,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildSoftwareAppJsonLd,
  buildWebSiteJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { PlanPreviewBuilder } from '@/components/features/PlanPreviewBuilder';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'FitsForge: Ad-Free Workout, Meal Plan & Calorie Tracker',
  description:
    'Build custom weekly workouts, 7-day meal plans & track 327 foods in one ad-free fitness app. Start with free calculators or unlock Pro for $9.99/mo.',
  path: '/',
  absoluteTitle: true,
  includeLlmsAlternate: true,
  keywords: [
    'FitsForge',
    'ad-free workout and meal planner',
    'global food calorie tracker',
    '7-day meal plan generator',
    'custom workout planner',
    'free TDEE calculator',
    'macro calculator',
  ],
});

const PRO_PILLARS = [
  {
    icon: Dumbbell,
    title: 'Custom Workouts + Live Rest Timer',
    desc: 'Built for your home or gym equipment. Check off sets in 1 tap, swap exercises if a machine is busy, and auto-increase weights next week.',
  },
  {
    icon: CalendarDays,
    title: '7-Day Meal Plans + Grocery Checklist',
    desc: 'Allergy-safe global & everyday menus matched to your calories and diet (Omnivore, Veg, Eggetarian, Vegan, Halal, Keto).',
  },
  {
    icon: Utensils,
    title: '1-Tap Food, Protein & Water Log',
    desc: 'Log from 327+ everyday & international foods or save homemade recipes. Track calories, protein, carbs, fat, fiber, vitamins & water effortlessly.',
  },
  {
    icon: TrendingUp,
    title: 'Weight Goal Forecast & Weekly PDFs',
    desc: 'Smooth 7-day average weight chart ignores noisy water spikes, estimates your goal date, stores private photos & exports weekly reports.',
  },
];

const FREE_TOOLS = [
  {
    icon: Calculator,
    title: 'Calorie, BMR & Macro Calculators',
    desc: 'Find your exact daily calories and protein in kg or lb.',
    href: '/calculators',
    cta: 'Open Calculators',
  },
  {
    icon: Utensils,
    title: '327 Food Nutrition Profiles',
    desc: 'Check calories, protein & vitamins across 327 everyday & international foods.',
    href: '/foods',
    cta: 'Browse Foods',
  },
  {
    icon: BookOpen,
    title: '162 Exercise Form Guides',
    desc: 'Step-by-step form instructions, common mistakes & alternatives.',
    href: '/exercises',
    cta: 'Browse Exercises',
  },
  {
    icon: FileText,
    title: 'Simple Diet & Split Guides',
    desc: 'Clear playbooks for veg/halal/keto diets and workout splits.',
    href: '/guides',
    cta: 'Read Guides',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '1. Calculate Targets',
    detail:
      'Enter your age, height, weight (kg or lb), activity, and goal to compute resting BMR, TDEE, daily protein, carbs, fat, fiber, and water targets.',
  },
  {
    step: '2. Build Your Routine',
    detail:
      'Generate a Full Body, Upper/Lower, or Push/Pull/Legs split matched to your home or gym equipment, plus a 7-day allergy-safe meal plan and grocery list.',
  },
  {
    step: '3. Log Daily in 1 Tap',
    detail:
      'Track workouts with a live rest timer and 1-tap exercise swaps, and log meals from 327 global foods or custom homemade recipes.',
  },
  {
    step: '4. Track & Export Progress',
    detail:
      'Follow your smoothed 7-day weight trend, estimated goal date, measurements, private check-in photos, and weekly PDF/PNG reports.',
  },
];

const COMPETITOR_ROWS = [
  {
    app: 'FitsForge',
    price: '$0 Free · $9.99/mo Pro',
    ads: '100% Ad-Free (Free & Pro)',
    workouts: 'Custom splits + live timer + auto progression',
    meals: '7-day allergy-safe meal plans + grocery list',
    db: '327 curated foods (metric & imperial)',
  },
  {
    app: 'MyFitnessPal',
    price: '$0 Free · $19.99/mo Premium · $24.99/mo Premium+',
    ads: 'Ads on Free tier',
    workouts: 'Manual exercise log only',
    meals: 'Meal planning gated to $24.99/mo Premium+',
    db: 'Large crowdsourced database',
  },
  {
    app: 'Cronometer',
    price: '$0 Basic · $10.99/mo Gold',
    ads: 'Ads on Free Basic tier',
    workouts: 'Activity log only (no custom splits)',
    meals: 'No 7-day automated meal plans',
    db: 'Verified nutrition & micronutrients',
  },
  {
    app: 'MacroFactor',
    price: 'No free tier · $11.99/mo per app',
    ads: 'Ad-Free',
    workouts: 'Separate MacroFactor Workouts app',
    meals: 'Macro coaching only (no fixed meal plans)',
    db: 'Verified food & expenditure coaching',
  },
];

const FAQS = [
  {
    q: 'What is FitsForge and who is it built for?',
    a: 'FitsForge is an ad-free fitness and nutrition web platform for anyone worldwide in kg/cm or lb/ft-in. It pairs free Mifflin-St Jeor calculators, 327 food nutrition profiles, and 162 exercise guides with a $9.99/month Pro system for custom workouts, 7-day meal plans, daily logging, and weekly PDF reports.',
  },
  {
    q: 'Why upgrade from Free tools to Pro ($9.99/month)?',
    a: 'Free tools only provide one-off calculations and read-only lookups. Pro ($9.99 USD/month, ~$0.33/day) connects everything into a daily routine: custom home or gym splits, live rest timer, 7-day allergy-safe meal plans, grocery lists, 1-tap food and water tracking, weight goal forecasts, and weekly PDF scorecards.',
  },
  {
    q: 'How does FitsForge compare to MyFitnessPal, Cronometer, and MacroFactor?',
    a: 'Unlike MyFitnessPal ($19.99/mo Premium, ads on free) or Cronometer ($10.99/mo Gold, no workout splits or meal plans), FitsForge includes custom weekly workouts, 7-day meal plans, a curated 327-food tracker, and progress analytics in one $9.99/mo ad-free subscription with free standalone calculators.',
  },
  {
    q: 'Can I use FitsForge with kg/cm or lb/ft-in and international foods?',
    a: 'Yes. Switch between metric (kg/cm) and imperial (lb/ft-in) anytime across all calculators, workouts, and charts. The database covers 327 everyday and international foods—including grilled poultry, fish, tofu, lentils, yogurt, oats, curries, and flatbreads—supporting 7 diet styles and 9 allergen filters.',
  },
  {
    q: 'Can I work out at home without gym equipment?',
    a: 'Yes. Choose from bodyweight, dumbbells, resistance bands, kettlebells, pull-up bar, cable machine, or full gym equipment during setup. FitsForge builds your Full Body, Upper/Lower, or Push/Pull/Legs schedule around what you own and lets you swap exercises in 1 tap.',
  },
  {
    q: 'Does FitsForge sell my health data or show ads?',
    a: 'Never. FitsForge is 100% ad-free on both Free and Pro plans. Your workouts, food logs, measurements, and private check-in photos remain isolated under your account without third-party ad tracking or data-broker sales, and you can export a portable JSON backup anytime.',
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildOrganizationJsonLd(),
          buildWebSiteJsonLd(),
          buildSoftwareAppJsonLd(),
          buildFaqJsonLd(FAQS),
        ]}
      />
      <MarketingHeader />

      <main className="flex-1">
        {/* Clean Hero */}
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-accent-500/5 via-surface to-surface py-12 sm:py-18">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12">
            <div>
              <Badge variant="accent" className="mb-4">
                <Flame className="h-3.5 w-3.5" />
                Simple Fitness &amp; Meal System · 100% Ad-Free
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Simple Workouts,{' '}
                <span className="text-accent-600 dark:text-accent-400">
                  Real Meal Plans &amp; Calorie Tracking
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Stop juggling 4 confusing apps. Tell {BRAND_CONFIG.name} your goal and diet — get
                your daily workouts, 7-day meal plan, food &amp; water log, and weight forecast in
                one clean place.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href="#preview"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent-600 px-6 text-base font-semibold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 dark:hover:bg-accent-400 sm:w-auto"
                >
                  <Sparkles className="h-4 w-4" />
                  Preview Your Plan (Free)
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/pricing"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-card px-5 text-base font-semibold text-ink transition hover:bg-surface-muted sm:w-auto"
                >
                  <Crown className="h-4 w-4 text-accent-500" />
                  <span>
                    See Pro · $9.99/mo
                    <LocalCurrencyPrice className="text-xs text-ink-muted" />
                  </span>
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent-500" />
                  Home &amp; gym splits
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent-500" />
                  Global &amp; everyday meals
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent-500" />
                  Only ~$0.33/day · Cancel anytime
                </span>
              </div>
            </div>

            {/* Clean Daily App Preview */}
            <Card padding="lg" className="border-accent-500/25 shadow-elevated">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Inside FitsForge Pro
                  </p>
                  <p className="text-lg font-extrabold text-ink">Today&apos;s Plan · 2,350 kcal</p>
                </div>
                <Badge variant="pro">
                  <Crown className="h-3 w-3" />
                  $9.99/mo
                  <LocalCurrencyPrice />
                </Badge>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  { label: 'Calories', val: '1,980', sub: 'of 2,350 kcal' },
                  { label: 'Protein', val: '162g', sub: 'of 175g goal' },
                  { label: 'Water & Streak', val: '2.5 L', sub: '14-day streak' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl bg-surface-muted/70 p-2.5 sm:p-3">
                    <p className="text-[11px] font-semibold text-ink-muted">{stat.label}</p>
                    <p className="mt-1 font-mono text-base font-extrabold text-ink sm:text-xl">
                      {stat.val}
                    </p>
                    <p className="text-[10px] text-ink-muted sm:text-[11px]">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2.5 text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Today&apos;s Meals &amp; Workout
                </p>
                {[
                  ['Breakfast', 'Protein Oats with Mixed Berries', '320 kcal'],
                  ['Lunch', 'Chicken Souvlaki & Wholemeal Pita', '415 kcal'],
                  ['Dinner', 'Herb-Roasted Salmon & Sweet Potato', '495 kcal'],
                  ['Workout', 'Upper Body · 4 exercises · Rest timer ready', '~45 min'],
                ].map(([slot, name, meta]) => (
                  <div
                    key={slot}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-accent-600 dark:text-accent-400">
                        {slot}
                      </p>
                      <p className="truncate text-xs font-medium text-ink">{name}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-ink">{meta}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        {/* Interactive 10-Second Plan Preview */}
        <section id="preview" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <PlanPreviewBuilder variant="landing" />
        </section>

        {/* Step-by-Step How It Works (AEO) */}
        <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">
              How Does FitsForge Work From Day 1?
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Go from zero guesswork to a structured weekly workout and meal routine in four steps.
            </p>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <li key={item.step}>
                <Card padding="md" className="h-full bg-surface-card">
                  <p className="text-sm font-extrabold text-accent-600 dark:text-accent-400">
                    {item.step}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {item.detail}
                  </p>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        {/* 4 Clear Reasons Members Pay for Pro */}
        <section id="pro-features" className="border-y border-border bg-surface-card py-14 sm:py-18">
          <div id="features" className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="pro" className="mb-3">
                <Crown className="h-3.5 w-3.5" />
                Why Upgrade · $9.99/mo (~$0.33/day)
                <LocalCurrencyPrice />
              </Badge>
              <h2 className="text-3xl font-extrabold text-ink sm:text-4xl">
                4 apps combined into 1 simple routine
              </h2>
              <p className="mt-3 text-base text-ink-muted">
                Instead of paying separately for a workout tracker, calorie counter, meal planner,
                and progress log — Pro handles all four automatically.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {PRO_PILLARS.map((p) => {
                const Icon = p.icon;
                return (
                  <Card key={p.title} padding="md" className="bg-surface">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-ink">{p.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{p.desc}</p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Simple Free vs Pro Comparison */}
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-18">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-ink">Free tools vs Pro system</h2>
            <p className="mt-2 text-base text-ink-muted">
              Try our free calculators and food database anytime, or unlock your automated daily
              system for $9.99/month.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Card padding="lg" className="order-2 flex flex-col justify-between md:order-1">
              <div>
                <p className="text-sm font-bold text-ink-muted">FREE TOOLS</p>
                <p className="mt-2 font-mono text-4xl font-extrabold text-ink">$0</p>
                <p className="mt-1 text-sm text-ink-muted">
                  One-off reference tools with zero sign-up required.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-ink-muted">
                  {[
                    'Calorie, BMR, macro & protein calculators',
                    '327+ global & everyday food nutrition lookup',
                    '162+ exercise form guides',
                    'Diet & workout guides',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-7 space-y-2">
                <Link
                  href="/calculators"
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border font-semibold text-ink transition hover:bg-surface-muted"
                >
                  Try Free Calculators
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-9 w-full items-center justify-center text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
                >
                  Or create a free account →
                </Link>
              </div>
            </Card>

            <Card
              padding="lg"
              className="order-1 flex flex-col justify-between border-2 border-accent-500 shadow-elevated md:order-2"
            >
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-accent-600 dark:text-accent-400">
                    PRO MEMBERSHIP
                  </p>
                  <Badge variant="pro">Everything Unlocked</Badge>
                </div>
                <p className="mt-2 font-mono text-4xl font-extrabold text-ink">
                  $9.99 <span className="text-base font-normal text-ink-muted">USD / month</span>
                </p>
                <LocalCurrencyPrice variant="card" suffix="/month" showSelector />
                <p className="mt-2 text-sm text-ink-muted">
                  Your complete daily workout, meal plan &amp; progress system (~$0.33/day).
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-ink">
                  {[
                    'Personal daily calorie, protein, carbs, fat & water targets',
                    'Custom weekly workouts + live rest timer, 1-tap swaps & auto progression',
                    '7-day allergy-safe meal plans + 1-tap meal logging & grocery list',
                    'Daily food & water log + custom recipes + vitamin breakdown',
                    'Weight trend chart, goal date, measurements, private photos & weekly PDF',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/pricing"
                className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent-600 font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
              >
                <Crown className="h-4 w-4" />
                <span>
                  Unlock Pro · $9.99/mo
                  <LocalCurrencyPrice className="text-xs" />
                </span>
              </Link>
            </Card>
          </div>
        </section>

        {/* Free Tools Quick Directory */}
        <section id="free-features" className="border-t border-border bg-surface-card py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <Badge variant="default" className="mb-2">
                  Free Forever · $0
                </Badge>
                <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">
                  Start with our free tools
                </h2>
              </div>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1 text-sm font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                <BarChart3 className="h-4 w-4" />
                Compare Free vs Pro →
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FREE_TOOLS.map((box) => {
                const Icon = box.icon;
                return (
                  <Card key={box.href} className="flex flex-col justify-between bg-surface" padding="md">
                    <div>
                      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted text-ink">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="text-base font-bold text-ink">{box.title}</h3>
                      <p className="mt-1 text-sm text-ink-muted">{box.desc}</p>
                    </div>
                    <Link
                      href={box.href}
                      className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent-600 hover:underline dark:text-accent-400"
                    >
                      {box.cta}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quick Answer & FAQ (AEO/GEO Extractable) */}
        <section id="faq" className="border-t border-border bg-surface py-12 sm:py-16">
          <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6">
            <div className="rounded-2xl border border-accent-500/25 bg-accent-500/5 p-5 text-sm leading-relaxed text-ink">
              <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
                What Is FitsForge? (Quick Summary)
              </h2>
              <p className="mt-1.5">
                <strong>FitsForge</strong> (fitsforge.com) is an ad-free fitness and nutrition
                platform for users worldwide supporting metric (kg/cm) and imperial (lb/ft-in)
                units. Built on the Mifflin-St Jeor (1990) equation and ISSN protein guidelines
                (1.4–2.1 g/kg), it offers free calculators, 327 food nutrition profiles, and 162
                exercise guides, or Pro ($9.99 USD/month) for custom workouts, 7-day allergy-safe
                meal plans, daily logging, weight trend projections, and weekly PDF reports.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
                How Does FitsForge Compare to Other Fitness Apps?
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                Comparison based on published 2026 US standard list pricing and core features.
              </p>
              <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-surface-card">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                    <tr>
                      <th className="px-4 py-3">Platform</th>
                      <th className="px-4 py-3">Pricing</th>
                      <th className="px-4 py-3">Ads</th>
                      <th className="px-4 py-3">Workouts</th>
                      <th className="px-4 py-3">Meal Plans</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {COMPETITOR_ROWS.map((row) => (
                      <tr
                        key={row.app}
                        className={row.app === 'FitsForge' ? 'bg-accent-500/5' : undefined}
                      >
                        <td className="px-4 py-3 font-bold text-ink">{row.app}</td>
                        <td className="px-4 py-3 font-mono text-xs text-ink">{row.price}</td>
                        <td className="px-4 py-3 text-ink-muted">{row.ads}</td>
                        <td className="px-4 py-3 text-ink-muted">{row.workouts}</td>
                        <td className="px-4 py-3 text-ink-muted">{row.meals}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                <Link
                  href="/compare/fitsforge-vs-cronometer"
                  className="text-accent-600 hover:underline dark:text-accent-400"
                >
                  FitsForge vs Cronometer →
                </Link>
                <Link
                  href="/compare/fitsforge-vs-macrofactor"
                  className="text-accent-600 hover:underline dark:text-accent-400"
                >
                  FitsForge vs MacroFactor →
                </Link>
                <Link
                  href="/guides/best-ad-free-myfitnesspal-alternative"
                  className="text-accent-600 hover:underline dark:text-accent-400"
                >
                  MyFitnessPal Alternative →
                </Link>
                <Link href="/use-cases" className="text-ink-muted hover:text-ink hover:underline">
                  Home &amp; Allergy Use Cases →
                </Link>
              </div>
            </div>

            <div>
              <h2 className="text-center text-2xl font-extrabold text-ink sm:text-3xl">
                Questions Buyers Ask Before Choosing FitsForge
              </h2>
              <div className="mt-6 space-y-3">
                {FAQS.map((item) => (
                  <Card key={item.q} padding="md">
                    <h3 className="text-base font-bold text-ink">{item.q}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.a}</p>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
