import type { PlanTier } from '@/types';

export type GatedFeature =
  | 'cloud_onboarding'
  | 'workout_tracker'
  | 'exercise_swaps'
  | 'adaptive_workout_regeneration'
  | 'nutrition_diary'
  | 'full_macros_and_micronutrients'
  | 'full_week_meal_plan'
  | 'unlimited_meal_plan_regen'
  | 'advanced_body_progress'
  | 'weekly_reports'
  | 'cloud_backup';

export const FEATURE_DESCRIPTIONS: Record<
  GatedFeature,
  { title: string; summary: string; freeLimit: string; proBenefit: string }
> = {
  cloud_onboarding: {
    title: 'Personalized Blueprint & Cloud Sync ($9.99/mo Pro)',
    summary:
      'Save your goals, calorie targets, workout split, and meal plan privately in Cloud Firestore across every device.',
    freeLimit: 'Account login & public calculators only',
    proBenefit: 'Full personalized blueprint saved and synced across every device',
  },
  workout_tracker: {
    title: 'Cloud Workout Splits & Session Logger ($9.99/mo Pro)',
    summary:
      'Generate tailored weekly splits, log sets/reps/weights with rest timers, swap exercises, and adapt loads in Cloud Firestore.',
    freeLimit: 'Read-only 162+ exercise form guides',
    proBenefit: 'Saved weekly splits, active logger, swaps & adaptive weekly progression',
  },
  exercise_swaps: {
    title: 'Smart Exercise Swaps ($9.99/mo Pro)',
    summary: 'Swap any exercise one-tap for equipment-matched alternatives inside your split.',
    freeLimit: 'Read-only exercise library',
    proBenefit: 'Unlimited equipment-aware exercise swaps saved to your account',
  },
  adaptive_workout_regeneration: {
    title: 'Adaptive Weekly Workout Progression',
    summary: 'Automatically recalibrate splits, volume, and load targets from your logged lifts.',
    freeLimit: 'Read-only exercise library',
    proBenefit: 'Weekly progressive overload adaptation saved in Cloud Firestore',
  },
  nutrition_diary: {
    title: 'Cloud Food & Water Diary ($9.99/mo Pro)',
    summary:
      'Log meals across breakfast/lunch/dinner/snacks, custom foods, water, full macros, and micronutrients saved across devices.',
    freeLimit: 'Read-only 327+ food nutrition database',
    proBenefit: 'Full multi-day diary, water tracker, custom foods, macros & micros in DB',
  },
  full_macros_and_micronutrients: {
    title: 'Full Macros, Micronutrients & Diary History',
    summary:
      'Unlock protein, carbs, fat, fiber, iron, calcium, potassium, vitamin C, custom foods, and full calendar history.',
    freeLimit: 'Read-only 327+ food nutrition lookup',
    proBenefit: 'Full macro/micro bars, custom food builder & unlimited diary dates in DB',
  },
  full_week_meal_plan: {
    title: 'Full 7-Day Personalized Meal Plan & Grocery List ($9.99/mo Pro)',
    summary:
      'Unlock personalized 7-day allergy-safe menus, meal swaps, grocery checklist, and one-tap diary logging saved in Firestore.',
    freeLimit: 'Public calculators & food lookup only',
    proBenefit: 'Full 7-day allergy-safe meal schedule + automated grocery checklist in DB',
  },
  unlimited_meal_plan_regen: {
    title: 'Unlimited Meal Swaps & Regeneration',
    summary: 'Swap individual dishes or regenerate your entire weekly meal schedule anytime.',
    freeLimit: 'Not included in Free tier',
    proBenefit: 'Unlimited meal swaps and full weekly regeneration synced across devices',
  },
  advanced_body_progress: {
    title: 'Weight, Measurements & Cloud Progress Tracker ($9.99/mo Pro)',
    summary:
      'Save weight check-ins, 7-day smoothed trend charts, goal-date forecasts, body measurements, and private cloud progress photos.',
    freeLimit: 'Public BMR/TDEE calculators only',
    proBenefit: 'Cloud weight logs, moving-average forecast, measurements & check-in photos',
  },
  weekly_reports: {
    title: 'Weekly Performance Reports & Exports ($9.99/mo Pro)',
    summary:
      'Auto-generated adherence scorecards, volume deltas, nutrition targets, and printable PDF/PNG exports.',
    freeLimit: 'Pro subscribers only',
    proBenefit: 'Full weekly scorecards, nutrition insights, print & share image export',
  },
  cloud_backup: {
    title: 'Cloud Profile Settings & JSON Backup ($9.99/mo Pro)',
    summary:
      'Edit persisted calorie targets, sync metric/imperial units in Firestore, and export/import full JSON backups.',
    freeLimit: 'Account auth, theme & billing management only',
    proBenefit: 'Saved profile preferences, cross-device DB sync & full JSON portability',
  },
};

export function canUse(plan: PlanTier, feature: GatedFeature): boolean {
  if (plan === 'pro') {
    return true;
  }
  const proOnly: Record<GatedFeature, boolean> = {
    cloud_onboarding: false,
    workout_tracker: false,
    exercise_swaps: false,
    adaptive_workout_regeneration: false,
    nutrition_diary: false,
    full_macros_and_micronutrients: false,
    full_week_meal_plan: false,
    unlimited_meal_plan_regen: false,
    advanced_body_progress: false,
    weekly_reports: false,
    cloud_backup: false,
  };
  return proOnly[feature];
}
