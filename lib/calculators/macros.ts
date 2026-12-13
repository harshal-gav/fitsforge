import type { ActivityLevel, DietPreference, FitnessGoal, MacroTargets } from '@/types';

export interface MacroParams {
  calorieTarget: number;
  weightKg: number;
  goal: FitnessGoal;
  dietPreference: DietPreference;
}

export function computeMacroTargets({
  calorieTarget,
  weightKg,
  goal,
  dietPreference,
}: MacroParams): MacroTargets {
  const fiberG = Math.max(25, Math.round((calorieTarget / 1000) * 14));

  if (dietPreference === 'keto') {
    const carbsG = Math.min(40, Math.max(20, Math.round((calorieTarget * 0.06) / 4)));
    const proteinG = Math.round(weightKg * 1.8);
    const remainingKcal = Math.max(200, calorieTarget - carbsG * 4 - proteinG * 4);
    const fatG = Math.round(remainingKcal / 9);
    return { proteinG, carbsG, fatG, fiberG };
  }

  const proteinPerKg = goal === 'lose_weight' ? 2.1 : goal === 'build_muscle' ? 2.0 : 1.7;

  // Cap protein calories at 38% of total intake for balanced meals
  const rawProteinG = Math.round(weightKg * proteinPerKg);
  const maxProteinG = Math.round((calorieTarget * 0.38) / 4);
  const proteinG = Math.max(60, Math.min(rawProteinG, maxProteinG));

  const fatShare = goal === 'build_muscle' ? 0.25 : 0.28;
  const fatG = Math.max(40, Math.round((calorieTarget * fatShare) / 9));

  const remainingKcal = Math.max(160, calorieTarget - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingKcal / 4);

  return {
    proteinG,
    carbsG,
    fatG,
    fiberG,
  };
}

export function computeWaterTargetMl(weightKg: number, activityLevel: ActivityLevel): number {
  const activityBonus: Record<ActivityLevel, number> = {
    sedentary: 0,
    light: 250,
    moderate: 500,
    active: 750,
    very_active: 1000,
  };
  const raw = weightKg * 35 + activityBonus[activityLevel];
  // Round to nearest 250 ml
  return Math.max(2000, Math.round(raw / 250) * 250);
}
