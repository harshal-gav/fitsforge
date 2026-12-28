'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Crown, Lock, Sparkles } from 'lucide-react';
import { trackEvent } from '@/lib/analytics/ga';
import { computeBmr, computeCalorieTarget, computeTdee } from '@/lib/calculators/bmr';
import { computeMacroTargets, computeWaterTargetMl } from '@/lib/calculators/macros';
import { cmToFtIn, ftInToCm, kgToLb, lbToKg } from '@/lib/calculators/units';
import { generateMealPlan } from '@/lib/generators/mealPlanner';
import { BRAND_CONFIG } from '@/lib/config/brand';
import type {
  ActivityLevel,
  BiologicalSex,
  DietPreference,
  FitnessGoal,
  UnitSystem,
} from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { NumberInput } from '@/components/ui/NumberInput';
import { Select } from '@/components/ui/Select';
import { UnitToggle } from '@/components/ui/UnitToggle';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';
import { cn } from '@/lib/utils/cn';

export type CalculatorKind = 'tdee' | 'bmr' | 'macro' | 'protein';

const CALCULATOR_TABS: Array<{ mode: CalculatorKind; href: string; label: string }> = [
  { mode: 'tdee', href: '/calculators/tdee', label: 'Calorie / TDEE' },
  { mode: 'bmr', href: '/calculators/bmr', label: 'Resting BMR' },
  { mode: 'macro', href: '/calculators/macro', label: 'Macros & Keto' },
  { mode: 'protein', href: '/calculators/protein', label: 'Daily Protein' },
];

export function FitnessCalculatorClient({ mode }: { mode: CalculatorKind }) {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [sex, setSex] = useState<BiologicalSex>('male');
  const [age, setAge] = useState<number | ''>(28);
  const [heightCmInput, setHeightCmInput] = useState<number | ''>(175);
  const [heightFtInput, setHeightFtInput] = useState<number | ''>(5);
  const [heightInInput, setHeightInInput] = useState<number | ''>(9);
  const [weightInput, setWeightInput] = useState<number | ''>(74);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [goal, setGoal] = useState<FitnessGoal>('build_muscle');
  const [dietPreference, setDietPreference] = useState<DietPreference>('omnivore');
  const isInitialRender = useRef(true);

  const handleUnitToggle = (nextUnit: UnitSystem) => {
    if (nextUnit === unitSystem) return;
    if (nextUnit === 'imperial') {
      if (typeof heightCmInput === 'number' && heightCmInput > 0) {
        const ftIn = cmToFtIn(heightCmInput);
        setHeightFtInput(ftIn.feet);
        setHeightInInput(ftIn.inches);
      } else {
        setHeightFtInput('');
        setHeightInInput('');
      }
      setWeightInput(typeof weightInput === 'number' && weightInput > 0 ? kgToLb(weightInput) : '');
    } else {
      if (typeof heightFtInput === 'number' || typeof heightInInput === 'number') {
        const cm = ftInToCm(
          typeof heightFtInput === 'number' ? heightFtInput : 0,
          typeof heightInInput === 'number' ? heightInInput : 0,
        );
        setHeightCmInput(cm > 0 ? cm : '');
      } else {
        setHeightCmInput('');
      }
      setWeightInput(typeof weightInput === 'number' && weightInput > 0 ? lbToKg(weightInput) : '');
    }
    setUnitSystem(nextUnit);
  };

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      void trackEvent('calculator_used', { calculator_mode: mode });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [
    mode,
    unitSystem,
    sex,
    age,
    heightCmInput,
    heightFtInput,
    heightInInput,
    weightInput,
    activityLevel,
    goal,
    dietPreference,
  ]);

  const results = useMemo(() => {
    const rawHeight =
      unitSystem === 'metric'
        ? heightCmInput
        : typeof heightFtInput === 'number'
          ? ftInToCm(heightFtInput, typeof heightInInput === 'number' ? heightInInput : 0)
          : NaN;
    const rawWeight =
      typeof weightInput === 'number'
        ? unitSystem === 'metric'
          ? weightInput
          : lbToKg(weightInput)
        : NaN;

    const safeAge = typeof age === 'number' ? Math.min(100, Math.max(13, age)) : 28;
    const safeHeight =
      typeof rawHeight === 'number' && Number.isFinite(rawHeight)
        ? Math.min(250, Math.max(100, rawHeight))
        : 175;
    const safeWeight =
      typeof rawWeight === 'number' && Number.isFinite(rawWeight)
        ? Math.min(300, Math.max(30, rawWeight))
        : 74;

    const bmr = computeBmr({
      weightKg: safeWeight,
      heightCm: safeHeight,
      age: safeAge,
      sex,
    });
    const tdee = computeTdee(bmr, activityLevel);
    const calorieTarget = computeCalorieTarget(tdee, goal, sex);
    const macros = computeMacroTargets({
      calorieTarget,
      weightKg: safeWeight,
      goal,
      dietPreference,
    });
    const waterMl = computeWaterTargetMl(safeWeight, activityLevel);

    const sampleMealPlan = generateMealPlan({
      dailyCalorieTarget: calorieTarget,
      dietPreference,
      allergies: [],
      cuisinePreference: 'mixed',
    });

    return {
      bmr,
      tdee,
      calorieTarget,
      macros,
      waterMl,
      proteinRangeMin: Math.round(safeWeight * 1.4),
      proteinRangeMax: Math.round(safeWeight * 2.0),
      rdaProtein: Math.round(safeWeight * 0.83),
      sampleDay: sampleMealPlan.days[0],
    };
  }, [
    age,
    unitSystem,
    heightCmInput,
    heightFtInput,
    heightInInput,
    weightInput,
    sex,
    activityLevel,
    goal,
    dietPreference,
  ]);

  return (
    <div className="space-y-5">
      {/* Quick Calculator Switcher */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-surface-card p-1.5 shadow-soft">
        {CALCULATOR_TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'inline-flex h-9 items-center justify-center rounded-xl px-3.5 text-xs font-semibold transition sm:text-sm',
              mode === tab.mode
                ? 'bg-accent-600 text-white shadow-soft dark:bg-accent-500 dark:text-slate-950'
                : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <Card padding="lg" className="border-accent-500/25">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ink">
              {mode === 'tdee' && 'Calculate Your Daily Calories (TDEE)'}
              {mode === 'bmr' && 'Calculate Your Resting BMR'}
              {mode === 'macro' && 'Calculate Your Daily Macros'}
              {mode === 'protein' && 'Calculate Your Daily Protein Intake'}
            </h2>
            <p className="text-xs text-ink-muted">
              Runs locally in your browser using Mifflin-St Jeor (1990) &amp; ISSN benchmarks.
            </p>
          </div>
          <UnitToggle value={unitSystem} onChange={handleUnitToggle} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Inputs */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Sex"
                value={sex}
                onChange={(e) => setSex(e.target.value as BiologicalSex)}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Select>
              <NumberInput label="Age" placeholder="28" value={age} onValueChange={setAge} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {unitSystem === 'metric' ? (
                <NumberInput
                  label="Height (cm)"
                  allowDecimal
                  placeholder="175"
                  value={heightCmInput}
                  onValueChange={setHeightCmInput}
                />
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <NumberInput
                    label="Height (ft)"
                    placeholder="5"
                    value={heightFtInput}
                    onValueChange={setHeightFtInput}
                  />
                  <NumberInput
                    label="Height (in)"
                    placeholder="9"
                    value={heightInInput}
                    onValueChange={setHeightInInput}
                  />
                </div>
              )}

              <NumberInput
                label={`Weight (${unitSystem === 'metric' ? 'kg' : 'lb'})`}
                allowDecimal
                placeholder={unitSystem === 'metric' ? '74' : '163'}
                value={weightInput}
                onValueChange={setWeightInput}
              />
            </div>

            {mode !== 'bmr' && (
              <Select
                label="Activity level"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
              >
                <option value="sedentary">Sedentary (1.2× — desk job, little exercise)</option>
                <option value="light">Light (1.375× — 1–3 workouts/week)</option>
                <option value="moderate">Moderate (1.55× — 3–5 workouts/week)</option>
                <option value="active">Active (1.725× — 6–7 workouts/week)</option>
                <option value="very_active">Very Active (1.9× — athlete / physical job)</option>
              </Select>
            )}

            {(mode === 'macro' || mode === 'tdee' || mode === 'protein') && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Select
                  label="Goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as FitnessGoal)}
                >
                  <option value="build_muscle">Build Muscle (+250 kcal)</option>
                  <option value="lose_weight">Lose Fat (-450 kcal)</option>
                  <option value="maintain">Maintain Weight</option>
                  <option value="general_fitness">General Fitness</option>
                </Select>
                <Select
                  label="Diet style"
                  value={dietPreference}
                  onChange={(e) => setDietPreference(e.target.value as DietPreference)}
                >
                  <option value="omnivore">Balanced / Omnivore</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="eggetarian">Eggetarian</option>
                  <option value="halal">Halal</option>
                  <option value="keto">Keto (&le;40g carbs)</option>
                </Select>
              </div>
            )}
          </div>

          {/* Live Output */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface-muted/50 p-5">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-surface-card p-3.5 shadow-soft">
                  <p className="text-xs text-ink-muted">Resting BMR</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-ink">
                    {results.bmr} kcal
                  </p>
                </div>
                <div className="rounded-xl bg-surface-card p-3.5 shadow-soft">
                  <p className="text-xs text-ink-muted">Maintenance TDEE</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-accent-600 dark:text-accent-400">
                    {results.tdee} kcal
                  </p>
                </div>
              </div>

              {mode !== 'bmr' && (
                <div className="rounded-xl bg-surface-card p-4 shadow-soft">
                  <p className="text-xs text-ink-muted">
                    Recommended Daily Target ({goal.replace('_', ' ')})
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-ink">
                    {results.calorieTarget} kcal/day
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border pt-3 text-center sm:grid-cols-4">
                    <div>
                      <p className="text-[11px] text-ink-muted">Protein</p>
                      <p className="font-mono text-sm font-bold text-ink">
                        {results.macros.proteinG}g
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-ink-muted">Carbs</p>
                      <p className="font-mono text-sm font-bold text-ink">
                        {results.macros.carbsG}g
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-ink-muted">Fat</p>
                      <p className="font-mono text-sm font-bold text-ink">{results.macros.fatG}g</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-ink-muted">Fiber</p>
                      <p className="font-mono text-sm font-bold text-ink">
                        {results.macros.fiberG}g
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {mode === 'protein' && (
                <div className="rounded-xl bg-surface-card p-4 text-xs text-ink-muted shadow-soft">
                  <p>
                    <strong className="text-ink">ISSN Active Range (1.4–2.0 g/kg):</strong>{' '}
                    <span className="font-mono font-bold text-accent-600 dark:text-accent-400">
                      {results.proteinRangeMin}–{results.proteinRangeMax} g/day
                    </span>
                  </p>
                  <p className="mt-1">
                    <strong className="text-ink">Sedentary Minimum RDA (0.83 g/kg):</strong>{' '}
                    <span className="font-mono">{results.rdaProtein} g/day</span>
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs">
              <span className="text-ink-muted">
                Suggested hydration: <strong>{(results.waterMl / 1000).toFixed(1)} L/day</strong>
              </span>
              <Link
                href="/pricing"
                className="font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                Unlock Pro · {BRAND_CONFIG.pricing.pro.label}/mo
                <LocalCurrencyPrice /> →
              </Link>
            </div>
          </div>
        </div>

        {/* Personalized Calculator-to-Pro Plan Bridge */}
        {results.sampleDay && (
          <div className="mt-6 rounded-2xl border-2 border-accent-500/30 bg-gradient-to-r from-accent-500/10 via-surface to-teal-500/10 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="pro">
                    <Sparkles className="h-3 w-3" />
                    Built for your {results.calorieTarget} kcal target
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                    <Lock className="h-3 w-3 text-accent-500" />
                    Sample Day 1 of 7
                  </span>
                </div>
                <h3 className="mt-2 text-base font-extrabold text-ink">
                  What a {results.calorieTarget} kcal ({dietPreference}) day looks like in Pro
                </h3>
              </div>

              <Link
                href="/pricing"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-accent-600 px-4 text-xs font-bold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 sm:text-sm"
              >
                <Crown className="h-4 w-4" />
                <span>
                  Get Full 7-Day Plan · {BRAND_CONFIG.pricing.pro.label}/mo
                  <LocalCurrencyPrice className="text-[11px]" />
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {(['breakfast', 'lunch', 'dinner'] as const).map((slot) => {
                const m = results.sampleDay!.meals[slot];
                return (
                  <div
                    key={slot}
                    className="rounded-xl border border-border bg-surface-card px-3.5 py-2.5 text-xs"
                  >
                    <p className="font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
                      {slot}
                    </p>
                    <p className="mt-1 truncate font-semibold text-ink">{m.title}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                      {m.calories} kcal · {m.proteinG}g protein
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
