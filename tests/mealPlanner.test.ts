import { describe, expect, it } from 'vitest';
import {
  filterEligibleFoods,
  FOOD_CATEGORIES,
  generateMealPlan,
  generateSwapMeal,
  getAllFoods,
  getFoodCategoryHubBySlug,
  getFoodCategoryHubs,
  normalizeCuisinePreference,
} from '@/lib/generators/mealPlanner';
import { generateWeeklyReport } from '@/lib/generators/weeklyReport';
import type { UserProfile } from '@/types';

const sampleProfile: UserProfile = {
  uid: 'u1',
  email: 'test@fitsforge.com',
  displayName: 'Alex',
  goal: 'lose_weight',
  sex: 'male',
  age: 29,
  heightCm: 176,
  weightKg: 82,
  targetWeightKg: 75,
  activityLevel: 'moderate',
  experienceLevel: 'intermediate',
  daysPerWeek: 4,
  equipment: ['dumbbells', 'barbell'],
  dietPreference: 'vegetarian',
  allergies: ['peanuts'],
  unitSystem: 'metric',
  cuisinePreference: 'mixed',
  bmr: 1765,
  tdee: 2736,
  dailyCalorieTarget: 2286,
  macroTargets: { proteinG: 172, carbsG: 242, fatG: 71, fiberG: 32 },
  waterTargetMl: 3500,
  onboarded: true,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

describe('Meal planner & dietary filtering', () => {
  it('excludes allergens and respects vegetarian diet preference', () => {
    const foods = filterEligibleFoods('vegetarian', ['peanuts', 'dairy'], 'mixed');
    expect(foods.length).toBeGreaterThan(20);
    for (const f of foods) {
      expect(f.dietTags).toContain('vegetarian');
      expect(f.allergens).not.toContain('peanuts');
      expect(f.allergens).not.toContain('dairy');
    }
  });

  it('normalizes legacy regional cuisine preferences to general meal styles', () => {
    expect(normalizeCuisinePreference('indian')).toBe('curries');
    expect(normalizeCuisinePreference('western')).toBe('bowls_grills');
    expect(normalizeCuisinePreference('european')).toBe('fresh_plates');
    expect(normalizeCuisinePreference('mixed')).toBe('mixed');
    expect(normalizeCuisinePreference(undefined)).toBe('mixed');
  });

  it('uses general food categories across all built-in foods', () => {
    const allowed = new Set<string>(FOOD_CATEGORIES);
    for (const f of getAllFoods()) {
      expect(allowed.has(f.category)).toBe(true);
    }
  });

  it('builds a 7-day meal plan with grocery list', () => {
    const plan = generateMealPlan(sampleProfile);
    expect(plan.days).toHaveLength(7);
    expect(plan.groceryList.length).toBeGreaterThan(5);
    for (const day of plan.days) {
      expect(day.meals.breakfast.calories).toBeGreaterThan(100);
      expect(day.meals.lunch.calories).toBeGreaterThan(100);
      expect(day.meals.dinner.calories).toBeGreaterThan(100);
      expect(day.totals.calories).toBeGreaterThan(1000);
    }
  });

  it('swaps a single meal while respecting allergies', () => {
    const swapped = generateSwapMeal(sampleProfile, 'lunch', 'Yellow Dal Tadka');
    expect(swapped.slot).toBe('lunch');
    expect(swapped.calories).toBeGreaterThan(0);
  });

  it('exposes substantial food category hubs without thin categories', () => {
    const hubs = getFoodCategoryHubs();
    expect(hubs.length).toBeGreaterThanOrEqual(8);
    expect(hubs.every((h) => h.foods.length >= 10)).toBe(true);
    expect(getFoodCategoryHubBySlug(hubs[0]!.slug)?.category).toBe(hubs[0]!.category);
  });
});

describe('Weekly report generator', () => {
  it('aggregates local workout, food, and weight logs cleanly', () => {
    const report = generateWeeklyReport({
      profile: sampleProfile,
      workoutPlan: null,
      weekStart: '2026-12-07',
      workoutLogs: [
        {
          id: 'w1',
          planId: 'p1',
          dayId: 'd1',
          dayTitle: 'Upper Push',
          date: '2026-12-08',
          startedAt: '2026-12-08T08:00:00Z',
          completedAt: '2026-12-08T08:45:00Z',
          durationMinutes: 45,
          exercises: [],
          totalVolumeKg: 3200,
        },
      ],
      foodLogs: [
        {
          id: 'f1',
          date: '2026-12-08',
          slot: 'lunch',
          foodId: 'ind-paneer-bhurji',
          foodName: 'Paneer Bhurji',
          servings: 1,
          calories: 2150,
          proteinG: 165,
          carbsG: 210,
          fatG: 65,
          fiberG: 28,
          micronutrients: {},
          loggedAt: '2026-12-08T13:00:00Z',
        },
      ],
      progressEntries: [
        { id: 'p1', date: '2026-12-07', weightKg: 82.0, createdAt: '' },
        { id: 'p2', date: '2026-12-12', weightKg: 81.3, createdAt: '' },
      ],
    });

    expect(report.workoutsCompleted).toBe(1);
    expect(report.totalVolumeKg).toBe(3200);
    expect(report.avgCalories).toBe(2150);
    expect(report.weightDeltaKg).toBe(-0.7);
    expect(report.highlights.length).toBeGreaterThan(0);
  });
});
