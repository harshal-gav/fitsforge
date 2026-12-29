import fs from 'node:fs';
import path from 'node:path';
import exercisesData from '@/data/exercises.json';
import foodsData from '@/data/foods.json';
import { COMPARISON_PAGES } from '@/lib/content/comparisons';
import { GUIDE_ARTICLES } from '@/lib/content/guides';
import { USE_CASE_PAGES } from '@/lib/content/useCases';
import type {
  ActivityLevel,
  BiologicalSex,
  DietPreference,
  Exercise,
  FitnessGoal,
  FoodItem,
} from '@/types';
import type { DailySelection, TopicEntry, VideoFormat } from '../types';

export const DEFAULT_EPOCH_DATE = '2026-12-29';

export const FORMAT_ROTATION: VideoFormat[] = [
  'exercise_form',
  'food_spotlight',
  'fitsforge_promo',
  'food_battle',
  'goal_blueprint',
];

export interface FoodBattlePair {
  slug: string;
  title: string;
  leftId: string;
  rightId: string;
  angle: string;
}

export const FOOD_BATTLE_PAIRS: FoodBattlePair[] = [
  {
    slug: 'chicken-breast-vs-paneer',
    title: 'Chicken Breast vs Paneer',
    leftId: 'us-chicken-breast-grilled',
    rightId: 'ind-paneer-100',
    angle: 'Protein per Calorie Showdown',
  },
  {
    slug: 'skyr-vs-greek-yogurt-0',
    title: 'Icelandic Skyr vs 0% Greek Yogurt',
    leftId: 'eur-skyr-plain',
    rightId: 'eur-greek-yogurt-0',
    angle: 'High-Protein Dairy Battle',
  },
  {
    slug: 'tofu-vs-tempeh',
    title: 'Extra-Firm Tofu vs Steamed Tempeh',
    leftId: 'glb-tofu-firm',
    rightId: 'glb-tempeh',
    angle: 'Plant Protein Duel',
  },
  {
    slug: 'whole-eggs-vs-egg-whites',
    title: 'Whole Eggs vs Liquid Egg Whites',
    leftId: 'glb-eggs-boiled-2',
    rightId: 'glb-egg-whites-4',
    angle: 'Breakfast Protein Efficiency',
  },
  {
    slug: 'tuna-vs-salmon',
    title: 'Canned Tuna vs Roasted Salmon',
    leftId: 'us-tuna-canned-water',
    rightId: 'eur-salmon-asparagus',
    angle: 'Lean Cut vs Omega-3 Fuel',
  },
  {
    slug: 'chicken-breast-vs-chicken-thigh',
    title: 'Chicken Breast vs Chicken Thigh',
    leftId: 'us-chicken-breast-grilled',
    rightId: 'us-chicken-thigh-grilled',
    angle: 'Fat-Loss vs Flavor Macros',
  },
  {
    slug: 'white-rice-vs-quinoa',
    title: 'Cooked White Rice vs Quinoa',
    leftId: 'glb-white-rice-cooked',
    rightId: 'glb-quinoa-cooked',
    angle: 'Carb & Protein Comparison',
  },
  {
    slug: 'dal-tadka-vs-chickpeas',
    title: 'Yellow Dal Tadka vs Boiled Chickpeas',
    leftId: 'ind-dal-tadka',
    rightId: 'glb-chickpeas-cooked',
    angle: 'Everyday Vegetarian Staple Duel',
  },
  {
    slug: 'protein-porridge-vs-berry-oats',
    title: 'Protein Oats vs Berry Porridge',
    leftId: 'uk-oats-whey',
    rightId: 'uk-porridge-berries',
    angle: 'Morning Fuel Macro Check',
  },
  {
    slug: 'whey-isolate-vs-casein',
    title: 'Whey Isolate vs Micellar Casein',
    leftId: 'glb-whey-scoop',
    rightId: 'glb-casein-scoop',
    angle: 'Fast vs Slow Protein',
  },
  {
    slug: 'sirloin-steak-vs-ground-turkey',
    title: 'Sirloin Steak vs 93% Ground Turkey',
    leftId: 'us-sirloin-steak',
    rightId: 'us-ground-turkey-93',
    angle: 'Muscle-Building Meat Duel',
  },
  {
    slug: 'tofu-vs-paneer',
    title: 'Extra-Firm Tofu vs Fresh Paneer',
    leftId: 'glb-tofu-firm',
    rightId: 'ind-paneer-100',
    angle: 'Vegetarian Protein vs Fat Balance',
  },
  {
    slug: 'edamame-vs-chickpeas',
    title: 'Shelled Edamame vs Boiled Chickpeas',
    leftId: 'glb-edamame',
    rightId: 'glb-chickpeas-cooked',
    angle: 'Plant Snack Protein Battle',
  },
  {
    slug: 'greek-0-vs-greek-full-fat',
    title: '0% Greek Yogurt vs Full-Fat Greek Yogurt',
    leftId: 'eur-greek-yogurt-0',
    rightId: 'eur-greek-yogurt-full',
    angle: 'Cutting vs Bulking Macros',
  },
  {
    slug: 'tilapia-vs-shrimp',
    title: 'Baked Tilapia vs Grilled Shrimp',
    leftId: 'us-tilapia-baked',
    rightId: 'us-shrimp-grilled',
    angle: 'Ultra-Lean Seafood Battle',
  },
  {
    slug: 'moong-dal-chilla-vs-avocado-toast',
    title: 'Moong Dal Chilla vs Avocado Egg Toast',
    leftId: 'ind-moong-dal-chilla',
    rightId: 'us-avocado-toast-egg',
    angle: 'Savory Breakfast Showdown',
  },
];

export interface GoalBlueprintPreset {
  slug: string;
  title: string;
  audienceLabel: string;
  goal: FitnessGoal;
  sex: BiologicalSex;
  age: number;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  dietPreference: DietPreference;
  sampleFoodIds: [string, string, string];
}

export const GOAL_BLUEPRINT_PRESETS: GoalBlueprintPreset[] = [
  {
    slug: 'fat-loss-75kg-omnivore',
    title: '75 kg Fat Loss Macro Blueprint',
    audienceLabel: '75 kg · Moderate Activity · Fat Loss',
    goal: 'lose_weight',
    sex: 'male',
    age: 28,
    weightKg: 75,
    heightCm: 177,
    activityLevel: 'moderate',
    dietPreference: 'omnivore',
    sampleFoodIds: ['uk-oats-whey', 'us-chicken-breast-grilled', 'eur-skyr-plain'],
  },
  {
    slug: 'lean-bulk-68kg-omnivore',
    title: '68 kg Lean Muscle Gain Blueprint',
    audienceLabel: '68 kg · Active Lifter · Build Muscle',
    goal: 'build_muscle',
    sex: 'male',
    age: 25,
    weightKg: 68,
    heightCm: 175,
    activityLevel: 'active',
    dietPreference: 'omnivore',
    sampleFoodIds: ['us-protein-pancakes', 'us-chicken-burrito-bowl', 'us-steak-sweet-potato'],
  },
  {
    slug: 'toned-cut-60kg-female',
    title: '60 kg Sustainable Fat-Loss Targets',
    audienceLabel: '60 kg · Light-Moderate · Cut',
    goal: 'lose_weight',
    sex: 'female',
    age: 27,
    weightKg: 60,
    heightCm: 164,
    activityLevel: 'moderate',
    dietPreference: 'omnivore',
    sampleFoodIds: ['eur-greek-yogurt-0', 'us-caesar-chicken-salad', 'eur-salmon-asparagus'],
  },
  {
    slug: 'vegetarian-80kg-muscle',
    title: '80 kg High-Protein Vegetarian Plan',
    audienceLabel: '80 kg · Active · Vegetarian Muscle',
    goal: 'build_muscle',
    sex: 'male',
    age: 29,
    weightKg: 80,
    heightCm: 179,
    activityLevel: 'moderate',
    dietPreference: 'vegetarian',
    sampleFoodIds: ['uk-oats-whey', 'ind-paneer-tikka', 'ind-dal-tadka'],
  },
  {
    slug: 'vegan-65kg-cut',
    title: '65 kg High-Protein Vegan Cut',
    audienceLabel: '65 kg · Moderate · Vegan Fat Loss',
    goal: 'lose_weight',
    sex: 'female',
    age: 30,
    weightKg: 65,
    heightCm: 167,
    activityLevel: 'moderate',
    dietPreference: 'vegan',
    sampleFoodIds: ['glb-tofu-firm', 'glb-tempeh', 'glb-edamame'],
  },
  {
    slug: 'eggetarian-72kg-recomp',
    title: '72 kg Eggetarian Body Recomp',
    audienceLabel: '72 kg · Moderate · Maintain & Recomp',
    goal: 'maintain',
    sex: 'male',
    age: 26,
    weightKg: 72,
    heightCm: 174,
    activityLevel: 'moderate',
    dietPreference: 'eggetarian',
    sampleFoodIds: ['uk-scrambled-eggs-toast', 'ind-paneer-bhurji', 'glb-eggs-boiled-2'],
  },
  {
    slug: 'halal-82kg-muscle',
    title: '82 kg Halal Muscle-Building Blueprint',
    audienceLabel: '82 kg · Active · Halal Lean Gain',
    goal: 'build_muscle',
    sex: 'male',
    age: 24,
    weightKg: 82,
    heightCm: 181,
    activityLevel: 'active',
    dietPreference: 'halal',
    sampleFoodIds: ['glb-eggs-boiled-2', 'us-chicken-breast-grilled', 'glb-brown-rice-cooked'],
  },
  {
    slug: 'keto-78kg-cut',
    title: '78 kg Low-Carb Keto Fat Loss',
    audienceLabel: '78 kg · Light Activity · <=40g Carbs',
    goal: 'lose_weight',
    sex: 'male',
    age: 34,
    weightKg: 78,
    heightCm: 176,
    activityLevel: 'light',
    dietPreference: 'keto',
    sampleFoodIds: ['glb-eggs-boiled-2', 'eur-salmon-asparagus', 'ind-paneer-100'],
  },
];

export interface PromoPreset {
  slug: string;
  title: string;
  hookKicker: string;
  hookTitle: string;
  highlightPills: string[];
  leftColumn: string;
  rightColumn: string;
  rows: Array<{ feature: string; leftText: string; rightText: string }>;
  callout: string;
  ctaUrl: string;
  ctaHeadline: string;
  valueBullets: string[];
  hashtags: string[];
}

export function getPromoPresets(): PromoPreset[] {
  const vsCronometer = COMPARISON_PAGES.find((c) => c.slug === 'fitsforge-vs-cronometer');
  const vsMacroFactor = COMPARISON_PAGES.find((c) => c.slug === 'fitsforge-vs-macrofactor');
  const homeUseCase = USE_CASE_PAGES.find((u) => u.slug === 'home-workout-meal-plan');
  const allergyUseCase = USE_CASE_PAGES.find((u) => u.slug === 'allergy-safe-meal-planner');
  const mfpGuide = GUIDE_ARTICLES.find((g) => g.slug === 'best-ad-free-myfitnesspal-alternative');
  const privacyGuide = GUIDE_ARTICLES.find(
    (g) => g.slug === 'private-offline-fitness-tracker-no-data-selling',
  );

  const presets: PromoPreset[] = [
    {
      slug: 'all-in-one-fitsforge-pro',
      title: 'Stop Paying for 3 Fitness Apps',
      hookKicker: 'FITSFORGE PRO · $9.99/MO',
      hookTitle: 'Why Pay 3 Apps When 1 Does Everything?',
      highlightPills: ['100% Ad-Free', 'Workouts + 7-Day Meals', '$0.33/day'],
      leftColumn: 'FitsForge Pro',
      rightColumn: 'Typical Apps',
      rows: [
        {
          feature: 'Weekly Workouts + Rest Timer',
          leftText: 'Included ($9.99/mo)',
          rightText: 'Separate $12-$20 app',
        },
        {
          feature: '7-Day Allergy-Safe Meal Plans',
          leftText: 'Auto-built + grocery list',
          rightText: 'Manual logging only',
        },
        {
          feature: 'Banner Ads & Upsell Popups',
          leftText: 'Zero ads on Free & Pro',
          rightText: 'Intrusive ads & paywalls',
        },
        {
          feature: 'Free Calculators & Databases',
          leftText: '$0 Forever (327 foods, 162 moves)',
          rightText: 'Locked behind 7-day trial',
        },
      ],
      callout: 'Preview Day 1 free in 10 seconds -> unlock full weekly sync for $9.99/mo.',
      ctaUrl: 'https://www.fitsforge.com/pricing',
      ctaHeadline: 'Build Your Plan Today',
      valueBullets: [
        'Custom Full Body, Upper/Lower & PPL splits',
        '7-day meal plans across 7 diets & 9 allergy filters',
        'Weight forecasts + weekly PDF reports ($9.99/mo)',
      ],
      hashtags: ['fitsforge', 'fitnessapp', 'workoutplan', 'mealprep', 'macrotracking'],
    },
  ];

  if (vsCronometer) {
    presets.push({
      slug: vsCronometer.slug,
      title: 'FitsForge vs Cronometer (2026)',
      hookKicker: 'APP COMPARISON',
      hookTitle: 'Need Workouts + Meal Plans, Not Just Food Logs?',
      highlightPills: ['Zero Ads Free Tier', 'Workouts Included', '$9.99/mo vs $10.99'],
      leftColumn: 'FitsForge',
      rightColumn: vsCronometer.competitorName,
      rows: [
        {
          feature: 'Free Tier Experience',
          leftText: '$0 Ad-Free Tools',
          rightText: 'Banner Ads Included',
        },
        {
          feature: 'Monthly Price',
          leftText: '$9.99/mo Pro',
          rightText: '$10.99/mo Gold',
        },
        {
          feature: 'Custom Weekly Workouts',
          leftText: 'Splits + Rest Timer',
          rightText: 'Not Included',
        },
        {
          feature: '7-Day Meal & Grocery Plan',
          leftText: '7 Diets, 9 Allergens',
          rightText: 'Manual Entries',
        },
      ],
      callout: 'Save money while getting custom training splits + 7-day meal plans in one spot.',
      ctaUrl: 'https://www.fitsforge.com/compare/fitsforge-vs-cronometer',
      ctaHeadline: 'Switch in 60 Seconds',
      valueBullets: [
        'Free BMR, TDEE, Macro & Protein calculators ($0)',
        '327 everyday cooked meals + 162 exercise guides',
        'Pro unlocks auto meal plans + workouts ($9.99/mo)',
      ],
      hashtags: ['fitsforge', 'cronometer', 'macrotracker', 'fitnessapp', 'nutrition'],
    });
  }

  if (vsMacroFactor) {
    presets.push({
      slug: vsMacroFactor.slug,
      title: 'FitsForge vs MacroFactor (2026)',
      hookKicker: 'VALUE BREAKDOWN',
      hookTitle: 'MacroFactor vs FitsForge: Save Time & Budget',
      highlightPills: ['Permanent Free Tools', '7-Day Menu Builder', '$9.99 All-In-One'],
      leftColumn: 'FitsForge',
      rightColumn: vsMacroFactor.competitorName,
      rows: [
        {
          feature: 'Free Plan Available',
          leftText: '$0 Tools Forever',
          rightText: '7-Day Trial Only',
        },
        {
          feature: 'Workouts + Nutrition Bundle',
          leftText: '$9.99/mo Combined',
          rightText: '$11.99/mo Per App',
        },
        {
          feature: 'Ready-Made 7-Day Meal Plan',
          leftText: 'Auto + Grocery List',
          rightText: 'Manual Macro Logging',
        },
        {
          feature: 'Weight Trend & Forecasts',
          leftText: '7-Day Moving Avg',
          rightText: 'Adaptive Expenditure',
        },
      ],
      callout: 'Get ready-to-cook 7-day meals AND custom workout splits in one $9.99/mo app.',
      ctaUrl: 'https://www.fitsforge.com/compare/fitsforge-vs-macrofactor',
      ctaHeadline: 'Try Free Tools First',
      valueBullets: [
        'No 7-day countdown timer — calculators stay $0 forever',
        'Pro connects workouts, meals & weight trends',
        'Cancel monthly renewal in 1 click anytime',
      ],
      hashtags: ['fitsforge', 'macrofactor', 'fitnessjourney', 'mealplanning', 'fatloss'],
    });
  }

  if (homeUseCase) {
    presets.push({
      slug: homeUseCase.slug,
      title: 'Home Workout & 7-Day Meal Plan (No Gym)',
      hookKicker: 'HOME TRAINING SYSTEM',
      hookTitle: 'No Gym? Build Muscle With Dumbbells or Bodyweight',
      highlightPills: ['Bodyweight & Dumbbells', 'Live Rest Timer', '7-Day Meal Plan'],
      leftColumn: 'FitsForge Home',
      rightColumn: 'Generic PDFs',
      rows: [
        {
          feature: 'Equipment Matching',
          leftText: 'Filters 162 Exercises',
          rightText: 'Assumes Full Gym',
        },
        {
          feature: 'Progression & Rest Timer',
          leftText: 'Auto Weight Targets',
          rightText: 'Static Spreadsheet',
        },
        {
          feature: 'Calorie-Matched Meals',
          leftText: '7-Day Menu + Swaps',
          rightText: 'No Nutrition Sync',
        },
        {
          feature: 'Weekly Progress Score',
          leftText: 'Weight Trend + PDF',
          rightText: 'Guesswork',
        },
      ],
      callout: 'Match workouts strictly to the gear at home + pair with calorie-matched meals.',
      ctaUrl: 'https://www.fitsforge.com/use-cases/home-workout-meal-plan',
      ctaHeadline: 'Train Smarter at Home',
      valueBullets: [
        'Choose bodyweight, dumbbells, bands, or kettlebells',
        '1-tap exercise swaps & live rest timer',
        'Full Pro system for $9.99/mo (~$0.33/day)',
      ],
      hashtags: ['homeworkout', 'dumbbellworkout', 'fitsforge', 'bodyweighttraining', 'mealprep'],
    });
  }

  if (allergyUseCase) {
    presets.push({
      slug: allergyUseCase.slug,
      title: 'Allergy-Safe 7-Day Meal Planner',
      hookKicker: '7 DIETS · 9 ALLERGENS',
      hookTitle: 'Hit Protein Goals With Dairy, Gluten, or Nut Allergies',
      highlightPills: ['9 Allergen Filters', '7 Diet Styles', 'Auto Grocery List'],
      leftColumn: 'FitsForge Pro',
      rightColumn: 'Generic Trackers',
      rows: [
        {
          feature: 'Allergen Exclusions',
          leftText: '9 Top Allergens Filtered',
          rightText: 'Manual Ingredient Check',
        },
        {
          feature: 'Diet Modes',
          leftText: 'Veg, Vegan, Halal, Keto+',
          rightText: 'Limited Templates',
        },
        {
          feature: 'Daily Meal Swaps',
          leftText: '1-Tap Safe Swaps',
          rightText: 'Rebuild From Scratch',
        },
        {
          feature: 'Grocery Checklist',
          leftText: 'Auto-Categorized List',
          rightText: 'Not Included',
        },
      ],
      callout:
        'Never sacrifice daily protein because of dairy, gluten, soy, egg, or nut allergies.',
      ctaUrl: 'https://www.fitsforge.com/use-cases/allergy-safe-meal-planner',
      ctaHeadline: 'Auto-Build Your Menu',
      valueBullets: [
        '327 foods tagged by 7 diets & 9 allergens',
        'Mifflin-St Jeor calories + ISSN protein targets',
        '7-day meal plan + workout splits for $9.99/mo',
      ],
      hashtags: ['allergysafe', 'highprotein', 'mealplan', 'fitsforge', 'glutenfree'],
    });
  }

  if (mfpGuide) {
    presets.push({
      slug: mfpGuide.slug,
      title: 'Ad-Free Fitness Tracking Without Popups',
      hookKicker: 'ZERO ADS · ZERO CLUTTER',
      hookTitle: 'Tired of Ads & Cluttered Calorie Trackers?',
      highlightPills: ['Zero Ads Forever', '327 Clean Foods', '$9.99/mo Pro'],
      leftColumn: 'FitsForge',
      rightColumn: 'Ad-Heavy Apps',
      rows: [
        {
          feature: 'Ads & Tracking Banners',
          leftText: '100% Ad-Free UI',
          rightText: 'Constant Upsells',
        },
        {
          feature: 'Food Data Quality',
          leftText: '327 Curated Profiles',
          rightText: 'Noisy Duplicates',
        },
        {
          feature: 'Workouts + Meals Together',
          leftText: 'Unified Dashboard',
          rightText: 'Paywalled Add-Ons',
        },
        {
          feature: 'Weekly Export & Backup',
          leftText: 'PDF + JSON Export',
          rightText: 'Locked Features',
        },
      ],
      callout: 'Log everyday meals cleanly in seconds — no banner ads, no junk entries.',
      ctaUrl: `https://www.fitsforge.com/guides/${mfpGuide.slug}`,
      ctaHeadline: 'Switch to Clean Tracking',
      valueBullets: [
        'Free calculators, 327 foods & 162 exercises ($0)',
        'Pro unlocks full tracking, workouts & 7-day menus',
        'Works on phone, tablet & laptop ($9.99/mo)',
      ],
      hashtags: ['calorietracking', 'adfree', 'fitsforge', 'fitnessapp', 'macros'],
    });
  }

  if (privacyGuide) {
    presets.push({
      slug: privacyGuide.slug,
      title: 'Private Fitness Tracking Without Data Selling',
      hookKicker: 'PRIVACY-FIRST FITNESS',
      hookTitle: 'Your Health Data Should Not Be Sold to Ad Networks',
      highlightPills: ['No Ad Trackers', 'JSON Export Anytime', 'Private Cloud Sync'],
      leftColumn: 'FitsForge',
      rightColumn: 'Free Ad Apps',
      rows: [
        {
          feature: 'Ad-Network Monetization',
          leftText: 'Zero Ad Brokers',
          rightText: 'Monetizes Attention',
        },
        {
          feature: 'Data Ownership',
          leftText: 'Full JSON Export',
          rightText: 'Locked Inside App',
        },
        {
          feature: 'Homestyle & Global Foods',
          leftText: '327 Cooked Weights',
          rightText: 'Barcode-Only Bias',
        },
        {
          feature: 'All-in-One Pro Price',
          leftText: '$9.99/mo Cancel Anytime',
          rightText: '$19.99+/mo Premium',
        },
      ],
      callout: 'Transparent $9.99/mo Pro model — you are the customer, never the product.',
      ctaUrl: `https://www.fitsforge.com/guides/${privacyGuide.slug}`,
      ctaHeadline: 'Own Your Fitness Data',
      valueBullets: [
        'Private per-account storage with full JSON export',
        'Custom home & gym workouts + 7-day meal plans',
        'Try calculators free at fitsforge.com ($0)',
      ],
      hashtags: ['privacyfirst', 'fitnesstech', 'fitsforge', 'workouttracker', 'nutrition'],
    });
  }

  return presets;
}

/**
 * Mulberry32 deterministic PRNG so permutations are identical across machines and dates.
 */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  const rand = mulberry32(seed);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = copy[i];
    const swap = copy[j];
    if (tmp !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = tmp;
    }
  }
  return copy;
}

export function getAllExercises(): Exercise[] {
  return exercisesData as Exercise[];
}

export function getAllFoods(): FoodItem[] {
  return foodsData as FoodItem[];
}

/**
 * Curated spotlight-worthy foods (>= 8g protein or high-interest staples) ordered deterministically.
 */
export function getSpotlightFoods(): FoodItem[] {
  const all = getAllFoods();
  const curated = all.filter((f) => f.calories >= 50 && (f.proteinG >= 10 || f.fiberG >= 5));
  return curated.length > 0 ? curated : all;
}

export function getTopicsForFormat(format: VideoFormat): TopicEntry[] {
  switch (format) {
    case 'exercise_form':
      return deterministicShuffle(getAllExercises(), 202601).map((ex) => ({
        format,
        slug: ex.slug,
        title: ex.name,
      }));
    case 'food_spotlight':
      return deterministicShuffle(getSpotlightFoods(), 202602).map((food) => ({
        format,
        slug: food.id,
        title: food.name,
      }));
    case 'food_battle':
      return deterministicShuffle(FOOD_BATTLE_PAIRS, 202603).map((pair) => ({
        format,
        slug: pair.slug,
        title: pair.title,
      }));
    case 'goal_blueprint':
      return deterministicShuffle(GOAL_BLUEPRINT_PRESETS, 202604).map((preset) => ({
        format,
        slug: preset.slug,
        title: preset.title,
      }));
    case 'fitsforge_promo':
      return getPromoPresets().map((promo) => ({
        format,
        slug: promo.slug,
        title: promo.title,
      }));
  }
}

export function parseUtcDateDays(dateStr: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error(`Invalid date "${dateStr}". Expected YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcMs = Date.UTC(year, month - 1, day);
  if (!Number.isFinite(utcMs)) {
    throw new Error(`Invalid calendar date "${dateStr}".`);
  }
  return Math.floor(utcMs / 86_400_000);
}

export function formatUtcDate(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function formatUtcHour(date: Date = new Date()): number {
  return date.getUTCHours();
}

export function selectDailyTopic(
  options: {
    date?: string;
    hour?: number;
    runNumber?: number;
    epochDate?: string;
    format?: VideoFormat;
    slug?: string;
    index?: number;
  } = {},
): DailySelection {
  const date = options.date ?? formatUtcDate();
  const epochDate = options.epochDate ?? DEFAULT_EPOCH_DATE;
  const rawDays = parseUtcDateDays(date) - parseUtcDateDays(epochDate);
  const absDays = rawDays >= 0 ? rawDays : Math.abs(rawDays);

  let normalizedHour: number | undefined;
  let dayIndex: number;
  if (options.runNumber !== undefined) {
    if (!Number.isInteger(options.runNumber) || options.runNumber < 0) {
      throw new Error(`Invalid runNumber "${options.runNumber}". Expected non-negative integer.`);
    }
    normalizedHour = options.hour;
    dayIndex = options.index ?? options.runNumber;
  } else if (options.hour !== undefined) {
    if (!Number.isInteger(options.hour) || options.hour < 0 || options.hour > 23) {
      throw new Error(`Invalid hour "${options.hour}". Expected integer 0-23.`);
    }
    normalizedHour = options.hour;
    dayIndex = options.index ?? absDays * 24 + normalizedHour;
  } else {
    dayIndex = options.index ?? absDays;
  }

  const format: VideoFormat =
    options.format ??
    FORMAT_ROTATION[
      ((dayIndex % FORMAT_ROTATION.length) + FORMAT_ROTATION.length) % FORMAT_ROTATION.length
    ]!;

  const topics = getTopicsForFormat(format);
  if (topics.length === 0) {
    throw new Error(`No topics available for format "${format}".`);
  }

  if (options.slug) {
    const matched = topics.find((t) => t.slug === options.slug);
    if (!matched) {
      throw new Error(`Topic slug "${options.slug}" not found in format "${format}".`);
    }
    return { date, hour: normalizedHour, runNumber: options.runNumber, dayIndex, topic: matched };
  }

  // When rotating naturally without an explicit format override, advance within the format's cycle.
  const cycleIndex =
    options.format !== undefined ? dayIndex : Math.floor(dayIndex / FORMAT_ROTATION.length);
  const selected = topics[((cycleIndex % topics.length) + topics.length) % topics.length]!;
  return { date, hour: normalizedHour, runNumber: options.runNumber, dayIndex, topic: selected };
}

export function findCustomMusicFiles(
  musicDir = path.resolve(process.cwd(), 'social/assets/music'),
): string[] {
  if (!fs.existsSync(musicDir)) {
    return [];
  }
  const exts = new Set(['.mp3', '.wav', '.m4a', '.ogg', '.aac']);
  return fs
    .readdirSync(musicDir)
    .filter((file) => exts.has(path.extname(file).toLowerCase()))
    .sort()
    .map((file) => path.join(musicDir, file));
}
