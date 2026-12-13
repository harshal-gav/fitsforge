import type { ActivityLevel, BiologicalSex, FitnessGoal } from '@/types';

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export interface BmrParams {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: BiologicalSex;
}

/**
 * Mifflin-St Jeor Resting Energy Expenditure (BMR) formula.
 */
export function computeBmr({ weightKg, heightCm, age, sex }: BmrParams): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (sex === 'male') {
    return Math.round(base + 5);
  }
  if (sex === 'female') {
    return Math.round(base - 161);
  }
  return Math.round(base - 78);
}

export function computeTdee(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export function computeCalorieTarget(
  tdee: number,
  goal: FitnessGoal,
  sex: BiologicalSex,
  weightKg?: number,
  targetWeightKg?: number,
): number {
  const minFloor = sex === 'female' ? 1200 : sex === 'male' ? 1500 : 1350;
  let target = tdee;

  switch (goal) {
    case 'build_muscle':
      target = tdee + 250;
      break;
    case 'lose_weight':
      target = tdee - 450;
      break;
    case 'maintain':
      target = tdee;
      break;
    case 'general_fitness':
      if (weightKg !== undefined && targetWeightKg !== undefined) {
        if (targetWeightKg < weightKg - 1.5) {
          target = tdee - 250;
        } else if (targetWeightKg > weightKg + 1.5) {
          target = tdee + 150;
        }
      }
      break;
  }

  return Math.max(minFloor, Math.round(target));
}
