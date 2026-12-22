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
    title: 'Your Custom Daily Plan',
    summary:
      'Answer a few quick questions in 60 seconds to get your exact daily calories, protein, carbs, fat, water target, weekly workouts, and a 7-day meal plan.',
    freeLimit: 'Free tools & sample previews only',
    proBenefit: 'Custom targets, weekly workouts & 7-day meals saved on all devices',
  },
  workout_tracker: {
    title: 'Custom Weekly Workouts & Live Rest Timer',
    summary:
      'Follow a weekly workout plan built for your home or gym gear, log weights and reps with an automatic rest timer, swap exercises in 1 tap, and progress weekly.',
    freeLimit: 'Read-only exercise form guides',
    proBenefit: 'Custom weekly split, live set logger, rest timer & 1-tap swaps',
  },
  exercise_swaps: {
    title: '1-Tap Exercise Swaps',
    summary: 'Swap any exercise in one tap for another movement that fits the equipment you have.',
    freeLimit: 'Read-only exercise guides',
    proBenefit: 'Swap any exercise anytime with 1 tap',
  },
  adaptive_workout_regeneration: {
    title: 'Automatic Next-Week Progression',
    summary:
      'Automatically update next week’s workout weights and plan based on what you actually lifted.',
    freeLimit: 'Read-only exercise guides',
    proBenefit: 'Smart next-week weight and rep updates from your logs',
  },
  nutrition_diary: {
    title: 'Daily Food, Protein & Water Log',
    summary:
      'Log breakfast, lunch, dinner, and snacks from 327+ Indian, UK, European, and US foods — plus quick-add meals, custom recipes, and daily water.',
    freeLimit: 'Read-only food nutrition lookup',
    proBenefit: 'Daily food diary, custom homemade foods, vitamins & water log',
  },
  full_macros_and_micronutrients: {
    title: 'Full Nutrition, Custom Foods & History',
    summary:
      'See your daily protein, carbs, fat, fiber, iron, calcium, and vitamin C — save your own custom foods, quick-add meals, and browse past days.',
    freeLimit: 'Read-only food nutrition lookup',
    proBenefit: 'Full macro/vitamin breakdown, custom foods & any-day log',
  },
  full_week_meal_plan: {
    title: '7-Day Meal Plans & Grocery List',
    summary:
      'Get a full 7-day menu matched to your calories, diet (Non-Veg, Veg, Eggetarian, Vegan, Halal, Keto), and allergies — with 1-tap logging and a ready grocery list.',
    freeLimit: 'Free calculators & food lookup only',
    proBenefit: '7-day allergy-safe menus, 1-tap meal logging & grocery checklist',
  },
  unlimited_meal_plan_regen: {
    title: '1-Tap Meal Swaps & Fresh Weekly Menus',
    summary:
      'Swap any meal you don’t feel like eating or generate a fresh 7-day menu whenever you want.',
    freeLimit: 'Sample preview only',
    proBenefit: 'Unlimited 1-tap meal swaps & fresh weekly menus',
  },
  advanced_body_progress: {
    title: 'Weight Goal Tracker, Measurements & Photos',
    summary:
      'See your true 7-day weight trend without stressing over daily ups and downs, get your estimated goal date, and save measurements & private check-in photos.',
    freeLimit: 'Free calculators only',
    proBenefit: 'Smooth weight trend chart, goal date estimate, measurements & photos',
  },
  weekly_reports: {
    title: 'Weekly Progress Scorecard & PDF',
    summary:
      'See your weekly workouts done, average calories & protein, streak, and personalized tips — and download a clean PDF or shareable image.',
    freeLimit: 'Sample scorecard preview only',
    proBenefit: 'Weekly scorecards with charts, insights & PDF/image export',
  },
  cloud_backup: {
    title: 'Custom Goals, Unit Switch & Cloud Backup',
    summary:
      'Update your goal, diet, or kg/lb units anytime, sync everything across phone and laptop, and download a JSON backup of your data whenever you like.',
    freeLimit: 'Basic account login & theme only',
    proBenefit: 'Edit goals anytime, switch kg/lb anywhere & JSON export/import',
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
