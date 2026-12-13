'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Flame, Sparkles } from 'lucide-react';
import { computeBmr, computeCalorieTarget, computeTdee } from '@/lib/calculators/bmr';
import { computeMacroTargets, computeWaterTargetMl } from '@/lib/calculators/macros';
import { cmToFtIn, ftInToCm, kgToLb, lbToKg } from '@/lib/calculators/units';
import { generateMealPlan } from '@/lib/generators/mealPlanner';
import { generateWorkoutPlan } from '@/lib/generators/workoutGenerator';
import { onboardingInputSchema } from '@/lib/validation/schemas';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { toDateKey } from '@/lib/utils/date';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useAppStore } from '@/store/useAppStore';
import type {
  ActivityLevel,
  BiologicalSex,
  CuisinePreference,
  DietPreference,
  EquipmentOption,
  ExperienceLevel,
  FitnessGoal,
  UnitSystem,
  UserProfile,
} from '@/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { UnitToggle } from '@/components/ui/UnitToggle';
import { cn } from '@/lib/utils/cn';

const EQUIPMENT_LIST: Array<{ value: EquipmentOption; label: string }> = [
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'barbell', label: 'Barbell & Rack' },
  { value: 'kettlebell', label: 'Kettlebells' },
  { value: 'resistance_bands', label: 'Resistance Bands' },
  { value: 'pullup_bar', label: 'Pull-Up Bar' },
  { value: 'cable_machine', label: 'Cable Machine' },
  { value: 'gym_machines', label: 'Gym Machines' },
];

const ALLERGY_OPTIONS = [
  'dairy',
  'eggs',
  'peanuts',
  'nuts',
  'gluten',
  'soy',
  'fish',
  'shellfish',
  'sesame',
];

export function OnboardingWizard() {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const existingProfile = useAppStore((s) => s.bundle.profile);
  const saveProfile = useAppStore((s) => s.saveProfile);
  const setWorkoutPlan = useAppStore((s) => s.setWorkoutPlan);
  const setMealPlan = useAppStore((s) => s.setMealPlan);
  const addProgressEntry = useAppStore((s) => s.addProgressEntry);

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(
    existingProfile?.displayName ?? user?.displayName ?? '',
  );
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(existingProfile?.unitSystem ?? 'metric');
  const [goal, setGoal] = useState<FitnessGoal>(existingProfile?.goal ?? 'build_muscle');
  const [sex, setSex] = useState<BiologicalSex>(existingProfile?.sex ?? 'male');
  const [age, setAge] = useState(existingProfile?.age ?? 28);
  const [heightCm, setHeightCm] = useState(existingProfile?.heightCm ?? 175);
  const [weightKg, setWeightKg] = useState(existingProfile?.weightKg ?? 74);
  const [targetWeightKg, setTargetWeightKg] = useState(existingProfile?.targetWeightKg ?? 76);

  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    existingProfile?.activityLevel ?? 'moderate',
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    existingProfile?.experienceLevel ?? 'intermediate',
  );
  const [daysPerWeek, setDaysPerWeek] = useState(existingProfile?.daysPerWeek ?? 4);
  const [equipment, setEquipment] = useState<EquipmentOption[]>(
    existingProfile?.equipment ?? ['bodyweight', 'dumbbells', 'barbell'],
  );

  const [dietPreference, setDietPreference] = useState<DietPreference>(
    existingProfile?.dietPreference ?? 'omnivore',
  );
  const [cuisinePreference, setCuisinePreference] = useState<CuisinePreference>(
    existingProfile?.cuisinePreference ?? 'mixed',
  );
  const [allergies, setAllergies] = useState<string[]>(existingProfile?.allergies ?? []);

  const imperialHeight = useMemo(() => cmToFtIn(heightCm), [heightCm]);

  const previewMetrics = useMemo(() => {
    const bmr = computeBmr({ weightKg, heightCm, age, sex });
    const tdee = computeTdee(bmr, activityLevel);
    const dailyCalorieTarget = computeCalorieTarget(tdee, goal, sex, weightKg, targetWeightKg);
    const macroTargets = computeMacroTargets({
      calorieTarget: dailyCalorieTarget,
      weightKg,
      goal,
      dietPreference,
    });
    const waterTargetMl = computeWaterTargetMl(weightKg, activityLevel);
    return { bmr, tdee, dailyCalorieTarget, macroTargets, waterTargetMl };
  }, [weightKg, heightCm, age, sex, activityLevel, goal, targetWeightKg, dietPreference]);

  const toggleEquipment = (item: EquipmentOption) => {
    setEquipment((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const toggleAllergy = (item: string) => {
    setAllergies((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const handleNext = () => {
    setFormError(null);
    if (step === 1 && displayName.trim().length === 0) {
      setFormError('Please enter your name to personalize your dashboard.');
      return;
    }
    if (step === 2 && equipment.length === 0) {
      setFormError('Select at least one equipment option.');
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleFinish = async () => {
    setFormError(null);
    const parsed = onboardingInputSchema.safeParse({
      displayName: displayName.trim() || 'Athlete',
      goal,
      sex,
      age: Number(age),
      heightCm: Number(heightCm),
      weightKg: Number(weightKg),
      targetWeightKg: Number(targetWeightKg),
      activityLevel,
      experienceLevel,
      daysPerWeek: Number(daysPerWeek),
      equipment,
      dietPreference,
      allergies,
      unitSystem,
      cuisinePreference,
    });

    if (!parsed.success) {
      const firstIssue = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      setFormError(firstIssue ?? 'Please check your onboarding inputs.');
      return;
    }

    if (!user) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const profile: UserProfile = {
        uid: user.uid,
        email: user.email ?? '',
        ...parsed.data,
        bmr: previewMetrics.bmr,
        tdee: previewMetrics.tdee,
        dailyCalorieTarget: previewMetrics.dailyCalorieTarget,
        macroTargets: previewMetrics.macroTargets,
        waterTargetMl: previewMetrics.waterTargetMl,
        onboarded: true,
        createdAt: existingProfile?.createdAt ?? now,
        updatedAt: now,
      };

      await saveProfile(profile);
      const workoutPlan = generateWorkoutPlan(profile);
      await setWorkoutPlan(workoutPlan);
      const mealPlan = generateMealPlan(profile);
      await setMealPlan(mealPlan);
      await addProgressEntry({
        id: `init-${toDateKey()}`,
        date: toDateKey(),
        weightKg: profile.weightKg,
        notes: 'Initial onboarding baseline',
        createdAt: now,
      });

      toast({
        title: 'Your plan is ready!',
        description: `Daily target: ${profile.dailyCalorieTarget} kcal · ${workoutPlan.days.length}-day split`,
        variant: 'success',
      });
      router.replace('/dashboard');
    } catch {
      setFormError('Failed to save profile locally. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-ink">{BRAND_CONFIG.name} Setup</p>
              <p className="text-xs text-ink-muted">Step {step} of 3</p>
            </div>
          </div>
          <UnitToggle value={unitSystem} onChange={setUnitSystem} />
        </div>

        <div className="mb-6 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={cn(
                'h-2 rounded-pill transition-colors',
                idx <= step ? 'bg-accent-500' : 'bg-surface-muted',
              )}
            />
          ))}
        </div>

        <Card padding="lg">
          {formError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              {formError}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-ink">Goals & Body Metrics</h1>
                <p className="mt-1 text-sm text-ink-muted">
                  We calculate your BMR, TDEE, and calorie targets directly in your browser.
                </p>
              </div>

              <Input
                label="Your name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="How should we greet you?"
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-ink">Primary goal</label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    { id: 'build_muscle', label: 'Build Muscle', desc: 'Lean +250 kcal surplus' },
                    { id: 'lose_weight', label: 'Lose Weight', desc: 'Steady -450 kcal cut' },
                    { id: 'maintain', label: 'Maintain', desc: 'Recomp at TDEE' },
                    { id: 'general_fitness', label: 'General Fitness', desc: 'Strength + energy' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGoal(item.id as FitnessGoal)}
                      className={cn(
                        'rounded-xl border p-3 text-left transition',
                        goal === item.id
                          ? 'border-accent-500 bg-accent-500/10'
                          : 'border-border hover:bg-surface-muted/60',
                      )}
                    >
                      <p className="text-sm font-semibold text-ink">{item.label}</p>
                      <p className="text-xs text-ink-muted">{item.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Sex (for BMR equation)"
                  value={sex}
                  onChange={(e) => setSex(e.target.value as BiologicalSex)}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other / Prefer not to say</option>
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

              <div className="grid gap-4 sm:grid-cols-2">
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
                  label={`Current weight (${unitSystem === 'metric' ? 'kg' : 'lb'})`}
                  type="number"
                  step="0.5"
                  value={unitSystem === 'metric' ? weightKg : kgToLb(weightKg)}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setWeightKg(unitSystem === 'metric' ? val : lbToKg(val));
                  }}
                />
              </div>

              <Input
                label={`Target weight (${unitSystem === 'metric' ? 'kg' : 'lb'})`}
                type="number"
                step="0.5"
                value={unitSystem === 'metric' ? targetWeightKg : kgToLb(targetWeightKg)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTargetWeightKg(unitSystem === 'metric' ? val : lbToKg(val));
                }}
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-ink">Training & Activity</h1>
                <p className="mt-1 text-sm text-ink-muted">
                  Used to generate your personalized weekly workout split and TDEE multiplier.
                </p>
              </div>

              <Select
                label="Daily activity level (outside workouts)"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
              >
                <option value="sedentary">Sedentary (desk job, &lt;4k steps/day)</option>
                <option value="light">Lightly active (1–2 workouts/wk, 5–7k steps)</option>
                <option value="moderate">Moderately active (3–5 workouts/wk, 7–9k steps)</option>
                <option value="active">Very active (daily training or physical job)</option>
                <option value="very_active">Athlete (2x/day or high-volume endurance)</option>
              </Select>

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Training experience"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                >
                  <option value="beginner">Beginner (0–1 yr consistent)</option>
                  <option value="intermediate">Intermediate (1–3 yrs)</option>
                  <option value="advanced">Advanced (3+ yrs)</option>
                </Select>

                <Select
                  label="Workout days per week"
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                >
                  {[2, 3, 4, 5, 6].map((d) => (
                    <option key={d} value={d}>
                      {d} days / week
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-ink">
                  Available equipment
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {EQUIPMENT_LIST.map((item) => {
                    const selected = equipment.includes(item.value);
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => toggleEquipment(item.value)}
                        className={cn(
                          'flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition',
                          selected
                            ? 'border-accent-500 bg-accent-500/15 text-accent-700 dark:text-accent-300'
                            : 'border-border text-ink-muted hover:bg-surface-muted',
                        )}
                      >
                        <span>{item.label}</span>
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-ink">Diet, Allergies & Daily Targets</h1>
                <p className="mt-1 text-sm text-ink-muted">
                  Includes Indian, UK, European, and US foods matched to your preferences.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Diet preference"
                  value={dietPreference}
                  onChange={(e) => setDietPreference(e.target.value as DietPreference)}
                >
                  <option value="omnivore">Omnivore</option>
                  <option value="eggetarian">Eggetarian</option>
                  <option value="vegetarian">Vegetarian (Lacto-veg)</option>
                  <option value="vegan">Vegan</option>
                  <option value="pescatarian">Pescatarian</option>
                  <option value="halal">Halal</option>
                  <option value="keto">Low-Carb / Keto</option>
                </Select>

                <Select
                  label="Preferred cuisine style"
                  value={cuisinePreference}
                  onChange={(e) => setCuisinePreference(e.target.value as CuisinePreference)}
                >
                  <option value="mixed">Global Mix (Indian, UK, EU, US)</option>
                  <option value="indian">Indian Focus</option>
                  <option value="european">European & Mediterranean</option>
                  <option value="western">US & UK Favorites</option>
                </Select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-ink">
                  Allergies / Avoidances
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALLERGY_OPTIONS.map((alg) => {
                    const active = allergies.includes(alg);
                    return (
                      <button
                        key={alg}
                        type="button"
                        onClick={() => toggleAllergy(alg)}
                        className={cn(
                          'rounded-pill border px-3 py-1 text-xs font-semibold capitalize transition',
                          active
                            ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'border-border text-ink-muted hover:bg-surface-muted',
                        )}
                      >
                        {alg}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Computed Targets Preview */}
              <div className="rounded-2xl border border-accent-500/30 bg-accent-500/5 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
                  Calculated Daily Blueprint (Mifflin-St Jeor)
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-ink-muted">BMR / TDEE</p>
                    <p className="font-mono text-sm font-bold text-ink">
                      {previewMetrics.bmr} / {previewMetrics.tdee}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">Calorie Target</p>
                    <p className="font-mono text-lg font-extrabold text-accent-600 dark:text-accent-400">
                      {previewMetrics.dailyCalorieTarget} kcal
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">P / C / F</p>
                    <p className="font-mono text-sm font-bold text-ink">
                      {previewMetrics.macroTargets.proteinG}g / {previewMetrics.macroTargets.carbsG}
                      g / {previewMetrics.macroTargets.fatG}g
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">Hydration</p>
                    <p className="font-mono text-sm font-bold text-ink">
                      {(previewMetrics.waterTargetMl / 1000).toFixed(1)} L/day
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
            {step > 1 ? (
              <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <Button onClick={handleNext}>
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleFinish} loading={saving}>
                <Sparkles className="h-4 w-4" />
                Build My Plan
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
