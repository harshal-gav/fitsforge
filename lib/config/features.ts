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
    title: 'Your Custom Daily Plan ($9.99/mo Pro)',
    summary:
      'Answer a few quick questions to get your exact daily calories, protein, carbs, fat, water target, weekly workouts, and a 7-day meal plan.',
    freeLimit: 'Free calculators only',
    proBenefit: 'Your custom daily targets, workouts & meal plan saved on any device',
  },
  workout_tracker: {
    title: 'Custom Weekly Workouts & Rest Timer ($9.99/mo Pro)',
    summary:
      'Follow a weekly workout plan built for your home or gym gear, log your weights and reps with a built-in rest timer, swap exercises, and progress each week.',
    freeLimit: 'Read-only exercise form guides',
    proBenefit: 'Custom weekly workouts, live set logger, rest timer & easy swaps',
  },
  exercise_swaps: {
    title: '1-Tap Exercise Swaps ($9.99/mo Pro)',
    summary: 'Swap any exercise in one tap for another movement that fits the equipment you have.',
    freeLimit: 'Read-only exercise guides',
    proBenefit: 'Swap any exercise anytime with 1 tap',
  },
  adaptive_workout_regeneration: {
    title: 'Next-Week Workout Progression ($9.99/mo Pro)',
    summary:
      'Automatically update next week’s workout weights and plan based on what you actually lifted.',
    freeLimit: 'Read-only exercise guides',
    proBenefit: 'Automatic next-week weight and workout updates',
  },
  nutrition_diary: {
    title: 'Daily Food, Protein & Water Log ($9.99/mo Pro)',
    summary:
      'Log breakfast, lunch, dinner, and snacks from 327+ Indian, UK, European, and US foods — plus quick-add meals, custom recipes, and daily water.',
    freeLimit: 'Read-only food nutrition lookup',
    proBenefit: 'Daily food diary, custom foods, full nutrition & water tracker',
  },
  full_macros_and_micronutrients: {
    title: 'Full Nutrition, Custom Foods & History ($9.99/mo Pro)',
    summary:
      'See your daily protein, carbs, fat, fiber, iron, calcium, and vitamin C — save your own custom foods, quick-add meals, and browse past days.',
    freeLimit: 'Read-only food nutrition lookup',
    proBenefit: 'Full protein/carb/fat/vitamin breakdown, custom foods & any-day log',
  },
  full_week_meal_plan: {
    title: '7-Day Meal Plans & Grocery List ($9.99/mo Pro)',
    summary:
      'Get a full 7-day menu for your calories, diet (Non-Veg, Veg, Eggetarian, Vegan, Halal, Keto), and allergies — with 1-tap swaps and a ready-to-shop grocery list.',
    freeLimit: 'Free calculators & food lookup only',
    proBenefit: 'Full 7-day allergy-safe meal plans, 1-tap meal logging & grocery list',
  },
  unlimited_meal_plan_regen: {
    title: '1-Tap Meal Swaps & Fresh Weekly Menus ($9.99/mo Pro)',
    summary:
      'Swap any meal you don’t feel like eating or generate a fresh 7-day menu whenever you want.',
    freeLimit: 'Not included in Free',
    proBenefit: 'Unlimited meal swaps and weekly menu refreshes',
  },
  advanced_body_progress: {
    title: 'Weight Goal Tracker, Measurements & Photos ($9.99/mo Pro)',
    summary:
      'See your true weight trend without stressing over daily ups and downs, get your estimated goal date, and save waist/chest/arm measurements & private check-in photos.',
    freeLimit: 'Free calculators only',
    proBenefit: 'Smooth weight trend chart, goal date estimate, measurements & private photos',
  },
  weekly_reports: {
    title: 'Weekly Progress Summary & PDF ($9.99/mo Pro)',
    summary:
      'See your weekly workouts done, average calories & protein, streak, and helpful tips — and save it as a clean PDF or image.',
    freeLimit: 'Included in Pro only',
    proBenefit: 'Weekly scorecards with charts, highlights & PDF/image download',
  },
  cloud_backup: {
    title: 'Custom Goals, Unit Switch & Data Backup ($9.99/mo Pro)',
    summary:
      'Update your goal, diet, or kg/lb units anytime, sync everything across phone and laptop, and download a backup of your data whenever you like.',
    freeLimit: 'Basic account login, theme & billing',
    proBenefit: 'Edit goals anytime, switch kg/lb anywhere & export/import backups',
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
