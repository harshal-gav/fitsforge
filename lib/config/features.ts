import type { PlanTier } from '@/types';

export type GatedFeature =
  | 'adaptive_workout_regeneration'
  | 'full_macros_and_micronutrients'
  | 'full_week_meal_plan'
  | 'unlimited_meal_plan_regen'
  | 'weekly_reports'
  | 'ai_assistant';

export const FEATURE_DESCRIPTIONS: Record<
  GatedFeature,
  { title: string; summary: string; freeLimit: string; proBenefit: string }
> = {
  adaptive_workout_regeneration: {
    title: 'Adaptive Weekly Workout Regeneration',
    summary: 'Automatically recalibrate splits, volume, and progression from your logged lifts.',
    freeLimit: 'Initial personalized workout split + exercise swaps',
    proBenefit: 'Weekly adaptive plan regeneration based on logged performance',
  },
  full_macros_and_micronutrients: {
    title: 'Full Macro & Micronutrient Insights',
    summary: 'Track protein, carbs, fat, fiber, iron, calcium, potassium, and vitamin C targets.',
    freeLimit: 'Daily calorie progress and water tracking',
    proBenefit: 'Complete protein/carb/fat breakdowns & micronutrient highlights',
  },
  full_week_meal_plan: {
    title: 'Full 7-Day Personalized Meal Plan',
    summary: 'Complete weekly meal schedule with automated regional grocery list.',
    freeLimit: '1 sample day preview',
    proBenefit: 'Full 7-day plan matched to calories, diet & allergies',
  },
  unlimited_meal_plan_regen: {
    title: 'Unlimited Meal Swaps & Regeneration',
    summary: 'Refresh meals or regenerate your entire week whenever preferences change.',
    freeLimit: 'Sample day view only',
    proBenefit: 'Unlimited meal regeneration and instant swaps',
  },
  weekly_reports: {
    title: 'Weekly Performance Reports',
    summary: 'Auto-generated adherence scorecards, volume deltas, and printable PDF exports.',
    freeLimit: 'Blurred report preview',
    proBenefit: 'Full weekly analytics, next-week coaching tips, print & share export',
  },
  ai_assistant: {
    title: 'AI Fitness & Nutrition Coach',
    summary: 'Context-aware coaching powered by your profile, logs, and training history.',
    freeLimit: 'Locked on Free tier',
    proBenefit: 'Unlimited streaming Q&A personalized to your recent logs',
  },
};

export function canUse(plan: PlanTier, feature: GatedFeature): boolean {
  if (plan === 'pro') {
    return true;
  }
  const proOnly: Record<GatedFeature, boolean> = {
    adaptive_workout_regeneration: false,
    full_macros_and_micronutrients: false,
    full_week_meal_plan: false,
    unlimited_meal_plan_regen: false,
    weekly_reports: false,
    ai_assistant: false,
  };
  return proOnly[feature];
}
