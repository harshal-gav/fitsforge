'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  ArrowLeftRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Droplets,
  Dumbbell,
  Flame,
  Lightbulb,
  Lock,
  ShoppingBasket,
  Timer,
} from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { FEATURE_DESCRIPTIONS, type GatedFeature } from '@/lib/config/features';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Skeleton } from '@/components/ui/Skeleton';
import { LocalCurrencyPrice } from './LocalCurrencyPrice';
import { UpgradeButton } from './UpgradeButton';

const DynamicWeightTrendChart = dynamic(
  () => import('@/components/features/charts/WeightTrendChart').then((m) => m.WeightTrendChart),
  { ssr: false, loading: () => <Skeleton className="h-[220px] w-full" /> },
);

const DynamicWeeklyCalorieBarChart = dynamic(
  () =>
    import('@/components/features/charts/WeeklyCalorieBarChart').then(
      (m) => m.WeeklyCalorieBarChart,
    ),
  { ssr: false, loading: () => <Skeleton className="h-[200px] w-full" /> },
);

const SAMPLE_WEIGHT_POINTS = [
  { date: '2026-12-01', weightKg: 81.4, movingAvgKg: 81.4 },
  { date: '2026-12-04', weightKg: 81.1, movingAvgKg: 81.25 },
  { date: '2026-12-07', weightKg: 80.5, movingAvgKg: 81.0 },
  { date: '2026-12-10', weightKg: 80.2, movingAvgKg: 80.8 },
  { date: '2026-12-13', weightKg: 79.8, movingAvgKg: 80.55 },
  { date: '2026-12-27', weightKg: 78.9, movingAvgKg: 78.9, isProjected: true },
  { date: '2027-01-10', weightKg: 77.9, movingAvgKg: 77.9, isProjected: true },
];

const SAMPLE_CALORIE_BARS = [
  { day: 'Mon', calories: 2180, proteinG: 162 },
  { day: 'Tue', calories: 2240, proteinG: 170 },
  { day: 'Wed', calories: 2120, proteinG: 158 },
  { day: 'Thu', calories: 2290, proteinG: 168 },
  { day: 'Fri', calories: 2210, proteinG: 164 },
  { day: 'Sat', calories: 2340, proteinG: 155 },
  { day: 'Sun', calories: 2160, proteinG: 166 },
];

export type PreviewSection = 'workouts' | 'nutrition' | 'meal-plan' | 'progress' | 'reports';

const FEATURE_BY_SECTION: Record<PreviewSection, GatedFeature> = {
  workouts: 'workout_tracker',
  nutrition: 'nutrition_diary',
  'meal-plan': 'full_week_meal_plan',
  progress: 'advanced_body_progress',
  reports: 'weekly_reports',
};

export function ProFeaturePreview({
  section,
  footerLinks,
}: {
  section: PreviewSection;
  footerLinks?: React.ReactNode;
}) {
  const meta = FEATURE_DESCRIPTIONS[FEATURE_BY_SECTION[section]];

  return (
    <div className="space-y-6">
      {/* Persuasive Top Conversion Banner */}
      <Card className="border-2 border-accent-500/40 bg-gradient-to-r from-accent-500/10 via-surface-card to-teal-500/10">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="pro">
                <Crown className="h-3 w-3" />
                PRO · {BRAND_CONFIG.pricing.pro.label}/mo
                <LocalCurrencyPrice />
              </Badge>
              <span className="text-xs font-semibold text-ink-muted">Interactive Sample Below</span>
            </div>
            <h1 className="text-xl font-extrabold text-ink sm:text-2xl">{meta.title}</h1>
            <p className="max-w-2xl text-sm text-ink-muted">{meta.summary}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
              <span className="text-ink-muted">
                Free: <strong className="text-ink">{meta.freeLimit}</strong>
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-accent-700 dark:text-accent-300">
                <Check className="h-3.5 w-3.5" />
                Pro unlocks: {meta.proBenefit}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:items-end">
            <UpgradeButton size="md" label={`Unlock Pro · ${BRAND_CONFIG.pricing.pro.label}/mo`} />
            <Link
              href="/pricing"
              className="text-center text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
            >
              See all 4 Pro tools included →
            </Link>
          </div>
        </div>
      </Card>

      {/* Readable Sample Preview Label */}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
          <Lock className="h-3.5 w-3.5 text-accent-500" />
          Sample Pro Experience (Preview Only)
        </span>
        <span className="text-xs text-ink-muted">Your real data saves privately after upgrade</span>
      </div>

      {/* Section-Specific Crisp Sample UI */}
      {section === 'workouts' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <div className="flex items-start justify-between gap-2">
              <div>
                <Badge variant="accent">Sample Day 1 · Upper Body</Badge>
                <h2 className="mt-2 text-lg font-bold text-ink">Upper Body Push Focus</h2>
                <p className="text-xs text-ink-muted">
                  Week 2 · Auto-updated +2.5 kg from last week&apos;s lifts
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-accent-500/30 bg-accent-500/10 px-2.5 py-1 text-xs font-bold text-accent-700 dark:text-accent-300">
                <Timer className="h-3.5 w-3.5" />
                01:30 Rest Timer
              </div>
            </div>

            <div className="mt-4 divide-y divide-border rounded-xl border border-border">
              {[
                ['Incline Dumbbell Press', '4 × 8-10', '22.5 kg', 'Chest'],
                ['Barbell Bent-Over Row', '4 × 8-10', '60 kg', 'Back'],
                ['Overhead Dumbbell Press', '3 × 10-12', '15 kg', 'Shoulders'],
                ['Cable Tricep Pushdown', '3 × 12-15', '25 kg', 'Triceps'],
              ].map(([name, setsReps, wt, muscle]) => (
                <div key={name} className="flex items-center justify-between gap-3 p-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">{name}</p>
                    <p className="text-xs text-ink-muted">
                      <span className="font-mono font-semibold text-ink">{setsReps}</span> · Target{' '}
                      {wt} · {muscle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-ink-muted">
                    <ArrowLeftRight className="h-3 w-3" />
                    1-Tap Swap
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex flex-col justify-between bg-surface-muted/30">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5 text-accent-500" />
                <h3 className="text-base font-bold text-ink">Live Set Logger Preview</h3>
              </div>
              <p className="text-sm text-ink-muted">
                Check off each set as you train. Your rest timer starts automatically and next
                week&apos;s weights adjust when you hit your top rep target.
              </p>
              <div className="space-y-2 rounded-xl border border-border bg-surface-card p-3.5 text-xs">
                <div className="flex items-center justify-between rounded-lg bg-accent-500/10 px-3 py-2 font-semibold text-ink">
                  <span>Set #1 · 22.5 kg × 10 reps</span>
                  <span className="inline-flex items-center gap-1 text-accent-600 dark:text-accent-400">
                    <Check className="h-3.5 w-3.5" />
                    Done
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-surface-muted/60 px-3 py-2 text-ink-muted">
                  <span>Set #2 · 22.5 kg × 10 reps</span>
                  <span>Tap to check</span>
                </div>
              </div>
            </div>
            <div className="mt-5 border-t border-border pt-4">
              <UpgradeButton className="w-full" label="Build My Custom Workout Plan · $9.99/mo" />
              <LocalCurrencyPrice
                variant="pill"
                className="mt-1.5 block text-center text-ink-muted"
              />
            </div>
          </Card>
        </div>
      )}

      {section === 'nutrition' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <ProgressRing
                value={1840}
                max={2200}
                size={138}
                strokeWidth={11}
                label="kcal eaten"
                sublabel="360 left"
              />
              <div className="flex-1 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Protein', val: '148g / 165g', pct: 90, bar: 'bg-accent-500' },
                    { label: 'Carbs', val: '185g / 220g', pct: 84, bar: 'bg-sky-500' },
                    { label: 'Fat', val: '54g / 68g', pct: 79, bar: 'bg-amber-500' },
                  ].map((m) => (
                    <div key={m.label} className="rounded-xl bg-surface-muted/60 p-2.5">
                      <p className="text-[11px] text-ink-muted">{m.label}</p>
                      <p className="font-mono text-xs font-bold text-ink">{m.val}</p>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-pill bg-surface-card">
                        <div className={`h-full rounded-pill ${m.bar}`} style={{ width: `${m.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-4 gap-2 border-t border-border pt-3 text-xs">
                  <div>
                    <span className="text-ink-muted">Fiber</span>
                    <p className="font-mono font-bold text-ink">27 / 30g</p>
                  </div>
                  <div>
                    <span className="text-ink-muted">Iron</span>
                    <p className="font-mono font-bold text-ink">14.2 mg</p>
                  </div>
                  <div>
                    <span className="text-ink-muted">Calcium</span>
                    <p className="font-mono font-bold text-ink">820 mg</p>
                  </div>
                  <div>
                    <span className="text-ink-muted">Vit C</span>
                    <p className="font-mono font-bold text-ink">74 mg</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 divide-y divide-border rounded-xl border border-border">
              {[
                ['Breakfast', 'Protein Oats + Mixed Berries', '385 kcal · P 28g'],
                ['Lunch', 'Chicken, Black Bean & Brown Rice Bowl', '590 kcal · P 44g'],
                ['Dinner', 'Herb-Roasted Salmon & Sweet Potato', '540 kcal · P 42g'],
              ].map(([slot, name, metaLine]) => (
                <div key={slot} className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="font-bold text-accent-600 dark:text-accent-400">{slot}</span>
                    <p className="font-semibold text-ink">{name}</p>
                  </div>
                  <span className="font-mono font-bold text-ink">{metaLine}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Hydration &amp; Custom Foods
                </span>
                <Droplets className="h-5 w-5 text-sky-500" />
              </div>
              <p className="mt-3 font-mono text-3xl font-extrabold text-ink">2.25 L</p>
              <p className="text-xs text-ink-muted">Daily goal: 3.0 L</p>
              <ul className="mt-4 space-y-2 text-xs text-ink-muted">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-500" />
                  Log 327+ everyday &amp; international foods in 1 tap
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-500" />
                  Save homemade smoothies &amp; family recipes
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-500" />
                  Quick-add restaurant meals &amp; browse past days
                </li>
              </ul>
            </div>
            <div className="mt-5">
              <UpgradeButton className="w-full" label="Unlock Daily Diary · $9.99/mo" />
              <LocalCurrencyPrice
                variant="pill"
                className="mt-1.5 block text-center text-ink-muted"
              />
            </div>
          </Card>
        </div>
      )}

      {section === 'meal-plan' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5 overflow-x-auto">
              {['Mon (Sample)', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, idx) => (
                <span
                  key={d}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    idx === 0
                      ? 'border-accent-500 bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950'
                      : 'border-border bg-surface-card text-ink-muted'
                  }`}
                >
                  {d}
                  {idx > 0 && <Lock className="h-3 w-3 opacity-60" />}
                </span>
              ))}
            </div>
            <Badge variant="outline">
              <ShoppingBasket className="h-3.5 w-3.5" />
              Auto 7-Day Grocery List Included
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                slot: 'Breakfast',
                title: 'Overnight Protein Oats + Berries',
                kcal: '460 kcal · P 34g · C 56g · F 10g',
                time: '5 min',
                tag: 'High fiber',
              },
              {
                slot: 'Lunch',
                title: 'Paneer Tikka Bowl + Brown Rice',
                kcal: '640 kcal · P 42g · C 64g · F 22g',
                time: '20 min',
                tag: 'High protein',
              },
              {
                slot: 'Dinner',
                title: 'Grilled Salmon + Roasted Potatoes',
                kcal: '590 kcal · P 45g · C 48g · F 23g',
                time: '20 min',
                tag: 'Omega-3 rich',
              },
              {
                slot: 'Snacks',
                title: 'Skyr / Greek Yogurt + Almonds',
                kcal: '260 kcal · P 22g · C 12g · F 13g',
                time: '2 min',
                tag: 'Quick snack',
              },
            ].map((meal) => (
              <Card key={meal.slot}>
                <div className="flex items-center justify-between">
                  <Badge variant="accent">{meal.slot}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                    <Clock className="h-3.5 w-3.5" />
                    {meal.time} · {meal.tag}
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-bold text-ink">{meal.title}</h3>
                <p className="mt-1 font-mono text-xs text-ink-muted">{meal.kcal}</p>
                <div className="mt-4 flex gap-2 border-t border-border pt-3 text-xs text-ink-muted">
                  <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-1.5">
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    1-Tap Swap
                  </span>
                  <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-accent-500/10 py-1.5 font-semibold text-accent-700 dark:text-accent-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Log to Diary
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {section === 'progress' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-ink">
                  Sample 7-Day Moving Average &amp; Goal Forecast
                </h2>
                <p className="text-xs text-ink-muted">
                  Ignores noisy water-weight spikes so you always see your real trend
                </p>
              </div>
              <Badge variant="accent">Goal 77.5 kg</Badge>
            </div>
            <DynamicWeightTrendChart
              points={SAMPLE_WEIGHT_POINTS}
              targetWeightKg={77.5}
              unitSystem="metric"
              height={230}
            />
          </Card>

          <Card className="flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Sample Forecast Snapshot
              </span>
              <p className="mt-2 font-mono text-2xl font-extrabold text-ink">Jan 14, 2027</p>
              <p className="text-xs text-ink-muted">Estimated date to reach goal weight</p>
              <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Weekly trend rate</span>
                  <span className="font-mono font-bold text-ink">-0.55 kg/wk</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Waist / Chest / Arms</span>
                  <span className="font-mono font-bold text-ink">Tracked</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Private check-in photos</span>
                  <span className="font-mono font-bold text-ink">Encrypted sync</span>
                </div>
              </div>
            </div>
            <div>
              <UpgradeButton className="w-full" label="Track My Weight & Goal Date · $9.99/mo" />
              <LocalCurrencyPrice
                variant="pill"
                className="mt-1.5 block text-center text-ink-muted"
              />
            </div>
          </Card>
        </div>
      )}

      {section === 'reports' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card padding="sm">
              <p className="text-xs font-semibold text-ink-muted">Workouts Completed</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-ink">4 / 4</p>
              <p className="mt-1 text-xs text-ink-muted">Volume: 14,850 kg</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-semibold text-ink-muted">Avg Daily Calories</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-ink">2,220 kcal</p>
              <p className="mt-1 text-xs text-ink-muted">Target: 2,250 kcal</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-semibold text-ink-muted">Avg Daily Protein</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-ink">163g</p>
              <p className="mt-1 text-xs text-ink-muted">Target: 165g</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-semibold text-ink-muted">Adherence &amp; Streak</p>
              <div className="mt-2 flex items-center gap-2">
                <p className="font-mono text-2xl font-extrabold text-accent-600 dark:text-accent-400">
                  94%
                </p>
                <Badge variant="accent">
                  <Award className="h-3 w-3" />
                  14d streak
                </Badge>
              </div>
              <p className="mt-1 text-xs text-ink-muted">Weight Δ: -0.5 kg</p>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <h2 className="mb-3 text-base font-bold text-ink">
                Sample Daily Calories vs Target (2,250 kcal)
              </h2>
              <DynamicWeeklyCalorieBarChart data={SAMPLE_CALORIE_BARS} targetCalories={2250} />
            </Card>

            <Card className="flex flex-col justify-between space-y-4">
              <div className="space-y-2.5 text-xs">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  Weekly Highlights &amp; PDF
                </h3>
                <p className="rounded-xl bg-surface-muted/60 p-3 text-ink-muted">
                  <Flame className="mr-1 inline h-3.5 w-3.5 text-accent-500" />
                  You hit 99% of your protein goal across all 7 days and finished every session.
                </p>
                <p className="text-ink-muted">
                  Export clean weekly PDFs or shareable PNG summary cards in 1 click.
                </p>
              </div>
              <div>
                <UpgradeButton className="w-full" label="Unlock Weekly Reports · $9.99/mo" />
                <LocalCurrencyPrice
                  variant="pill"
                  className="mt-1.5 block text-center text-ink-muted"
                />
              </div>
            </Card>
          </div>
        </div>
      )}

      {footerLinks && <div className="pt-1">{footerLinks}</div>}
    </div>
  );
}
