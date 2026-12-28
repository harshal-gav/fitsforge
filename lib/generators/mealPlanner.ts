import foodsData from '@/data/foods.json';
import type {
  CuisinePreference,
  DietPreference,
  FoodItem,
  FoodRegion,
  GroceryItem,
  MealPlan,
  MealPlanDay,
  MealSlot,
  PlannedMeal,
  PlannedMealItem,
  UserProfile,
} from '@/types';

const BUILTIN_FOODS = foodsData as FoodItem[];

export const FOOD_CATEGORIES = [
  'Breakfast',
  'Bowls & Wraps',
  'Savory Plates',
  'Curries & Mains',
  'Protein',
  'Snacks & Shakes',
  'Grains & Bread',
  'Dairy & Alternatives',
  'Fruits & Veg',
  'Fats & Oils',
] as const;

export const MEAL_STYLE_OPTIONS: Array<{
  value: 'mixed' | 'bowls_grills' | 'fresh_plates' | 'curries';
  label: string;
}> = [
  { value: 'mixed', label: 'Balanced Global Mix (All Foods)' },
  { value: 'bowls_grills', label: 'Bowls, Grills & Wraps' },
  { value: 'fresh_plates', label: 'Salads, Pasta & Seafood' },
  { value: 'curries', label: 'Curries, Lentils & Flatbreads' },
];

/** Normalizes legacy regional cuisine identifiers to general meal-style keys. */
export function normalizeCuisinePreference(
  pref?: CuisinePreference,
): 'mixed' | 'bowls_grills' | 'fresh_plates' | 'curries' {
  switch (pref) {
    case 'western':
    case 'bowls_grills':
      return 'bowls_grills';
    case 'european':
    case 'fresh_plates':
      return 'fresh_plates';
    case 'indian':
    case 'curries':
      return 'curries';
    default:
      return 'mixed';
  }
}

export function getAllFoods(customFoods: FoodItem[] = []): FoodItem[] {
  return [...customFoods, ...BUILTIN_FOODS];
}

export function filterEligibleFoods(
  dietPreference: DietPreference,
  allergies: string[],
  cuisinePreference: CuisinePreference = 'mixed',
  customFoods: FoodItem[] = [],
): FoodItem[] {
  const lowerAllergies = new Set(allergies.map((a) => a.toLowerCase().trim()));

  const compatible = getAllFoods(customFoods).filter((food) => {
    if (!food.dietTags.includes(dietPreference)) {
      return false;
    }
    const hasAllergen = food.allergens.some((alg) => lowerAllergies.has(alg.toLowerCase()));
    if (hasAllergen) {
      return false;
    }
    return true;
  });

  if (cuisinePreference === 'mixed') {
    return compatible;
  }

  const preferredRegions: Record<CuisinePreference, FoodRegion[]> = {
    mixed: ['indian', 'uk', 'european', 'us', 'global'],
    bowls_grills: ['us', 'uk', 'global'],
    fresh_plates: ['european', 'uk', 'global'],
    curries: ['indian', 'global'],
    indian: ['indian', 'global'],
    western: ['us', 'uk', 'global'],
    european: ['european', 'uk', 'global'],
  };

  const allowedRegions = new Set(preferredRegions[cuisinePreference]);
  const regional = compatible.filter((f) => allowedRegions.has(f.region));
  // Guarantee enough options if strict filters narrow down too much
  return regional.length >= 16 ? regional : compatible;
}

function classifySlotPool(foods: FoodItem[], slot: MealSlot): FoodItem[] {
  if (slot === 'breakfast') {
    const bf = foods.filter((f) => f.category === 'Breakfast');
    return bf.length >= 4 ? bf : foods.filter((f) => f.calories >= 120 && f.calories <= 520);
  }
  if (slot === 'snacks') {
    const sn = foods.filter(
      (f) =>
        f.category === 'Snacks & Shakes' ||
        f.category === 'Fruits & Veg' ||
        f.category === 'Dairy & Alternatives',
    );
    return sn.length >= 4 ? sn : foods.filter((f) => f.calories <= 300);
  }
  // Lunch & Dinner prefer mains, bowls, or protein dishes
  const mains = foods.filter(
    (f) =>
      f.category === 'Curries & Mains' ||
      f.category === 'Savory Plates' ||
      f.category === 'Bowls & Wraps' ||
      f.category === 'Protein',
  );
  return mains.length >= 4 ? mains : foods;
}

const SLOT_CALORIE_SHARE: Record<MealSlot, number> = {
  breakfast: 0.25,
  lunch: 0.35,
  dinner: 0.28,
  snacks: 0.12,
};

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function buildMealFromFood(
  primary: FoodItem,
  side: FoodItem | null,
  slot: MealSlot,
  targetSlotCalories: number,
  seed: number,
): PlannedMeal {
  const baseCalories = primary.calories + (side ? side.calories : 0);
  // Scale primary servings cleanly in 0.5 increments between 0.5 and 2.5
  let primaryServings = 1;
  if (baseCalories > 0) {
    const desiredPrimaryCal = targetSlotCalories - (side ? side.calories : 0);
    const rawScale = desiredPrimaryCal / Math.max(60, primary.calories);
    primaryServings = Math.max(0.5, Math.min(2.5, Math.round(rawScale * 2) / 2));
  }

  const items: PlannedMealItem[] = [
    {
      foodId: primary.id,
      name: primary.name,
      servings: primaryServings,
      servingLabel: primary.servingLabel,
      calories: Math.round(primary.calories * primaryServings),
      proteinG: Math.round(primary.proteinG * primaryServings),
      carbsG: Math.round(primary.carbsG * primaryServings),
      fatG: Math.round(primary.fatG * primaryServings),
      fiberG: Number((primary.fiberG * primaryServings).toFixed(1)),
    },
  ];

  if (side && side.id !== primary.id) {
    items.push({
      foodId: side.id,
      name: side.name,
      servings: 1,
      servingLabel: side.servingLabel,
      calories: Math.round(side.calories),
      proteinG: Math.round(side.proteinG),
      carbsG: Math.round(side.carbsG),
      fatG: Math.round(side.fatG),
      fiberG: Number(side.fiberG.toFixed(1)),
    });
  }

  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      proteinG: acc.proteinG + item.proteinG,
      carbsG: acc.carbsG + item.carbsG,
      fatG: acc.fatG + item.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );

  return {
    id: `meal-${slot}-${primary.id}-${seed}`,
    slot,
    title: side && side.id !== primary.id ? `${primary.name} + ${side.name}` : primary.name,
    region: primary.region,
    items,
    calories: totals.calories,
    proteinG: totals.proteinG,
    carbsG: totals.carbsG,
    fatG: totals.fatG,
    prepMinutes: slot === 'snacks' ? 5 : slot === 'breakfast' ? 12 : 20,
  };
}

export function generateMealPlan(
  profile: Pick<
    UserProfile,
    'dailyCalorieTarget' | 'dietPreference' | 'allergies' | 'cuisinePreference'
  >,
  options?: { seed?: number; customFoods?: FoodItem[] },
): MealPlan {
  const seed = options?.seed ?? 0;
  const eligible = filterEligibleFoods(
    profile.dietPreference,
    profile.allergies,
    profile.cuisinePreference,
    options?.customFoods ?? [],
  );

  const fallbackPool = eligible.length > 0 ? eligible : BUILTIN_FOODS.slice(0, 20);
  const breakfastPool = classifySlotPool(fallbackPool, 'breakfast');
  const mainPool = classifySlotPool(fallbackPool, 'lunch');
  const snackPool = classifySlotPool(fallbackPool, 'snacks');
  const sidePool = fallbackPool.filter(
    (f) => f.category === 'Fruits & Veg' || f.category === 'Grains & Bread',
  );

  const days: MealPlanDay[] = DAY_NAMES.map((dayName, dayIdx) => {
    const pick = (pool: FoodItem[], offset: number): FoodItem => {
      const idx = (dayIdx * 3 + offset + seed) % pool.length;
      return pool[idx] ?? pool[0]!;
    };

    const bfMain = pick(breakfastPool, 0);
    const lunchMain = pick(mainPool, 1);
    const dinnerMain = pick(mainPool, 4);
    const snackMain = pick(snackPool, 2);

    const bfSide =
      bfMain.calories < profile.dailyCalorieTarget * 0.2 && sidePool.length > 0
        ? pick(sidePool, 0)
        : null;
    const dinnerSide =
      dinnerMain.calories < profile.dailyCalorieTarget * 0.22 && sidePool.length > 0
        ? pick(sidePool, 3)
        : null;

    const meals: Record<MealSlot, PlannedMeal> = {
      breakfast: buildMealFromFood(
        bfMain,
        bfSide,
        'breakfast',
        profile.dailyCalorieTarget * SLOT_CALORIE_SHARE.breakfast,
        seed + dayIdx,
      ),
      lunch: buildMealFromFood(
        lunchMain,
        null,
        'lunch',
        profile.dailyCalorieTarget * SLOT_CALORIE_SHARE.lunch,
        seed + dayIdx,
      ),
      dinner: buildMealFromFood(
        dinnerMain,
        dinnerSide,
        'dinner',
        profile.dailyCalorieTarget * SLOT_CALORIE_SHARE.dinner,
        seed + dayIdx,
      ),
      snacks: buildMealFromFood(
        snackMain,
        null,
        'snacks',
        profile.dailyCalorieTarget * SLOT_CALORIE_SHARE.snacks,
        seed + dayIdx,
      ),
    };

    const totals = Object.values(meals).reduce(
      (acc, meal) => ({
        calories: acc.calories + meal.calories,
        proteinG: acc.proteinG + meal.proteinG,
        carbsG: acc.carbsG + meal.carbsG,
        fatG: acc.fatG + meal.fatG,
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    );

    return {
      dayIndex: dayIdx,
      dayName,
      meals,
      totals,
    };
  });

  const groceryList = compileGroceryList(days, fallbackPool);

  return {
    id: `mealplan-${Date.now()}-${seed}`,
    createdAt: new Date().toISOString(),
    targetCalories: profile.dailyCalorieTarget,
    days,
    groceryList,
  };
}

export function compileGroceryList(days: MealPlanDay[], foodCatalog: FoodItem[]): GroceryItem[] {
  const byId = new Map<string, GroceryItem>();
  const catalogMap = new Map(foodCatalog.map((f) => [f.id, f]));

  for (const day of days) {
    for (const meal of Object.values(day.meals)) {
      for (const item of meal.items) {
        const existing = byId.get(item.foodId);
        const catalogFood = catalogMap.get(item.foodId);
        if (existing) {
          existing.totalServings = Number((existing.totalServings + item.servings).toFixed(1));
        } else {
          byId.set(item.foodId, {
            foodId: item.foodId,
            name: item.name,
            category: catalogFood?.category ?? 'Pantry',
            totalServings: item.servings,
            unitLabel: item.servingLabel,
            checked: false,
          });
        }
      }
    }
  }

  return Array.from(byId.values()).sort((a, b) => a.category.localeCompare(b.category));
}

export function generateSwapMeal(
  profile: Pick<
    UserProfile,
    'dailyCalorieTarget' | 'dietPreference' | 'allergies' | 'cuisinePreference'
  >,
  slot: MealSlot,
  excludeTitle: string,
  customFoods: FoodItem[] = [],
): PlannedMeal {
  const eligible = filterEligibleFoods(
    profile.dietPreference,
    profile.allergies,
    profile.cuisinePreference,
    customFoods,
  );
  const pool = classifySlotPool(eligible.length > 0 ? eligible : BUILTIN_FOODS, slot).filter(
    (f) => !excludeTitle.includes(f.name),
  );
  const finalPool = pool.length > 0 ? pool : eligible;
  const picked = finalPool[Math.floor(Math.random() * finalPool.length)] ?? BUILTIN_FOODS[0]!;
  return buildMealFromFood(
    picked,
    null,
    slot,
    profile.dailyCalorieTarget * SLOT_CALORIE_SHARE[slot],
    Date.now(),
  );
}

export interface FoodCategoryHub {
  slug: string;
  category: string;
  foods: FoodItem[];
}

export function foodCategoryToSlug(category: string): string {
  return category
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Returns substantial food category hubs (>=10 items) to avoid thin doorway pages. */
export function getFoodCategoryHubs(): FoodCategoryHub[] {
  return FOOD_CATEGORIES.map((category) => ({
    slug: foodCategoryToSlug(category),
    category,
    foods: BUILTIN_FOODS.filter((f) => f.category === category),
  })).filter((hub) => hub.foods.length >= 10);
}

export function getFoodCategoryHubBySlug(slug: string): FoodCategoryHub | undefined {
  return getFoodCategoryHubs().find((hub) => hub.slug === slug);
}
