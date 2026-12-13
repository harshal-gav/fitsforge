import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Calculator,
  CalendarDays,
  Check,
  Dumbbell,
  Globe2,
  ShieldCheck,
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
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'FitsForge — Workout Splits, Indian & Global Calorie Tracker',
  description:
    'Build muscle or lose weight with personalized workout splits, 327+ Indian/UK/EU/US foods, 7-day meal plans & local-first privacy.',
  path: '/',
  absoluteTitle: true,
});

const FEATURES = [
  {
    icon: Dumbbell,
    title: 'Personalized Workout Splits',
    desc: 'Full Body, Upper/Lower, or Push/Pull/Legs matched to your goal, experience, and equipment—plus one-tap exercise swaps.',
  },
  {
    icon: Utensils,
    title: '327+ Global Food Diary',
    desc: 'Track calories, macros, and micronutrients across Indian (paneer, dal, dosa), UK, European, and US favorites.',
  },
  {
    icon: CalendarDays,
    title: '7-Day Allergy-Safe Meal Plans',
    desc: 'Automated menus respecting vegan, vegetarian, eggetarian, halal, keto, and allergies—with one-tap meal logging and grocery lists.',
  },
  {
    icon: TrendingUp,
    title: 'Moving Average & Goal Forecast',
    desc: 'Log weight, measurements, and local-only photos. Smooth out daily water noise with a 7-day trend and target date projection.',
  },
  {
    icon: BookOpen,
    title: '162+ Exercise Library',
    desc: 'Step-by-step form cues, common mistakes, and equipment alternatives filtered by muscle, gear, and difficulty.',
  },
  {
    icon: BarChart3,
    title: 'Weekly Progress Scorecards',
    desc: 'Printable and shareable weekly reports summarizing volume lifted, calorie consistency, weight delta, and next-week focus.',
  },
  {
    icon: Bot,
    title: 'Context-Aware AI Coach',
    desc: 'Ask nutrition and lifting questions informed by your actual targets, diet rules, and recent workout history.',
  },
  {
    icon: ShieldCheck,
    title: 'Local-First Privacy & JSON Export',
    desc: 'Your fitness logs and progress photos stay in your browser IndexedDB with instant JSON export and import anytime.',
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
    a: 'All workout logs, food diaries, weight check-ins, and progress photos stay locally in your browser via IndexedDB. Only your account authentication and Pro subscription status use Firebase.',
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
                allergy-safe 7-day meal plans, and local-first IndexedDB storage—so you keep every
                health log private in your browser.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/signup"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent-600 px-6 text-base font-semibold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 dark:hover:bg-accent-400 sm:w-auto"
                >
                  Start Free in 60s
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/calculators"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-card px-6 text-base font-semibold text-ink transition hover:bg-surface-muted sm:w-auto"
                >
                  <Calculator className="h-4 w-4" />
                  Free TDEE &amp; Macro Tools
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
                  <Sparkles className="h-3 w-3" />
                  Pro Ready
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
              Fast, offline-resilient browser calculators paired with seamless cloud Pro unlocks.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} padding="md">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                    <Icon className="h-5 w-5" />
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
                  desc: 'Review moving-average weight charts, weekly performance scorecards, and AI coach feedback to break plateaus smoothly.',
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
                <p className="text-sm font-bold text-ink-muted">FREE</p>
                <p className="mt-2 font-mono text-4xl font-extrabold text-ink">$0</p>
                <p className="mt-1 text-sm text-ink-muted">
                  {BRAND_CONFIG.pricing.free.description}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-ink-muted">
                  {[
                    'BMR/TDEE & custom calorie target',
                    'Initial workout split + exercise swaps',
                    'Daily calorie & water tracker (327+ foods)',
                    '1 sample meal-plan day + 162 exercises',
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
                  Get Started Free
                </Link>
              </Card>

              <Card padding="lg" className="border-2 border-accent-500 shadow-elevated">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-accent-600 dark:text-accent-400">PRO</p>
                  <Badge variant="pro">Most Popular</Badge>
                </div>
                <p className="mt-2 font-mono text-4xl font-extrabold text-ink">
                  $9.99<span className="text-base font-normal text-ink-muted">/mo</span>
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  {BRAND_CONFIG.pricing.pro.description}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-ink">
                  {[
                    'Full macro & micronutrient breakdowns',
                    'Full 7-day meal plans + unlimited regeneration',
                    'Adaptive weekly workout progression',
                    'Weekly printable reports & AI Fitness Coach',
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
                  See Full Plan Comparison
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
