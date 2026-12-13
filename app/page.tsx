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
  Globe2,
  ShieldCheck,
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
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'FitsForge — Pro Fitness ($9.99/mo) & Global Calorie Tracker',
  description:
    'Free TDEE calculators and 327+ food/162+ exercise guides, or get Pro ($9.99 USD/mo) to save workouts, meal plans, food logs & progress in Cloud Firestore.',
  path: '/',
  absoluteTitle: true,
});

const FEATURES = [
  {
    icon: Dumbbell,
    pro: true,
    title: 'Cloud Splits, Logger & Swaps',
    desc: 'Save tailored Full Body, Upper/Lower, or PPL workouts in Firestore with set tracking, swaps & weekly load progression.',
  },
  {
    icon: Utensils,
    pro: true,
    title: 'Saved Food, Water & Macro Diary',
    desc: 'Log Indian, UK, EU & US foods across any date with protein/carbs/fat/fiber, iron, calcium, water & custom foods saved in DB.',
  },
  {
    icon: CalendarDays,
    pro: true,
    title: '7-Day Allergy-Safe Meal Plans',
    desc: 'Pro ($9.99/mo) generates and saves 7-day vegan, veg, eggetarian, halal & keto menus with meal swaps & grocery checklists.',
  },
  {
    icon: TrendingUp,
    pro: true,
    title: 'Weight Trend, Measurements & Photos',
    desc: 'Log weigh-ins, 7-day moving averages, goal-date forecasts, body measurements & private cloud check-in photos across devices.',
  },
  {
    icon: BookOpen,
    pro: false,
    title: '162+ Exercise Form Library',
    desc: 'Free forever without DB storage: step-by-step form cues, common mistakes, and movement alternatives by muscle.',
  },
  {
    icon: BarChart3,
    pro: true,
    title: 'Weekly Progress Scorecards',
    desc: 'Printable PDF and shareable PNG Pro reports summarizing workouts lifted, calorie adherence, weight change & next-week targets.',
  },
  {
    icon: Calculator,
    pro: false,
    title: 'Mifflin-St Jeor & Macro Calculators',
    desc: 'Free interactive BMR, TDEE, protein, and macro split calculators supporting both metric (kg/cm) and imperial (lb/ft-in) units.',
  },
  {
    icon: ShieldCheck,
    pro: true,
    title: 'Cross-Device Cloud Sync & JSON Export',
    desc: 'All Pro fitness, nutrition, and body logs persist securely in Cloud Firestore per account—auto-populating on every device.',
  },
];

const FAQS = [
  {
    q: 'Does it work with both metric (kg/cm) and imperial (lb/ft-in) units?',
    a: 'Yes. Switch between metric and imperial anytime during onboarding or from the sidebar/settings—weights, heights, workout loads, and measurements update immediately.',
  },
  {
    q: 'Are Indian, UK, and European foods built in?',
    a: 'Yes. Over 320 curated items including paneer bhurji, dal tadka, masala dosa, idli, porridge oats, jacket potatoes, skyr, shakshuka, salmon bowls, and more.',
  },
  {
    q: 'Where are my logs and progress photos stored?',
    a: 'All profile metrics, workout logs, food diaries, meal plans, weight check-ins, and progress photos are stored privately under your Firebase user account in Cloud Firestore so logging in on another device auto-populates everything—never sold to advertisers.',
  },
  {
    q: `Can I cancel ${BRAND_CONFIG.name} Pro anytime?`,
    a: 'Yes. Cancel anytime with zero penalties from our Refund & Cancellation Policy page. If you cancel, you keep Pro access until the end of your current paid billing period.',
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
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-accent-500/5 via-surface to-surface py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <div>
              <Badge variant="accent" className="mb-4">
                <Globe2 className="h-3.5 w-3.5" />
                Built for US · UK · Europe · India
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Train smarter.{' '}
                <span className="text-accent-600 dark:text-accent-400">Fuel globally.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                {BRAND_CONFIG.name} is a personal fitness and nutrition platform combining
                rule-based workout splits, a 327+ Indian, UK, European, and US calorie database,
                allergy-safe 7-day meal plans, and automatic Cloud Firestore sync—so your entire
                plan auto-populates across every device without ad tracking.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/pricing"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent-600 px-6 text-base font-semibold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 dark:hover:bg-accent-400 sm:w-auto"
                >
                  <Crown className="h-4 w-4" />
                  Get Pro · $9.99 USD/mo
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-card px-6 text-base font-semibold text-ink transition hover:bg-surface-muted sm:w-auto"
                >
                  Start Free Tier
                </Link>
                <Link
                  href="/calculators"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-ink-muted transition hover:text-ink sm:w-auto"
                >
                  <Calculator className="h-4 w-4" />
                  Free TDEE Tools
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent-500" />
                  162 exercises
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent-500" />
                  327 international foods
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent-500" />
                  No credit card for Free tier
                </span>
              </div>
            </div>

            {/* Hero Snapshot Card */}
            <Card padding="lg" className="border-accent-500/25 shadow-elevated">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Daily Snapshot
                  </p>
                  <p className="text-lg font-extrabold text-ink">Upper Body Push · 2,350 kcal</p>
                </div>
                <Badge variant="pro">
                  <Crown className="h-3 w-3" />
                  Pro · $9.99/mo
                </Badge>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  { label: 'Calories', val: '1,980', sub: 'of 2,350 kcal' },
                  { label: 'Protein', val: '162g', sub: 'of 175g goal' },
                  { label: 'Streak', val: '14d', sub: '4/4 workouts' },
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
                  Sample Meal Plan Day
                </p>
                {[
                  ['Breakfast', 'Moong Dal Chilla + Low-Fat Curd', '302 kcal'],
                  ['Lunch', 'Greek Chicken Souvlaki & Wholemeal Pita', '415 kcal'],
                  ['Dinner', 'Herb-Roasted Salmon & Sweet Potato', '495 kcal'],
                ].map(([slot, name, kcal]) => (
                  <div
                    key={slot}
                    className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-xs font-bold text-accent-600 dark:text-accent-400">
                        {slot}
                      </p>
                      <p className="text-xs font-medium text-ink">{name}</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-ink">{kcal}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold text-ink">
              Everything you need to train &amp; eat with clarity
            </h2>
            <p className="mt-3 text-base text-ink-muted">
              Fast browser calculators paired with automatic cross-device cloud sync and Pro
              unlocks.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} padding="md">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    {f.pro && (
                      <Badge variant="pro" className="text-[10px]">
                        PRO · $9.99/mo
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-ink">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{f.desc}</p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-border bg-surface-card py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center text-3xl font-extrabold text-ink">
              How {BRAND_CONFIG.name} works
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Set goals & regional preferences',
                  desc: 'Enter your stats, equipment, diet (omnivore, veg, vegan, eggetarian, halal, keto), and allergies. We calculate BMR/TDEE and macro splits instantly.',
                },
                {
                  step: '02',
                  title: 'Train & log meals effortlessly',
                  desc: 'Follow your personalized weekly split with built-in rest timers, and log meals from 327+ Indian, UK, European, and US dishes.',
                },
                {
                  step: '03',
                  title: 'Adapt weekly & track momentum',
                  desc: 'Unlock Pro ($9.99 USD/mo) for moving-average trend charts, goal-date forecasts, weekly performance scorecards, and adaptive progression.',
                },
              ].map((item) => (
                <div key={item.step} className="rounded-2xl border border-border bg-surface p-6">
                  <span className="font-mono text-sm font-extrabold text-accent-600 dark:text-accent-400">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Public Resources Hub (Internal Linking for SEO/AEO) */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-ink">
              Free fitness calculators, food tables &amp; guides
            </h2>
            <p className="mt-2 text-base text-ink-muted">
              Explore evidence-based nutrition references and workout splits without even creating
              an account.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              {
                title: 'TDEE, BMR & Macro Calculators',
                desc: 'Interactive Mifflin-St Jeor and ISSN protein calculators in metric and imperial.',
                href: '/calculators',
                cta: 'Open Calculators',
              },
              {
                title: '327+ Global Foods Database',
                desc: 'Full calories, macros, micronutrients, and serving sizes for Indian, UK, EU & US foods.',
                href: '/foods',
                cta: 'Browse Foods',
              },
              {
                title: '162 Exercise Form Guides',
                desc: 'Step-by-step technique cues, mistakes, and equipment swaps by muscle group.',
                href: '/exercises',
                cta: 'Browse Exercises',
              },
              {
                title: 'Nutrition & Split Guides',
                desc: 'Deep dives on Indian food macros, veg/vegan/halal meal plans, and Upper/Lower vs PPL.',
                href: '/guides',
                cta: 'Read Guides',
              },
            ].map((box) => (
              <Card key={box.href} className="flex flex-col justify-between" padding="md">
                <div>
                  <h3 className="text-base font-bold text-ink">{box.title}</h3>
                  <p className="mt-1.5 text-sm text-ink-muted">{box.desc}</p>
                </div>
                <Link
                  href={box.href}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent-600 hover:underline dark:text-accent-400"
                >
                  {box.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            ))}
          </div>
        </section>

        {/* Pricing Teaser */}
        <section className="border-t border-border bg-surface-card py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="text-center">
              <h2 className="text-3xl font-extrabold text-ink">Simple, transparent pricing</h2>
              <p className="mt-2 text-base text-ink-muted">
                Start free forever. Upgrade to Pro for {BRAND_CONFIG.pricing.pro.label}/month when
                you want full meal weeks, adaptive coaching, and weekly analytics.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <Card padding="lg">
                <p className="text-sm font-bold text-ink-muted">FREE STARTER</p>
                <p className="mt-2 font-mono text-4xl font-extrabold text-ink">$0</p>
                <p className="mt-1 text-sm text-ink-muted">
                  {BRAND_CONFIG.pricing.free.description}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-ink-muted">
                  {[
                    'Free account login & subscription sync in Firestore',
                    'Interactive BMR, TDEE, Macro & Protein calculators',
                    'Read-only 327+ Indian/UK/EU/US food nutrition database',
                    'Read-only 162+ exercise form guides & training articles',
                  ].map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-accent-500" />
                      {line}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl border border-border font-semibold text-ink transition hover:bg-surface-muted"
                >
                  Start Free
                </Link>
              </Card>

              <Card padding="lg" className="border-2 border-accent-500 shadow-elevated">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-accent-600 dark:text-accent-400">
                    PRO MEMBERSHIP
                  </p>
                  <Badge variant="pro">Full Access</Badge>
                </div>
                <p className="mt-2 font-mono text-4xl font-extrabold text-ink">
                  $9.99 <span className="text-base font-normal text-ink-muted">USD / month</span>
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  {BRAND_CONFIG.pricing.pro.description}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-ink">
                  {[
                    'Onboarding targets, workouts & set/rep logger saved in Cloud Firestore',
                    'Food diary, water tracker, custom foods, full macros & micros saved in DB',
                    'Full 7-day allergy-safe meal plans, swaps & grocery checklist saved in DB',
                    'Weight forecast charts, measurements, photos, JSON backup & weekly reports',
                  ].map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-accent-500" />
                      {line}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/pricing"
                  className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl bg-accent-600 font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
                >
                  Get Pro Membership · $9.99/mo
                </Link>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold text-ink">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((item) => (
              <Card key={item.q} padding="md">
                <h3 className="text-base font-bold text-ink">{item.q}</h3>
                <p className="mt-1.5 text-sm text-ink-muted">{item.a}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
