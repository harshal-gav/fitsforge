'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics/ga';
import { computeBmr, computeCalorieTarget, computeTdee } from '@/lib/calculators/bmr';
import { computeMacroTargets, computeWaterTargetMl } from '@/lib/calculators/macros';
import { cmToFtIn, ftInToCm, kgToLb, lbToKg } from '@/lib/calculators/units';
import type {
  ActivityLevel,
  BiologicalSex,
  DietPreference,
  FitnessGoal,
  UnitSystem,
} from '@/types';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { UnitToggle } from '@/components/ui/UnitToggle';

export type CalculatorKind = 'tdee' | 'bmr' | 'macro' | 'protein';

export function FitnessCalculatorClient({ mode }: { mode: CalculatorKind }) {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [sex, setSex] = useState<BiologicalSex>('male');
  const [age, setAge] = useState(28);
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(74);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [goal, setGoal] = useState<FitnessGoal>('build_muscle');
  const [dietPreference, setDietPreference] = useState<DietPreference>('omnivore');
  const isInitialRender = useRef(true);

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      void trackEvent('calculator_used', { calculator_mode: mode });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [mode, unitSystem, sex, age, heightCm, weightKg, activityLevel, goal, dietPreference]);

  const imperialHeight = useMemo(() => cmToFtIn(heightCm), [heightCm]);

  const results = useMemo(() => {
    const safeAge = Math.min(100, Math.max(13, Number(age) || 28));
    const safeHeight = Math.min(250, Math.max(100, Number(heightCm) || 175));
    const safeWeight = Math.min(300, Math.max(30, Number(weightKg) || 74));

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

    return {
      bmr,
      tdee,
      calorieTarget,
      macros,
      waterMl,
      proteinRangeMin: Math.round(safeWeight * 1.4),
      proteinRangeMax: Math.round(safeWeight * 2.0),
      rdaProtein: Math.round(safeWeight * 0.83),
    };
  }, [age, heightCm, weightKg, sex, activityLevel, goal, dietPreference]);

  return (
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
        <UnitToggle value={unitSystem} onChange={setUnitSystem} />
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
            <Input
              label="Age"
              type="number"
              min={13}
              max={100}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {unitSystem === 'metric' ? (
              <Input
                label="Height (cm)"
                type="number"
                min={100}
                max={250}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
              />
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Height (ft)"
                  type="number"
                  min={3}
                  max={8}
                  value={imperialHeight.feet}
                  onChange={(e) =>
                    setHeightCm(ftInToCm(Number(e.target.value), imperialHeight.inches))
                  }
                />
                <Input
                  label="Height (in)"
                  type="number"
                  min={0}
                  max={11}
                  value={imperialHeight.inches}
                  onChange={(e) =>
                    setHeightCm(ftInToCm(imperialHeight.feet, Number(e.target.value)))
                  }
                />
              </div>
            )}

            <Input
              label={`Weight (${unitSystem === 'metric' ? 'kg' : 'lb'})`}
              type="number"
              step="0.5"
              value={unitSystem === 'metric' ? weightKg : kgToLb(weightKg)}
              onChange={(e) => {
                const v = Number(e.target.value);
                setWeightKg(unitSystem === 'metric' ? v : lbToKg(v));
              }}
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
              {mode === 'macro' && (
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
              )}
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
                    <p className="font-mono text-sm font-bold text-ink">{results.macros.carbsG}g</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-ink-muted">Fat</p>
                    <p className="font-mono text-sm font-bold text-ink">{results.macros.fatG}g</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-ink-muted">Fiber</p>
                    <p className="font-mono text-sm font-bold text-ink">{results.macros.fiberG}g</p>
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
              href="/signup"
              className="font-semibold text-accent-600 hover:underline dark:text-accent-400"
            >
              Build Full Meal &amp; Workout Plan Free →
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
