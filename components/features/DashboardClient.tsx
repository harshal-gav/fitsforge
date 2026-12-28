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
  CheckCircle2,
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
import type { MealSlot, PlannedMeal } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Skeleton } from '@/components/ui/Skeleton';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';
import { UpgradeButton } from '@/components/subscription/UpgradeButton';
import { PlanPreviewBuilder } from '@/components/features/PlanPreviewBuilder';

const DynamicWeightTrendChart = dynamic(
  () => import('./charts/WeightTrendChart').then((m) => m.WeightTrendChart),
  { ssr: false, loading: () => <Skeleton className="h-[190px] w-full" /> },
);

export function DashboardClient() {
  const { user } = useAuth();
  const bundle = useAppStore((s) => s.bundle);
  const addWaterMl = useAppStore((s) => s.addWaterMl);
  const addFoodLogs = useAppStore((s) => s.addFoodLogs);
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

  // Match weekday index where Monday = 0 .. Sunday = 6
  const todaysPlannedDay = useMemo(() => {
    if (!bundle.mealPlan || bundle.mealPlan.days.length === 0) return null;
    const jsDay = new Date().getDay();
    const mondayIdx = jsDay === 0 ? 6 : jsDay - 1;
    return bundle.mealPlan.days[mondayIdx] ?? bundle.mealPlan.days[0] ?? null;
  }, [bundle.mealPlan]);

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
              {plan === 'pro' ? (
                'Finish your 60-second setup to build your custom workouts, daily targets, and 7-day meal plan.'
              ) : (
                <>
                  Preview your personalized Day 1 plan below, or unlock Pro ($9.99/mo
                  <LocalCurrencyPrice />) to save and track everything.
                </>
              )}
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
            <UpgradeButton size="md" label="Unlock Pro · $9.99/mo" />
          )}
        </div>

        {plan === 'free' && <PlanPreviewBuilder variant="dashboard" />}

        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-ink-muted">
            Free Reference Tools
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
                desc: 'Browse calories, macros & micronutrients across everyday & international foods.',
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
                desc: 'Read meal-plan guides, macro breakdowns & split comparisons.',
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

  const handleQuickLogPlannedMeal = async (meal: PlannedMeal) => {
    const nowIso = new Date().toISOString();
    await addFoodLogs(
      meal.items.map((item) => ({
        id: `dash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: todayKey,
        slot: meal.slot,
        foodId: item.foodId,
        foodName: item.name,
        servings: item.servings,
        calories: item.calories,
        proteinG: item.proteinG,
        carbsG: item.carbsG,
        fatG: item.fatG,
        fiberG: item.fiberG,
        micronutrients: {},
        loggedAt: nowIso,
      })),
    );
    toast({
      title: `Logged ${meal.title}`,
      description: `${meal.calories} kcal added to ${meal.slot}`,
      variant: 'success',
    });
  };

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

      {/* Today's Workout + Today's Planned Meals */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <div>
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
              </>
            ) : null}
          </div>

          <div className="mt-5">
            {nextWorkoutDay ? (
              <Link href={`/workouts/${nextWorkoutDay.id}`}>
                <Button className="w-full">
                  Begin Session
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Link href="/workouts">
                <Button className="w-full">Build Workout Plan</Button>
              </Link>
            )}
          </div>
        </Card>

        {/* Today's Planned Meals with 1-Tap Log */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Today&apos;s Planned Meals
                </span>
                <h2 className="mt-1 text-lg font-bold text-ink">
                  {todaysPlannedDay ? `${todaysPlannedDay.dayName} Menu` : 'Build your 7-day menu'}
                </h2>
              </div>
              <Link
                href="/nutrition/meal-plan"
                className="text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                7-day plan →
              </Link>
            </div>

            {todaysPlannedDay ? (
              <div className="mt-4 space-y-2">
                {(['breakfast', 'lunch', 'dinner', 'snacks'] as MealSlot[]).map((slot) => {
                  const meal = todaysPlannedDay.meals[slot];
                  return (
                    <div
                      key={meal.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-surface-muted/60 px-3 py-2 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase text-accent-600 dark:text-accent-400">
                          {slot}
                        </p>
                        <p className="truncate font-medium text-ink">{meal.title}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-xs text-ink-muted">
                          {meal.calories} kcal
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickLogPlannedMeal(meal)}
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-border bg-surface-card px-2 text-xs font-semibold text-ink transition hover:border-accent-500 hover:text-accent-600"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Log
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-border p-4 text-sm text-ink-muted">
                Generate your personalized 7-day meal plan to log planned dishes in one tap.
              </p>
            )}
          </div>

          <div className="mt-5">
            <Link href="/nutrition/meal-plan">
              <Button variant="outline" className="w-full">
                <CalendarDays className="h-4 w-4" />
                Open Full 7-Day Meal Plan &amp; Groceries
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* Weight Trend + Quick Shortcuts */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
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

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {[
            {
              href: '/reports',
              title: 'Weekly Reports',
              desc: 'Adherence scorecards & PDF export',
              icon: BarChart3,
            },
            {
              href: '/exercises',
              title: 'Exercise Library',
              desc: '162+ form guides & alternatives',
              icon: Dumbbell,
            },
            {
              href: '/foods',
              title: 'Food Lookup (327+)',
              desc: 'Everyday & international foods',
              icon: Utensils,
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
    </div>
  );
}
