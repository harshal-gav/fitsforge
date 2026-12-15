'use client';

import React, { useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  Check,
  Crown,
  Droplets,
  Dumbbell,
  Flame,
  Plus,
  Scale,
  Utensils,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/useToast';
import { useUnits } from '@/hooks/useUnits';
import { canUse } from '@/lib/config/features';
import { computeActivityStreak } from '@/lib/generators/weeklyReport';
import { computeMovingAverage } from '@/lib/calculators/projection';
import { toDateKey } from '@/lib/utils/date';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Skeleton } from '@/components/ui/Skeleton';
import { UpgradeButton } from '@/components/subscription/UpgradeButton';

const DynamicWeightTrendChart = dynamic(
  () => import('./charts/WeightTrendChart').then((m) => m.WeightTrendChart),
  { ssr: false, loading: () => <Skeleton className="h-[190px] w-full" /> },
);

export function DashboardClient() {
  const { user } = useAuth();
  const bundle = useAppStore((s) => s.bundle);
  const addWaterMl = useAppStore((s) => s.addWaterMl);
  const { plan, loading: subLoading } = useSubscription();
  const { unitSystem, formatWeight } = useUnits();
  const { toast } = useToast();

  const profile = bundle.profile;
  const todayKey = toDateKey();

  useEffect(() => {
    if (typeof window === 'undefined' || !profile) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('welcome') === '1') {
      toast({
        title: 'Your plan is ready!',
        description: `Daily target: ${profile.dailyCalorieTarget} kcal · workout & meal plans unlocked.`,
        variant: 'success',
      });
      window.history.replaceState({}, '', '/dashboard');
    }
  }, [profile, toast]);

  const todaysFoods = useMemo(
    () => bundle.foodLogs.filter((f) => f.date === todayKey),
    [bundle.foodLogs, todayKey],
  );

  const todaysTotals = useMemo(
    () =>
      todaysFoods.reduce(
        (acc, item) => ({
          calories: acc.calories + item.calories,
          proteinG: acc.proteinG + item.proteinG,
          carbsG: acc.carbsG + item.carbsG,
          fatG: acc.fatG + item.fatG,
        }),
        { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      ),
    [todaysFoods],
  );

  const todaysWaterMl = useMemo(
    () => bundle.waterLogs.find((w) => w.date === todayKey)?.ml ?? 0,
    [bundle.waterLogs, todayKey],
  );

  const streakDays = useMemo(
    () => computeActivityStreak(bundle.workoutLogs, bundle.foodLogs),
    [bundle.workoutLogs, bundle.foodLogs],
  );

  const trendPoints = useMemo(
    () => computeMovingAverage(bundle.progressEntries.slice(0, 14), 7),
    [bundle.progressEntries],
  );

  if (subLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  if (plan !== 'pro' || !profile) {
    const memberName =
      profile?.displayName ?? user?.displayName ?? user?.email?.split('@')[0] ?? 'there';
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Hey {memberName}
              </h1>
              <Badge variant={plan === 'pro' ? 'pro' : 'default'}>
                {plan === 'pro' ? 'Pro' : 'Free Account'}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              {plan === 'pro'
                ? 'Finish your 60-second setup to build your custom workouts, daily targets, and 7-day meal plan.'
                : 'Try the free tools below anytime, or unlock everything inside Pro for $9.99/month.'}
            </p>
          </div>

          {plan === 'pro' ? (
            <Link href="/onboarding">
              <Button size="md">
                Complete Plan Setup
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <UpgradeButton size="md" label="Subscribe to Pro · $9.99/mo" />
          )}
        </div>

        <Card className="border-2 border-accent-500/35 bg-gradient-to-r from-accent-500/10 via-surface-card to-teal-500/10">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-pill bg-accent-600 px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-accent-500 dark:text-slate-950">
                <Crown className="h-3 w-3" />
                PRO MEMBERSHIP · $9.99 USD/month
              </div>
              <h2 className="text-lg font-extrabold text-ink sm:text-xl">
                Everything you get with Pro ($9.99/mo)
              </h2>
              <p className="max-w-2xl text-sm text-ink-muted">
                Unlock your complete, ad-free fitness and meal system in seconds — cancel anytime:
              </p>
              <div className="grid gap-1.5 text-xs text-ink sm:grid-cols-2">
                {[
                  'Custom weekly workouts + live rest timer & 1-tap swaps',
                  '7-day allergy-safe meal plans & ready grocery list',
                  'Daily food, protein, carbs, fat, vitamins & water log',
                  'Smooth weight trend chart, goal date & private photos',
                  'Weekly progress report (save PDF or PNG)',
                  'Switch kg/lb anytime + phone & laptop sync',
                ].map((benefit) => (
                  <span key={benefit} className="inline-flex items-start gap-1.5">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-600 dark:text-accent-400" />
                    <span>{benefit}</span>
                  </span>
                ))}
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2 lg:items-end">
              <UpgradeButton size="md" label="Subscribe to Pro · $9.99/mo" />
              <Link
                href="/pricing"
                className="text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                See full plan details →
              </Link>
            </div>
          </div>
        </Card>

        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-ink-muted">
            Included Free With Your Account
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                href: '/calculators',
                title: 'BMR, TDEE & Macro Calculators',
                desc: 'Run Mifflin-St Jeor & protein calculations in metric or imperial units.',
                icon: Calculator,
              },
              {
                href: '/foods',
                title: '327+ Global Foods Database',
                desc: 'Browse calories, macros & micronutrients across Indian, UK, EU & US foods.',
                icon: Utensils,
              },
              {
                href: '/exercises',
                title: '162+ Exercise Form Library',
                desc: 'Step-by-step instructions, common mistakes & alternatives by muscle.',
                icon: BookOpen,
              },
              {
                href: '/guides',
                title: 'Nutrition & Split Guides',
                desc: 'Read meal-plan guides, Indian food calorie breakdowns & split comparisons.',
                icon: BarChart3,
              },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <Link key={tool.href} href={tool.href}>
                  <Card className="flex h-full flex-col justify-between transition hover:border-accent-500/50">
                    <div>
                      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-bold text-ink">{tool.title}</h3>
                      <p className="mt-1 text-xs text-ink-muted">{tool.desc}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent-600 dark:text-accent-400">
                      Open tool
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const nextWorkoutDay =
    bundle.workoutPlan?.days[
      bundle.workoutLogs.length % Math.max(1, bundle.workoutPlan.days.length)
    ] ?? null;

  const caloriesRemaining = Math.max(0, profile.dailyCalorieTarget - todaysTotals.calories);
  const showFullMacros = canUse(plan, 'full_macros_and_micronutrients');

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Hey {profile.displayName} 👋
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Goal:{' '}
            <span className="font-semibold capitalize text-ink">
              {profile.goal.replace('_', ' ')}
            </span>{' '}
            · Target{' '}
            <span className="font-mono font-semibold text-ink">
              {profile.dailyCalorieTarget} kcal
            </span>
            /day
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/nutrition">
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4" />
              Log Food
            </Button>
          </Link>
          <Link href="/progress">
            <Button variant="outline" size="sm">
              <Scale className="h-4 w-4" />
              Log Weight
            </Button>
          </Link>
          {nextWorkoutDay && (
            <Link href={`/workouts/${nextWorkoutDay.id}`}>
              <Button size="sm">
                <Dumbbell className="h-4 w-4" />
                Start Workout
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid gap-5 md:grid-cols-3">
        {/* Calorie Ring & Macros */}
        <Card className="md:col-span-2">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex flex-col items-center">
              <ProgressRing
                value={todaysTotals.calories}
                max={profile.dailyCalorieTarget}
                size={146}
                strokeWidth={11}
                label="kcal eaten"
                sublabel={`${caloriesRemaining} left`}
              />
            </div>

            <div className="flex-1 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-ink">Today&apos;s Nutrition</h2>
                <Link
                  href="/nutrition"
                  className="text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
                >
                  Open diary →
                </Link>
              </div>

              {showFullMacros ? (
                <div className="space-y-3">
                  {[
                    {
                      label: 'Protein',
                      val: todaysTotals.proteinG,
                      target: profile.macroTargets.proteinG,
                      bar: 'bg-accent-500',
                    },
                    {
                      label: 'Carbs',
                      val: todaysTotals.carbsG,
                      target: profile.macroTargets.carbsG,
                      bar: 'bg-sky-500',
                    },
                    {
                      label: 'Fat',
                      val: todaysTotals.fatG,
                      target: profile.macroTargets.fatG,
                      bar: 'bg-amber-500',
                    },
                  ].map((m) => {
                    const pct = Math.min(100, Math.round((m.val / Math.max(1, m.target)) * 100));
                    return (
                      <div key={m.label}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-semibold text-ink">{m.label}</span>
                          <span className="font-mono text-ink-muted">
                            {Math.round(m.val)}g / {m.target}g
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-pill bg-surface-muted">
                          <div
                            className={`h-full rounded-pill transition-all ${m.bar}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-border bg-surface-muted/60 p-3.5 text-xs text-ink-muted">
                  <p className="font-semibold text-ink">Free Tier: Calorie & Water Tracking</p>
                  <p className="mt-1">
                    Upgrade to Pro to unlock real-time protein, carb, fat, and micronutrient bars.
                  </p>
                </div>
              )}

              {/* Water Quick Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex items-center gap-2 text-xs">
                  <Droplets className="h-4 w-4 text-sky-500" />
                  <span className="font-semibold text-ink">
                    {(todaysWaterMl / 1000).toFixed(2)} L
                  </span>
                  <span className="text-ink-muted">
                    / {(profile.waterTargetMl / 1000).toFixed(1)} L water
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addWaterMl(todayKey, 250)}
                    className="h-7 px-2.5 text-xs"
                  >
                    +250ml
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addWaterMl(todayKey, 500)}
                    className="h-7 px-2.5 text-xs"
                  >
                    +500ml
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Streak & Current Weight */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Consistency
              </span>
              <Badge variant="accent">
                <Flame className="h-3 w-3" />
                Active
              </Badge>
            </div>
            <p className="mt-3 font-mono text-4xl font-extrabold text-ink">
              {streakDays}{' '}
              <span className="text-base font-semibold text-ink-muted">day streak</span>
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {bundle.workoutLogs.length} total workouts logged
            </p>
          </div>

          <div className="mt-6 space-y-2 border-t border-border pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Current weight</span>
              <span className="font-mono font-bold text-ink">{formatWeight(profile.weightKg)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Goal weight</span>
              <span className="font-mono font-bold text-accent-600 dark:text-accent-400">
                {formatWeight(profile.targetWeightKg)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Today's Workout + Weight Trend */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Next Scheduled Session
              </span>
              <h2 className="mt-1 text-lg font-bold text-ink">
                {nextWorkoutDay ? nextWorkoutDay.title : 'Generate your workout split'}
              </h2>
            </div>
            <Link
              href="/workouts"
              className="text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
            >
              Full plan →
            </Link>
          </div>

          {nextWorkoutDay ? (
            <>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {nextWorkoutDay.focusMuscles.map((m) => (
                  <Badge key={m} variant="outline">
                    {m}
                  </Badge>
                ))}
                <Badge variant="default">~{nextWorkoutDay.estimatedMinutes} min</Badge>
              </div>
              <ul className="mt-4 space-y-2">
                {nextWorkoutDay.exercises.slice(0, 4).map((ex) => (
                  <li
                    key={ex.id}
                    className="flex items-center justify-between rounded-xl bg-surface-muted/60 px-3 py-2 text-sm"
                  >
                    <span className="font-medium text-ink">{ex.name}</span>
                    <span className="font-mono text-xs text-ink-muted">
                      {ex.sets} × {ex.reps}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-5">
                <Link href={`/workouts/${nextWorkoutDay.id}`}>
                  <Button className="w-full">
                    Begin Session
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <div className="mt-4">
              <Link href="/workouts">
                <Button>Build Workout Plan</Button>
              </Link>
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Body Weight Trend
              </span>
              <h2 className="mt-1 text-lg font-bold text-ink">7-Day Moving Average</h2>
            </div>
            <Link
              href="/progress"
              className="text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
            >
              View details →
            </Link>
          </div>
          {trendPoints.length > 0 ? (
            <DynamicWeightTrendChart
              points={trendPoints}
              targetWeightKg={profile.targetWeightKg}
              unitSystem={unitSystem}
              height={195}
            />
          ) : (
            <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-border text-sm text-ink-muted">
              Log weigh-ins in Progress to see your moving average chart.
            </div>
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            href: '/nutrition/meal-plan',
            title: '7-Day Meal Plan',
            desc: 'Matches calories & allergies',
            icon: CalendarDays,
          },
          {
            href: '/exercises',
            title: 'Exercise Library',
            desc: '160+ guided movements',
            icon: Dumbbell,
          },
          {
            href: '/nutrition',
            title: 'Food Search (320+)',
            desc: 'Indian, UK, EU & US foods',
            icon: Utensils,
          },
          {
            href: '/reports',
            title: 'Weekly Reports',
            desc: 'Adherence & PDF scorecards',
            icon: BarChart3,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Card
                className="flex items-center gap-3.5 transition hover:border-accent-500/40"
                padding="sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{item.title}</p>
                  <p className="truncate text-xs text-ink-muted">{item.desc}</p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
