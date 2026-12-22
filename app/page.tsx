import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  Camera,
  Check,
  Crown,
  Dumbbell,
  FileText,
  Flame,
  ListChecks,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Sparkles,
  Timer,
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
  title: 'FitsForge — Simple Workouts, Meal Plans & Calorie Tracker ($9.99/mo)',
  description:
    'Try free calorie calculators & food/exercise guides, or unlock Pro ($9.99/mo) for custom workouts, 7-day meal plans, food tracking & weekly reports.',
  path: '/',
  absoluteTitle: true,
});

const PRO_FEATURES = [
  {
    icon: Sparkles,
    title: 'Your Personal Daily Targets',
    desc: 'Answer a few quick questions in 60 seconds and get your exact daily goals.',
    points: [
      'Daily calories, protein, carbs, fat, fiber & water goal',
      'Made for fat loss, muscle gain, or staying fit',
      'Edit your goal, weight target & diet anytime',
    ],
  },
  {
    icon: Dumbbell,
    title: 'Custom Weekly Workouts',
    desc: 'A clear weekly routine matched to your schedule and the equipment you own.',
    points: [
      '2 to 6 days/week (Full Body, Upper/Lower, or Push/Pull/Legs)',
      'Works at home or gym: bodyweight, dumbbells, barbell, bands & more',
      'Clear sets, reps, rest times & starting weights',
    ],
  },
  {
    icon: Timer,
    title: 'Live Workout Tracker & Rest Timer',
    desc: 'Open today’s workout and check off sets effortlessly while you train.',
    points: [
      'Log weights & reps for every set with one tap',
      'Built-in 60s / 90s rest timer with beep alert',
      'Add extra sets, rate effort & save workout notes',
    ],
  },
  {
    icon: RefreshCw,
    title: '1-Tap Exercise Swaps & Progression',
    desc: 'Never get stuck when a machine is busy or an exercise feels uncomfortable.',
    points: [
      'Swap any exercise in 1 tap for a matching alternative',
      'Automatically update next week’s weights from your lifts',
      'See full workout history and total weight lifted',
    ],
  },
  {
    icon: CalendarDays,
    title: '7-Day Meal Plans (Allergy-Safe)',
    desc: 'A full week of breakfast, lunch, dinner & snacks built around foods you enjoy.',
    points: [
      'Indian, UK, European & US dishes matched to your calories',
      'Non-Veg, Veg, Eggetarian, Vegan, Pescatarian, Halal & Keto',
      'Skips 9 common allergies (dairy, nuts, gluten, eggs, soy & more)',
    ],
  },
  {
    icon: ListChecks,
    title: '1-Tap Meal Swaps & Grocery List',
    desc: 'Change meals anytime and shop in minutes with an automatic checklist.',
    points: [
      'Swap any dish or generate a fresh 7-day menu anytime',
      'Log any planned meal straight to today’s diary in 1 tap',
      'Automatic 7-day grocery list grouped by food category',
    ],
  },
  {
    icon: Utensils,
    title: 'Daily Food, Nutrition & Water Log',
    desc: 'Track what you eat in seconds without confusing clutter.',
    points: [
      'Log from 327+ regional foods + save custom homemade meals',
      'Quick-add calories for restaurant meals & browse any past day',
      'Live Calorie Ring, Protein/Carbs/Fat, Fiber, Iron, Calcium & Water log',
    ],
  },
  {
    icon: TrendingUp,
    title: 'Weight Trend, Measurements & Photos',
    desc: 'Know your real progress without worrying about daily scale ups and downs.',
    points: [
      'Smooth 7-day average weight chart + estimated goal date',
      'Log body fat % and waist, chest, arms & thigh measurements',
      'Save private check-in progress photos right to your account',
    ],
  },
  {
    icon: BarChart3,
    title: 'Weekly Reports, Sync & Zero Ads',
    desc: 'Stay motivated every week with clean summaries and complete privacy.',
    points: [
      'Weekly report with workouts, calories, streaks & PDF/PNG download',
      'Switch kg/cm and lb/ft-in anytime across phone & laptop',
      '100% ad-free experience with 1-click JSON data export & import',
    ],
  },
];

const FREE_FEATURES = [
  {
    icon: Calculator,
    title: 'Calorie, BMR, Macro & Protein Calculators',
    desc: 'Find your daily calorie and protein needs in seconds using kg or lb.',
    href: '/calculators',
    cta: 'Open Calculators',
  },
  {
    icon: Utensils,
    title: '327+ Food Nutrition Lookup',
    desc: 'Check calories, protein, carbs, fat & vitamins for Indian, UK, EU & US dishes.',
    href: '/foods',
    cta: 'Browse Foods',
  },
  {
    icon: BookOpen,
    title: '162+ Exercise Form Guides',
    desc: 'Step-by-step form instructions, common mistakes to avoid & alternatives.',
    href: '/exercises',
    cta: 'Browse Exercises',
  },
  {
    icon: FileText,
    title: 'Simple Diet & Workout Guides',
    desc: 'Easy-to-read guides on Indian food calories, veg/halal/keto plans & splits.',
    href: '/guides',
    cta: 'Read Guides',
  },
];

const FAQS = [
  {
    q: 'What do I get for $9.99/month in Pro?',
    a: 'Everything is unlocked in one simple plan: your custom daily calorie and protein targets, weekly home or gym workouts with a live rest timer and exercise swaps, 7-day allergy-safe meal plans with a grocery list, daily food and water tracking, weight goal forecasts, body measurements, progress photos, and downloadable weekly progress reports.',
  },
  {
    q: 'Can I use FitsForge with kg/cm or lb/ft-in?',
    a: 'Yes! You can switch between metric (kg/cm) and imperial (lb/ft-in) anytime in the calculators, setup, or settings — all weights, heights, and measurements update automatically.',
  },
  {
    q: 'Are everyday Indian, UK, European, and US foods included?',
    a: 'Yes. Over 327 everyday foods are built in — including paneer bhurji, dal tadka, masala dosa, idli, roti, porridge oats, jacket potatoes, skyr, shakshuka, chicken bowls, and more — plus you can save your own custom homemade foods.',
  },
  {
    q: 'Can I work out at home without gym equipment?',
    a: 'Yes! During your 60-second setup, pick the exact equipment you have—bodyweight only, dumbbells, resistance bands, kettlebells, pull-up bar, or a full gym—and your weekly plan builds around it.',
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
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-accent-500/5 via-surface to-surface py-12 sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12">
            <div>
              <Badge variant="accent" className="mb-4">
                <Flame className="h-3.5 w-3.5" />
                Simple Fitness &amp; Nutrition · No Ads
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Simple workouts.{' '}
                <span className="text-accent-600 dark:text-accent-400">
                  Real meals. Real results.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                No confusing fitness jargon or messy spreadsheets. Tell {BRAND_CONFIG.name} your
                goal and the foods you like — get custom workouts, a 7-day meal plan, daily food
                &amp; water tracking, and weekly progress reports in one easy app.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/pricing"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent-600 px-6 text-base font-semibold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 dark:hover:bg-accent-400 sm:w-auto"
                >
                  <Crown className="h-4 w-4" />
                  Get Everything in Pro · $9.99/mo
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#pro-features"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-card px-5 text-base font-semibold text-ink transition hover:bg-surface-muted sm:w-auto"
                >
                  See What&apos;s Included
                </a>
                <Link
                  href="/calculators"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink-muted transition hover:text-ink sm:w-auto"
                >
                  <Calculator className="h-4 w-4" />
                  Try Free Tools
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent-500" />
                  Home &amp; gym workouts
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent-500" />
                  Indian, UK, EU &amp; US meals
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-accent-500" />
                  100% ad-free · Private sync
                </span>
              </div>
            </div>

            {/* Hero Daily App Preview */}
            <Card padding="lg" className="border-accent-500/25 shadow-elevated">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Your Daily Home Screen
                  </p>
                  <p className="text-lg font-extrabold text-ink">Today&apos;s Plan · 2,350 kcal</p>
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
                  Today&apos;s Meal Plan &amp; Workout
                </p>
                {[
                  ['Breakfast', 'Moong Dal Chilla + Low-Fat Curd', '302 kcal'],
                  ['Lunch', 'Greek Chicken Souvlaki & Wholemeal Pita', '415 kcal'],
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

        {/* All Pro Features Section (Front & Center) */}
        <section id="pro-features" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div id="features" className="mx-auto max-w-2xl text-center">
            <Badge variant="pro" className="mb-3">
              <Crown className="h-3.5 w-3.5" />
              Pro Membership · $9.99 USD / month
            </Badge>
            <h2 className="text-3xl font-extrabold text-ink sm:text-4xl">
              Everything you get for $9.99/month
            </h2>
            <p className="mt-3 text-base text-ink-muted">
              One simple membership unlocks every tool inside {BRAND_CONFIG.name} — workouts, meal
              plans, daily food &amp; water logs, weight forecasts, photos, and weekly reports.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PRO_FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <Card
                  key={f.title}
                  padding="md"
                  className="flex flex-col justify-between border-border/90 transition hover:border-accent-500/40"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge variant="pro" className="text-[10px]">
                        Included in $9.99/mo
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-ink">{f.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{f.desc}</p>
                    <ul className="mt-3 space-y-1.5 border-t border-border/70 pt-3 text-xs text-ink-muted">
                      {f.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-500" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Clear $9.99 Value Callout Strip */}
          <Card
            padding="md"
            className="mt-8 border-2 border-accent-500/40 bg-gradient-to-r from-accent-500/10 via-surface-card to-teal-500/10"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
                  All 9 Pro Features Together
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-ink sm:text-xl">
                  Ready to follow a simple plan that actually fits your life?
                </h3>
                <p className="mt-1 text-sm text-ink-muted">
                  Just $9.99 USD/month. Unlocks right away after payment, with zero ads and
                  automatic multi-device sync.
                </p>
              </div>
              <Link
                href="/pricing"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-accent-600 px-6 text-sm font-semibold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 dark:hover:bg-accent-400"
              >
                <Crown className="h-4 w-4" />
                Subscribe to Pro · $9.99/mo
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </section>

        {/* Quick Visual Recap of Extra Pro Details (Measurements, Photos, Units, Privacy) */}
        <section className="border-y border-border bg-surface-card py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Ruler,
                  title: 'kg/cm or lb/ft-in',
                  desc: 'Switch units anytime with one tap — everything updates everywhere.',
                },
                {
                  icon: Camera,
                  title: 'Private Progress Photos',
                  desc: 'Keep check-in photos and body measurements stored privately to your account.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Zero Ads, Ever',
                  desc: 'Your meals, weight, and health history are never shown ads or sold.',
                },
                {
                  icon: CalendarDays,
                  title: '7 Diet Styles Supported',
                  desc: 'Omnivore, Eggetarian, Vegetarian, Vegan, Pescatarian, Halal & Keto.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-4"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Free Tools Section */}
        <section id="free-features" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="default" className="mb-3">
              Free Forever · $0
            </Badge>
            <h2 className="text-3xl font-extrabold text-ink">Free tools anyone can use today</h2>
            <p className="mt-2 text-base text-ink-muted">
              No card required. Use our calorie calculators, food lookup, exercise form guides, and
              articles anytime for free.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FREE_FEATURES.map((box) => {
              const Icon = box.icon;
              return (
                <Card key={box.href} className="flex flex-col justify-between" padding="md">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted text-ink">
                        <Icon className="h-4 w-4" />
                      </div>
                      <Badge variant="default" className="text-[10px]">
                        FREE
                      </Badge>
                    </div>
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
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-border bg-surface-card py-14 sm:py-18"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center text-3xl font-extrabold text-ink">
              How {BRAND_CONFIG.name} works in 3 easy steps
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Tell us your goal & food style',
                  desc: 'Pick fat loss, muscle gain, or staying fit — plus your equipment, diet (veg, vegan, halal, keto, non-veg), and any allergies.',
                },
                {
                  step: '02',
                  title: 'Follow today’s meals & workout',
                  desc: 'Open your daily home screen to check off sets with the built-in rest timer, follow your 7-day meal plan, and log foods in seconds.',
                },
                {
                  step: '03',
                  title: 'Watch your progress grow',
                  desc: 'See your true weight trend, estimated goal date, body measurements, and weekly progress scorecards — all saved across devices.',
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

        {/* Simple Pricing Summary */}
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-18">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-ink">One simple price</h2>
            <p className="mt-2 text-base text-ink-muted">
              Use the free tools anytime, or unlock everything inside {BRAND_CONFIG.name} for{' '}
              {BRAND_CONFIG.pricing.pro.label}/month.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Card padding="lg" className="order-2 flex flex-col justify-between md:order-1">
              <div>
                <p className="text-sm font-bold text-ink-muted">FREE TOOLS</p>
                <p className="mt-2 font-mono text-4xl font-extrabold text-ink">$0</p>
                <p className="mt-1 text-sm text-ink-muted">
                  {BRAND_CONFIG.pricing.free.description}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-ink-muted">
                  {[
                    'Free calorie, BMR, macro & protein calculators',
                    '327+ Indian, UK, EU & US food nutrition lookup',
                    '162+ exercise form guides & movement tips',
                    'Simple diet & workout articles + free account login',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/signup"
                className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-xl border border-border font-semibold text-ink transition hover:bg-surface-muted"
              >
                Create Free Account
              </Link>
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
                  <Badge variant="pro">Everything Included</Badge>
                </div>
                <p className="mt-2 font-mono text-4xl font-extrabold text-ink">
                  $9.99 <span className="text-base font-normal text-ink-muted">USD / month</span>
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  {BRAND_CONFIG.pricing.pro.description}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-ink">
                  {[
                    'Personal daily calorie, protein, carb, fat & water targets',
                    'Custom weekly workouts + live set logger, rest timer & 1-tap swaps',
                    'Next-week weight progression based on your logged workouts',
                    'Full daily food diary, custom meals, vitamins & water tracker',
                    '7-day allergy-safe meal plans, 1-tap swaps & grocery checklist',
                    'Smooth weight trend chart, goal date, measurements & private photos',
                    'Weekly progress report (save PDF / image) + zero ads + JSON backup',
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
                Get Pro Membership · $9.99/mo
              </Link>
            </Card>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-border bg-surface-card py-14 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-extrabold text-ink sm:text-3xl">
              Common Questions
            </h2>
            <div className="mt-8 space-y-3">
              {FAQS.map((item) => (
                <Card key={item.q} padding="md">
                  <h3 className="text-base font-bold text-ink">{item.q}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.a}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
