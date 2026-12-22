'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Crown,
  Dumbbell,
  Lock,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { computeBmr, computeCalorieTarget, computeTdee } from '@/lib/calculators/bmr';
import { computeMacroTargets, computeWaterTargetMl } from '@/lib/calculators/macros';
import { kgToLb, lbToKg } from '@/lib/calculators/units';
import { generateMealPlan } from '@/lib/generators/mealPlanner';
import { generateWorkoutPlan } from '@/lib/generators/workoutGenerator';
import { BRAND_CONFIG } from '@/lib/config/brand';
import type {
  CuisinePreference,
  DietPreference,
  EquipmentOption,
  FitnessGoal,
  UnitSystem,
} from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { NumberInput } from '@/components/ui/NumberInput';
import { Select } from '@/components/ui/Select';
import { UnitToggle } from '@/components/ui/UnitToggle';
import { UpgradeButton } from '@/components/subscription/UpgradeButton';
import { cn } from '@/lib/utils/cn';

const GOAL_OPTIONS: Array<{ id: FitnessGoal; label: string; tag: string }> = [
  { id: 'lose_weight', label: 'Lose Fat', tag: '-450 kcal/day' },
  { id: 'build_muscle', label: 'Build Muscle', tag: '+250 kcal/day' },
  { id: 'maintain', label: 'Stay Fit', tag: 'Maintenance' },
];

const TRAINING_SETUPS: Array<{
  id: string;
  label: string;
  daysPerWeek: number;
  equipment: EquipmentOption[];
}> = [
  {
    id: 'home',
    label: 'Home (3 days/wk)',
    daysPerWeek: 3,
    equipment: ['bodyweight', 'dumbbells'],
  },
  {
    id: 'gym4',
    label: 'Gym (4 days/wk)',
    daysPerWeek: 4,
    equipment: ['barbell', 'dumbbells', 'cable_machine', 'gym_machines', 'bodyweight'],
  },
  {
    id: 'gym5',
    label: 'Gym (5 days/wk)',
    daysPerWeek: 5,
    equipment: ['barbell', 'dumbbells', 'cable_machine', 'gym_machines', 'bodyweight'],
  },
];

export function PlanPreviewBuilder({
  variant = 'landing',
}: {
  variant?: 'landing' | 'dashboard';
}) {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [goal, setGoal] = useState<FitnessGoal>('lose_weight');
  const [dietPreference, setDietPreference] = useState<DietPreference>('omnivore');
  const [cuisinePreference, setCuisinePreference] = useState<CuisinePreference>('mixed');
  const [setupId, setSetupId] = useState<string>('gym4');
  const [weightInput, setWeightInput] = useState<number | ''>(76);
  const [previewTab, setPreviewTab] = useState<'meals' | 'workout'>('meals');

  const handleUnitToggle = (nextUnit: UnitSystem) => {
    if (nextUnit === unitSystem) return;
    if (typeof weightInput === 'number' && weightInput > 0) {
      setWeightInput(nextUnit === 'imperial' ? kgToLb(weightInput) : lbToKg(weightInput));
    }
    setUnitSystem(nextUnit);
  };

  const setup = useMemo(
    () => TRAINING_SETUPS.find((s) => s.id === setupId) ?? TRAINING_SETUPS[1]!,
    [setupId],
  );

  const preview = useMemo(() => {
    const rawWeight =
      typeof weightInput === 'number'
        ? unitSystem === 'metric'
          ? weightInput
          : lbToKg(weightInput)
        : 76;
    const safeWeightKg = Math.min(220, Math.max(40, Number.isFinite(rawWeight) ? rawWeight : 76));
    const bmr = computeBmr({
      weightKg: safeWeightKg,
      heightCm: 173,
      age: 29,
      sex: 'male',
    });
    const tdee = computeTdee(bmr, 'moderate');
    const dailyCalorieTarget = computeCalorieTarget(tdee, goal, 'male');
    const macroTargets = computeMacroTargets({
      calorieTarget: dailyCalorieTarget,
      weightKg: safeWeightKg,
      goal,
      dietPreference,
    });
    const waterTargetMl = computeWaterTargetMl(safeWeightKg, 'moderate');

    const workoutPlan = generateWorkoutPlan({
      goal,
      experienceLevel: 'intermediate',
      daysPerWeek: setup.daysPerWeek,
      equipment: setup.equipment,
      weightKg: safeWeightKg,
    });

    const mealPlan = generateMealPlan({
      dailyCalorieTarget,
      dietPreference,
      allergies: [],
      cuisinePreference,
    });

    return {
      dailyCalorieTarget,
      macroTargets,
      waterTargetMl,
      workoutPlan,
      mealPlan,
    };
  }, [weightInput, unitSystem, goal, dietPreference, cuisinePreference, setup]);

  const sampleDay1Meals = preview.mealPlan.days[0];
  const sampleDay1Workout = preview.workoutPlan.days[0];

  return (
    <Card padding="lg" className="border-2 border-accent-500/30 shadow-elevated">
      <div className="flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <Badge variant="accent" className="mb-2">
            <Sparkles className="h-3 w-3" />
            Live Interactive Preview · No Card Needed
          </Badge>
          <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
            See your personal Day 1 plan in 10 seconds
          </h2>
          <p className="mt-1 text-xs text-ink-muted sm:text-sm">
            Pick your goal and food style below — see exactly what Pro generates for you before
            subscribing.
          </p>
        </div>
        <UnitToggle value={unitSystem} onChange={handleUnitToggle} />
      </div>

      {/* Simple 1-Row Controls */}
      <div className="mt-5 grid gap-4 lg:grid-cols-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">1. Goal</label>
          <div className="grid grid-cols-3 gap-1.5">
            {GOAL_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGoal(opt.id)}
                className={cn(
                  'rounded-xl border px-2 py-2 text-center text-xs font-semibold transition',
                  goal === opt.id
                    ? 'border-accent-500 bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950'
                    : 'border-border bg-surface text-ink-muted hover:text-ink',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <Select
          label="2. Diet style"
          value={dietPreference}
          onChange={(e) => setDietPreference(e.target.value as DietPreference)}
        >
          <option value="omnivore">Omnivore (All Foods)</option>
          <option value="vegetarian">Vegetarian</option>
          <option value="eggetarian">Eggetarian</option>
          <option value="vegan">Vegan</option>
          <option value="halal">Halal</option>
          <option value="keto">Low-Carb / Keto</option>
          <option value="pescatarian">Pescatarian</option>
        </Select>

        <Select
          label="3. Food region & workout"
          value={`${cuisinePreference}:${setupId}`}
          onChange={(e) => {
            const [c, s] = e.target.value.split(':');
            if (c) setCuisinePreference(c as CuisinePreference);
            if (s) setSetupId(s);
          }}
        >
          <option value="mixed:gym4">Global Mix · Gym 4d/wk</option>
          <option value="indian:gym4">Indian Meals · Gym 4d/wk</option>
          <option value="indian:home">Indian Meals · Home 3d/wk</option>
          <option value="european:gym4">European · Gym 4d/wk</option>
          <option value="western:home">US &amp; UK · Home 3d/wk</option>
          <option value="mixed:gym5">Global Mix · Gym 5d/wk</option>
        </Select>

        <NumberInput
          label={`4. Current weight (${unitSystem === 'metric' ? 'kg' : 'lb'})`}
          allowDecimal
          value={weightInput}
          onValueChange={setWeightInput}
        />
      </div>

      {/* Generated Targets Strip */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-3.5 sm:grid-cols-5">
        <div>
          <p className="text-[11px] font-semibold text-ink-muted">Daily Calories</p>
          <p className="font-mono text-lg font-extrabold text-accent-600 dark:text-accent-400">
            {preview.dailyCalorieTarget} kcal
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-ink-muted">Protein</p>
          <p className="font-mono text-lg font-extrabold text-ink">
            {preview.macroTargets.proteinG}g
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-ink-muted">Carbs</p>
          <p className="font-mono text-lg font-extrabold text-ink">
            {preview.macroTargets.carbsG}g
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-ink-muted">Fat</p>
          <p className="font-mono text-lg font-extrabold text-ink">{preview.macroTargets.fatG}g</p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="text-[11px] font-semibold text-ink-muted">Water Target</p>
          <p className="font-mono text-lg font-extrabold text-ink">
            {(preview.waterTargetMl / 1000).toFixed(1)} L
          </p>
        </div>
      </div>

      {/* Preview Tabs: Sample Meals vs Sample Workout */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-surface-muted/60 p-1">
          <button
            type="button"
            onClick={() => setPreviewTab('meals')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition',
              previewTab === 'meals'
                ? 'bg-surface-card text-ink shadow-soft'
                : 'text-ink-muted hover:text-ink',
            )}
          >
            <Utensils className="h-3.5 w-3.5 text-accent-500" />
            Sample Day 1 Meals
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('workout')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition',
              previewTab === 'workout'
                ? 'bg-surface-card text-ink shadow-soft'
                : 'text-ink-muted hover:text-ink',
            )}
          >
            <Dumbbell className="h-3.5 w-3.5 text-accent-500" />
            Sample Day 1 Workout ({preview.workoutPlan.days.length}-Day Split)
          </button>
        </div>

        <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
          <Lock className="h-3.5 w-3.5 text-accent-500" />
          Days 2–7, grocery list &amp; live tracking unlock with Pro
        </span>
      </div>

      {previewTab === 'meals' && sampleDay1Meals && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(['breakfast', 'lunch', 'dinner', 'snacks'] as const).map((slot) => {
            const meal = sampleDay1Meals.meals[slot];
            return (
              <div
                key={slot}
                className="flex flex-col justify-between rounded-xl border border-border bg-surface p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
                      {slot}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                      <Clock className="h-3 w-3" />
                      {meal.prepMinutes}m
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-ink">{meal.title}</p>
                </div>
                <p className="mt-2.5 border-t border-border/70 pt-2 font-mono text-[11px] text-ink-muted">
                  <strong className="text-ink">{meal.calories} kcal</strong> · {meal.proteinG}g P
                </p>
              </div>
            );
          })}
        </div>
      )}

      {previewTab === 'workout' && sampleDay1Workout && (
        <div className="mt-4 rounded-xl border border-border bg-surface p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
                Day 1 of {preview.workoutPlan.days.length} ·{' '}
                {preview.workoutPlan.splitType.replace(/_/g, ' ')}
              </p>
              <h3 className="text-base font-bold text-ink">{sampleDay1Workout.title}</h3>
            </div>
            <Badge variant="outline">~{sampleDay1Workout.estimatedMinutes} min · Rest timer ready</Badge>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {sampleDay1Workout.exercises.slice(0, 4).map((ex) => (
              <div
                key={ex.id}
                className="flex items-center justify-between rounded-xl border border-border bg-surface-card px-3 py-2.5 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate font-semibold text-ink">{ex.name}</p>
                  <p className="text-[11px] capitalize text-ink-muted">
                    {ex.primaryMuscle} · {ex.equipment.replace(/_/g, ' ')}
                  </p>
                </div>
                <span className="shrink-0 font-mono font-bold text-ink">
                  {ex.sets} × {ex.reps}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Conversion Footer */}
      <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-accent-500/35 bg-gradient-to-r from-accent-500/10 via-surface-card to-teal-500/10 p-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-sm font-extrabold text-ink">
            Ready to save this full 7-day plan &amp; track daily progress?
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <Check className="h-3.5 w-3.5 text-accent-500" />
              All 7 days + grocery list
            </span>
            <span className="inline-flex items-center gap-1">
              <Check className="h-3.5 w-3.5 text-accent-500" />
              Live workout logger &amp; auto weight progression
            </span>
            <span className="inline-flex items-center gap-1">
              <Check className="h-3.5 w-3.5 text-accent-500" />
              Weight goal forecast &amp; weekly PDF reports
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {variant === 'dashboard' ? (
            <UpgradeButton size="md" label={`Unlock Full Plan · ${BRAND_CONFIG.pricing.pro.label}/mo`} />
          ) : (
            <Link
              href="/pricing"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent-600 px-5 text-sm font-semibold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
            >
              <Crown className="h-4 w-4" />
              Unlock Full Plan · {BRAND_CONFIG.pricing.pro.label}/mo
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <Link
            href="/calculators"
            className="inline-flex h-11 items-center justify-center gap-1 rounded-xl border border-border bg-surface-card px-4 text-xs font-semibold text-ink hover:bg-surface-muted"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Detailed Calculators
          </Link>
        </div>
      </div>
    </Card>
  );
}
