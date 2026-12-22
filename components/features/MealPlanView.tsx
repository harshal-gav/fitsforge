'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShoppingBasket,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { generateMealPlan, generateSwapMeal } from '@/lib/generators/mealPlanner';
import { canUse } from '@/lib/config/features';
import { toDateKey } from '@/lib/utils/date';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/useToast';
import { useAppStore } from '@/store/useAppStore';
import type { MealSlot, PlannedMeal } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProGate } from '@/components/subscription/ProGate';
import { ProFeaturePreview } from '@/components/subscription/ProFeaturePreview';
import { SectionTabs } from '@/components/layout/SectionTabs';

const NUTRITION_TABS = [
  { href: '/nutrition', label: 'Daily Food Diary', exact: true },
  { href: '/nutrition/meal-plan', label: '7-Day Meal Plan & Groceries' },
];

export function MealPlanView() {
  const profile = useAppStore((s) => s.bundle.profile);
  const mealPlan = useAppStore((s) => s.bundle.mealPlan);
  const customFoods = useAppStore((s) => s.bundle.customFoods);
  const setMealPlan = useAppStore((s) => s.setMealPlan);
  const swapPlannedMeal = useAppStore((s) => s.swapPlannedMeal);
  const toggleGroceryItem = useAppStore((s) => s.toggleGroceryItem);
  const addFoodLogs = useAppStore((s) => s.addFoodLogs);
  const { plan: tier, loading: subLoading } = useSubscription();
  const { toast } = useToast();

  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'plan' | 'grocery'>('plan');
  const [proModalOpen, setProModalOpen] = useState(false);

  if (subLoading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (tier !== 'pro') {
    return (
      <div className="space-y-5">
        <SectionTabs items={NUTRITION_TABS} />
        <ProFeaturePreview
          section="meal-plan"
          footerLinks={
            <p className="text-xs text-ink-muted">
              Want free nutrition lookup?{' '}
              <Link href="/foods" className="font-semibold text-accent-600 underline">
                Browse all 327+ foods →
              </Link>
            </p>
          }
        />
      </div>
    );
  }

  if (!profile) return null;

  const isPro = canUse(tier, 'full_week_meal_plan');

  const handleGenerateOrRegen = async () => {
    if (mealPlan && !canUse(tier, 'unlimited_meal_plan_regen')) {
      setProModalOpen(true);
      return;
    }
    const next = generateMealPlan(profile, {
      seed: Math.floor(Math.random() * 50),
      customFoods,
    });
    await setMealPlan(next);
    toast({
      title: '7-day meal plan updated',
      description: `Aligned with ${profile.dailyCalorieTarget} kcal · ${profile.dietPreference}`,
      variant: 'success',
    });
  };

  const handleSwapMeal = async (dayIndex: number, slot: MealSlot, currentTitle: string) => {
    if (!canUse(tier, 'unlimited_meal_plan_regen')) {
      setProModalOpen(true);
      return;
    }
    const replacement = generateSwapMeal(profile, slot, currentTitle, customFoods);
    await swapPlannedMeal(dayIndex, slot, replacement);
    toast({ title: `Swapped ${slot}`, description: replacement.title, variant: 'success' });
  };

  const handleOneTapLogMeal = async (meal: PlannedMeal) => {
    const todayKey = toDateKey();
    const nowIso = new Date().toISOString();
    await addFoodLogs(
      meal.items.map((item) => ({
        id: `mp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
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
      description: `${meal.calories} kcal added to today's ${meal.slot}`,
      variant: 'success',
    });
  };

  const activeDay = mealPlan?.days[selectedDayIdx] ?? mealPlan?.days[0] ?? null;
  const dayLocked = !isPro && selectedDayIdx > 0;

  return (
    <div className="space-y-6">
      <SectionTabs items={NUTRITION_TABS} />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Personalized Meal Plan</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {profile.dailyCalorieTarget} kcal/day · {profile.dietPreference} ·{' '}
            {profile.allergies.length > 0
              ? `No ${profile.allergies.join(', ')}`
              : 'No allergy exclusions'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={viewMode === 'grocery' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setViewMode((v) => (v === 'plan' ? 'grocery' : 'plan'))}
          >
            <ShoppingBasket className="h-4 w-4" />
            {viewMode === 'grocery' ? 'Back to Meals' : 'Grocery List'}
          </Button>

          <Button size="sm" onClick={handleGenerateOrRegen}>
            <RefreshCw className="h-4 w-4" />
            {mealPlan ? 'Regenerate Week' : 'Generate Plan'}
            {mealPlan && !isPro && <Sparkles className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {!mealPlan ? (
        <EmptyState
          icon={<Utensils className="h-6 w-6" />}
          title="No meal plan generated yet"
          description="Create a personalized menu tailored to your calorie target, dietary rules, and favorite cuisines."
          action={<Button onClick={handleGenerateOrRegen}>Generate Meal Plan</Button>}
        />
      ) : viewMode === 'grocery' ? (
        <ProGate feature="full_week_meal_plan" blurPreview>
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">7-Day Grocery List</h2>
              <Badge variant="accent">{mealPlan.groceryList.length} items</Badge>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {mealPlan.groceryList.map((item) => (
                <button
                  key={item.foodId}
                  type="button"
                  onClick={() => toggleGroceryItem(item.foodId)}
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                    item.checked
                      ? 'border-accent-500/40 bg-accent-500/10 opacity-70'
                      : 'border-border hover:bg-surface-muted/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        item.checked
                          ? 'border-accent-600 bg-accent-600 text-white'
                          : 'border-border'
                      }`}
                    >
                      {item.checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-semibold ${
                          item.checked ? 'line-through text-ink-muted' : 'text-ink'
                        }`}
                      >
                        {item.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {item.totalServings} × {item.unitLabel}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">{item.category}</Badge>
                </button>
              ))}
            </div>
          </Card>
        </ProGate>
      ) : (
        <>
          {/* Day Selector Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {mealPlan.days.map((day) => {
              const locked = !isPro && day.dayIndex > 0;
              return (
                <button
                  key={day.dayIndex}
                  type="button"
                  onClick={() => setSelectedDayIdx(day.dayIndex)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    selectedDayIdx === day.dayIndex
                      ? 'border-accent-500 bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950'
                      : 'border-border bg-surface-card text-ink-muted hover:text-ink'
                  }`}
                >
                  <span>{day.dayName}</span>
                  {day.dayIndex === 0 && !isPro && (
                    <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px]">Sample</span>
                  )}
                  {locked && <span className="text-[10px] opacity-75">PRO</span>}
                </button>
              );
            })}
          </div>

          {activeDay && (
            <div className={dayLocked ? 'relative' : ''}>
              {dayLocked ? (
                <ProGate feature="full_week_meal_plan" blurPreview>
                  <DayMealGrid
                    day={activeDay}
                    onSwap={handleSwapMeal}
                    onLog={handleOneTapLogMeal}
                  />
                </ProGate>
              ) : (
                <DayMealGrid day={activeDay} onSwap={handleSwapMeal} onLog={handleOneTapLogMeal} />
              )}
            </div>
          )}
        </>
      )}

      <Modal
        open={proModalOpen}
        onClose={() => setProModalOpen(false)}
        title="Unlock Full 7-Day Meal Planning"
      >
        <ProGate feature="unlimited_meal_plan_regen">
          <div />
        </ProGate>
      </Modal>
    </div>
  );
}

function DayMealGrid({
  day,
  onSwap,
  onLog,
}: {
  day: NonNullable<ReturnType<typeof generateMealPlan>['days'][number]>;
  onSwap: (dayIndex: number, slot: MealSlot, currentTitle: string) => void;
  onLog: (meal: PlannedMeal) => void;
}) {
  return (
    <div className="space-y-4">
      <Card padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-bold text-ink">{day.dayName} Totals</span>
          <div className="flex flex-wrap gap-3 font-mono text-xs">
            <span className="font-bold text-accent-600 dark:text-accent-400">
              {day.totals.calories} kcal
            </span>
            <span className="text-ink-muted">P {day.totals.proteinG}g</span>
            <span className="text-ink-muted">C {day.totals.carbsG}g</span>
            <span className="text-ink-muted">F {day.totals.fatG}g</span>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {(['breakfast', 'lunch', 'dinner', 'snacks'] as MealSlot[]).map((slot) => {
          const meal = day.meals[slot];
          return (
            <Card key={meal.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="accent" className="capitalize">
                    {slot}
                  </Badge>
                  <div className="flex items-center gap-2 text-xs text-ink-muted">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{meal.prepMinutes} min</span>
                    <Badge variant="outline" className="uppercase">
                      {meal.region}
                    </Badge>
                  </div>
                </div>

                <h3 className="mt-3 text-base font-bold text-ink">{meal.title}</h3>
                <p className="mt-1 font-mono text-xs text-ink-muted">
                  <span className="font-bold text-ink">{meal.calories} kcal</span> · P{' '}
                  {meal.proteinG}g · C {meal.carbsG}g · F {meal.fatG}g
                </p>

                <ul className="mt-3 space-y-1 text-xs text-ink-muted">
                  {meal.items.map((item, idx) => (
                    <li key={`${item.foodId}-${idx}`}>
                      • {item.servings} × {item.servingLabel} — {item.name}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex gap-2 border-t border-border pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => onSwap(day.dayIndex, slot, meal.title)}
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  Swap
                </Button>
                <Button size="sm" className="flex-1" onClick={() => onLog(meal)}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Log this meal
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
