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
    title: 'Personalized Muscle & Fat-Loss Blueprint ($9.99/mo Pro)',
    summary:
      'Get custom calorie, protein, macro, and hydration targets paired with a tailored workout split and 7-day meal schedule built around your body and diet.',
    freeLimit: 'Public BMR/TDEE calculators only',
    proBenefit: 'Full personalized blueprint ready on any device',
  },
  workout_tracker: {
    title: 'Personalized Workout Splits & Live Logger ($9.99/mo Pro)',
    summary:
      'Follow custom Full Body, Upper/Lower, or Push/Pull/Legs routines, log sets & weights with built-in rest timers, swap movements, and adapt weekly loads.',
    freeLimit: 'Read-only 162+ exercise form guides',
    proBenefit: 'Tailored training splits, active set logger, swaps & progressive overload',
  },
  exercise_swaps: {
    title: 'Smart Exercise Swaps ($9.99/mo Pro)',
    summary: 'Swap any exercise one-tap for equipment-matched alternatives inside your split.',
    freeLimit: 'Read-only exercise library',
    proBenefit: 'Unlimited equipment-aware exercise swaps',
  },
  adaptive_workout_regeneration: {
    title: 'Adaptive Weekly Workout Progression ($9.99/mo Pro)',
    summary: 'Automatically recalibrate splits, volume, and load targets from your logged lifts.',
    freeLimit: 'Read-only exercise library',
    proBenefit: 'Weekly progressive overload adaptation',
  },
  nutrition_diary: {
    title: 'Complete Food, Macro & Hydration Diary ($9.99/mo Pro)',
    summary:
      'Track Indian, UK, European, and US dishes across breakfast/lunch/dinner/snacks with real-time protein, carbs, fat, fiber, micronutrients & water rings.',
    freeLimit: 'Read-only 327+ food nutrition lookup',
    proBenefit: 'Full multi-day food diary, custom meals, water tracker & micronutrients',
  },
  full_macros_and_micronutrients: {
    title: 'Full Macros, Micronutrients & Diary History ($9.99/mo Pro)',
    summary:
      'Unlock protein, carbs, fat, fiber, iron, calcium, potassium, vitamin C, custom foods, and full calendar history.',
    freeLimit: 'Read-only 327+ food nutrition lookup',
    proBenefit: 'Full macro/micro tracking, custom foods & unlimited diary history',
  },
  full_week_meal_plan: {
    title: '7-Day Allergy-Safe Meal Plans & Grocery List ($9.99/mo Pro)',
    summary:
      'Unlock personalized 7-day vegan, vegetarian, eggetarian, halal, keto, or omnivore menus with instant meal swaps, one-tap logging & grocery checklists.',
    freeLimit: 'Public calculators & food lookup only',
    proBenefit: 'Full 7-day personalized meal plans + automated grocery checklist',
  },
  unlimited_meal_plan_regen: {
    title: 'Unlimited Meal Swaps & Regeneration ($9.99/mo Pro)',
    summary: 'Swap individual dishes or regenerate your entire weekly meal schedule anytime.',
    freeLimit: 'Not included in Free tier',
    proBenefit: 'Unlimited meal swaps and weekly menu regeneration',
  },
  advanced_body_progress: {
    title: 'Weight Trend Forecasts, Measurements & Photos ($9.99/mo Pro)',
    summary:
      'See real progress past daily water fluctuations with 7-day moving averages, goal-date projections, body measurements, and private check-in photos.',
    freeLimit: 'Public BMR/TDEE calculators only',
    proBenefit: 'Smoothed weight trends, goal forecasts, measurements & progress photos',
  },
  weekly_reports: {
    title: 'Weekly Transformation Scorecards ($9.99/mo Pro)',
    summary:
      'Get auto-generated weekly summaries of workouts lifted, calorie & protein adherence, weight deltas, streaks, and actionable next-week targets.',
    freeLimit: 'Pro subscribers only',
    proBenefit: 'Full weekly scorecards, nutrition insights, PDF print & shareable PNG',
  },
  cloud_backup: {
    title: 'Custom Goal Controls & Portable Backups ($9.99/mo Pro)',
    summary:
      'Adjust saved calorie targets, diet style, and regional units anytime, or export/import a complete portable backup of your training and nutrition history.',
    freeLimit: 'Account login, theme & billing management',
    proBenefit: 'Live goal customization & full JSON data portability',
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
