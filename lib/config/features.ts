import type { PlanTier } from '@/types';

export type GatedFeature =
  | 'exercise_swaps'
  | 'adaptive_workout_regeneration'
  | 'full_macros_and_micronutrients'
  | 'full_week_meal_plan'
  | 'unlimited_meal_plan_regen'
  | 'advanced_body_progress'
  | 'weekly_reports';

export const FEATURE_DESCRIPTIONS: Record<
  GatedFeature,
  { title: string; summary: string; freeLimit: string; proBenefit: string }
> = {
  exercise_swaps: {
    title: 'Smart Exercise Swaps ($9.99/mo Pro)',
    summary: 'Swap any exercise one-tap for equipment-matched alternatives inside your split.',
    freeLimit: 'Fixed baseline split only',
    proBenefit: 'Unlimited equipment-aware exercise swaps across every training day',
  },
  adaptive_workout_regeneration: {
    title: 'Adaptive Weekly Workout Progression',
    summary: 'Automatically recalibrate splits, volume, and load targets from your logged lifts.',
    freeLimit: 'Initial baseline workout split only',
    proBenefit: 'Weekly progressive overload adaptation and plan regeneration',
  },
  full_macros_and_micronutrients: {
    title: 'Full Macros, Micronutrients & Diary History',
    summary:
      'Unlock protein, carbs, fat, fiber, iron, calcium, potassium, vitamin C, custom foods, and full calendar history.',
    freeLimit: 'Today’s basic calorie and water total only',
    proBenefit: 'Full macro/micro bars, custom food builder & unlimited diary dates',
  },
  full_week_meal_plan: {
    title: 'Full 7-Day Personalized Meal Plan & Grocery List',
    summary: 'Unlock all 7 weekly meal days plus an aggregated regional grocery shopping list.',
    freeLimit: '1 sample day preview only',
    proBenefit: 'Full 7-day allergy-safe meal schedule + automated grocery list',
  },
  unlimited_meal_plan_regen: {
    title: 'Unlimited Meal Swaps & Regeneration',
    summary: 'Swap individual dishes or regenerate your entire weekly meal schedule anytime.',
    freeLimit: '1 static sample day preview',
    proBenefit: 'Unlimited meal swaps and full weekly regeneration',
  },
  advanced_body_progress: {
    title: 'Moving-Average Trend, Measurements & Progress Photos',
    summary:
      'Unlock 7-day smoothed trend charts, goal-date projections, body measurements, and private local photos.',
    freeLimit: 'Simple weight check-in logging only',
    proBenefit: 'Moving-average chart, goal forecast, body fat %, measurements & photos',
  },
  weekly_reports: {
    title: 'Weekly Performance Reports & Exports',
    summary: 'Auto-generated adherence scorecards, volume deltas, and printable PDF/PNG exports.',
    freeLimit: 'Blurred report preview only',
    proBenefit: 'Full weekly scorecards, nutrition insights, print & share image export',
  },
};

export function canUse(plan: PlanTier, feature: GatedFeature): boolean {
  if (plan === 'pro') {
    return true;
  }
  const proOnly: Record<GatedFeature, boolean> = {
    exercise_swaps: false,
    adaptive_workout_regeneration: false,
    full_macros_and_micronutrients: false,
    full_week_meal_plan: false,
    unlimited_meal_plan_regen: false,
    advanced_body_progress: false,
    weekly_reports: false,
  };
  return proOnly[feature];
}
