import fs from 'fs';
import path from 'path';
import type {
  BlogCategory,
  BlogTopic,
  ConversionAngle,
  SearchIntent,
} from '../../lib/blog/schema';

interface FoodEntry {
  id: string;
  name: string;
  category: string;
  region: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  dietTags: string[];
  allergens: string[];
}

interface ExerciseEntry {
  slug: string;
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: string;
  difficulty: string;
  category: string;
}

const ROOT = process.cwd();
const foods = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'foods.json'), 'utf8'),
) as FoodEntry[];
const exercises = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'exercises.json'), 'utf8'),
) as ExerciseEntry[];

const VALID_GUIDE_SLUGS = [
  'homestyle-food-calorie-tracker',
  'everyday-staple-foods-macro-guide',
  'high-protein-vegetarian-vegan-eggetarian-meal-plan',
  'halal-meal-plan-for-muscle-gain',
  'keto-low-carb-meal-plan',
  'upper-lower-vs-push-pull-legs',
  '4-day-workout-split-guide',
  'best-workout-split-for-beginners',
  'private-offline-fitness-tracker-no-data-selling',
  'best-ad-free-myfitnesspal-alternative',
  'push-pull-legs-workout-plan',
];

function slugify(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
    .replace(/-+$/, '');
}

function clampTitle(raw: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  return clean.length <= 118 ? clean : `${clean.slice(0, 115).trimEnd()}...`;
}

function pickFoodsByTag(tag?: string, limit = 4, offset = 0): string[] {
  const filtered = tag ? foods.filter((f) => f.dietTags.includes(tag)) : foods;
  const pool = filtered.length >= limit ? filtered : foods;
  const out: string[] = [];
  for (let i = 0; i < Math.min(limit, pool.length); i += 1) {
    out.push(pool[(offset + i) % pool.length]!.id);
  }
  return out;
}

function pickExercisesByMuscle(muscle?: string, limit = 4, offset = 0): string[] {
  const filtered = muscle
    ? exercises.filter((e) => e.primaryMuscle.toLowerCase() === muscle.toLowerCase())
    : exercises;
  const pool = filtered.length >= limit ? filtered : exercises;
  const out: string[] = [];
  for (let i = 0; i < Math.min(limit, pool.length); i += 1) {
    out.push(pool[(offset + i) % pool.length]!.slug);
  }
  return out;
}

function cleanFoodName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

const topics: BlogTopic[] = [];
const usedSlugs = new Set<string>();
const usedTitles = new Set<string>();
const usedKeywords = new Set<string>();

interface TopicDraft {
  slug?: string;
  title: string;
  targetKeyword: string;
  secondaryKeywords?: string[];
  category: BlogCategory;
  cluster: string;
  searchIntent?: SearchIntent;
  conversionAngle: ConversionAngle;
  priority?: 1 | 2 | 3;
  calculatorLink: string;
  relatedFoodIds?: string[];
  relatedExerciseSlugs?: string[];
  relatedGuideSlugs?: string[];
  status?: 'queued' | 'published' | 'draft';
}

function addTopic(draft: TopicDraft): boolean {
  const title = clampTitle(draft.title);
  const slug = slugify(draft.slug ?? draft.title);
  const kw = draft.targetKeyword.toLowerCase().trim();
  if (slug.length < 6 || title.length < 12 || kw.length < 3) return false;
  if (usedSlugs.has(slug) || usedTitles.has(title.toLowerCase()) || usedKeywords.has(kw)) {
    return false;
  }
  usedSlugs.add(slug);
  usedTitles.add(title.toLowerCase());
  usedKeywords.add(kw);

  const secondary = (draft.secondaryKeywords ?? [
    `${draft.targetKeyword} guide`,
    `${draft.targetKeyword} calories macros`,
  ]).slice(0, 6);

  const relatedGuides = (draft.relatedGuideSlugs ?? [VALID_GUIDE_SLUGS[0]!]).filter((g) =>
    VALID_GUIDE_SLUGS.includes(g),
  );

  topics.push({
    id: topics.length + 1,
    slug,
    title,
    targetKeyword: draft.targetKeyword.trim(),
    secondaryKeywords: secondary,
    category: draft.category,
    cluster: draft.cluster,
    searchIntent: draft.searchIntent ?? 'informational',
    conversionAngle: draft.conversionAngle,
    priority: draft.priority ?? 2,
    calculatorLink: draft.calculatorLink,
    relatedFoodIds: draft.relatedFoodIds ?? pickFoodsByTag('omnivore', 4, topics.length),
    relatedExerciseSlugs:
      draft.relatedExerciseSlugs ?? pickExercisesByMuscle(undefined, 4, topics.length),
    relatedGuideSlugs: relatedGuides.length > 0 ? relatedGuides : [VALID_GUIDE_SLUGS[0]!],
    status: draft.status ?? 'queued',
  });
  return true;
}

// =====================================================================
// 5 FLAGSHIP PUBLISHED POSTS (Written directly in content/blog/posts/)
// =====================================================================
addTopic({
  slug: 'calorie-deficit-fat-loss-complete-guide',
  title: 'Complete Calorie Deficit Guide for Sustainable Fat Loss (Without Losing Muscle)',
  targetKeyword: 'calorie deficit guide for fat loss',
  secondaryKeywords: [
    'how to calculate calorie deficit',
    'lose fat without losing muscle',
    'safe weekly weight loss rate',
    'mifflin st jeor calorie deficit',
  ],
  category: 'fat-loss',
  cluster: 'Calorie Deficit Fundamentals',
  searchIntent: 'informational',
  conversionAngle: 'deficit-plan',
  priority: 1,
  calculatorLink: '/calculators/tdee',
  relatedFoodIds: [
    'us-chicken-breast-grilled',
    'eur-skyr-plain',
    'us-tuna-canned-water',
    'glb-egg-whites-4',
    'ind-soya-chunks',
    'us-shrimp-grilled',
  ],
  relatedExerciseSlugs: [
    'barbell-back-squat',
    'barbell-bench-press',
    'barbell-romanian-deadlift',
    'single-arm-dumbbell-row',
  ],
  relatedGuideSlugs: ['homestyle-food-calorie-tracker', 'everyday-staple-foods-macro-guide'],
  status: 'published',
});

addTopic({
  slug: 'high-protein-foods-for-muscle-gain-and-fat-loss',
  title: 'High-Protein Foods Ranked by Protein per Calorie (Omnivore, Veg, Vegan & Halal)',
  targetKeyword: 'high protein foods ranked by protein per calorie',
  secondaryKeywords: [
    'leanest protein foods',
    'high protein vegetarian foods',
    'high protein vegan foods list',
    'best protein foods for fat loss',
  ],
  category: 'protein-nutrition',
  cluster: 'Protein Sources & Rankings',
  searchIntent: 'informational',
  conversionAngle: 'protein-tracker',
  priority: 1,
  calculatorLink: '/calculators/protein',
  relatedFoodIds: [
    'glb-whey-scoop',
    'us-tuna-canned-water',
    'uk-smoked-haddock',
    'us-shrimp-grilled',
    'eur-skyr-plain',
    'ind-soya-chunks',
    'glb-pea-protein',
    'glb-tempeh',
  ],
  relatedExerciseSlugs: ['barbell-bench-press', 'barbell-back-squat', 'goblet-squat'],
  relatedGuideSlugs: [
    'high-protein-vegetarian-vegan-eggetarian-meal-plan',
    'halal-meal-plan-for-muscle-gain',
  ],
  status: 'published',
});

addTopic({
  slug: '7-day-high-protein-meal-plan-budget-fat-loss',
  title: '7-Day High-Protein Meal Plan for Fat Loss (1,800 kcal, 150g+ Protein & Grocery List)',
  targetKeyword: '7 day high protein meal plan for fat loss',
  secondaryKeywords: [
    '1800 calorie high protein meal plan',
    'budget fat loss meal plan',
    'weekly high protein grocery list',
    'high protein meal prep menu',
  ],
  category: 'meal-plans',
  cluster: 'Fat Loss Meal Plans',
  searchIntent: 'commercial',
  conversionAngle: 'meal-planner',
  priority: 1,
  calculatorLink: '/calculators/macro',
  relatedFoodIds: [
    'us-chicken-breast-grilled',
    'eur-skyr-plain',
    'us-tuna-canned-water',
    'us-turkey-breast',
    'us-shrimp-grilled',
    'ind-soya-chunks',
    'eur-greek-yogurt-0',
    'glb-whey-scoop',
  ],
  relatedExerciseSlugs: ['goblet-squat', 'single-arm-dumbbell-row', 'forearm-plank'],
  relatedGuideSlugs: ['homestyle-food-calorie-tracker', 'everyday-staple-foods-macro-guide'],
  status: 'published',
});

addTopic({
  slug: 'complete-workout-split-guide-home-and-gym',
  title: 'Complete Weekly Workout Split Guide (2, 3, 4, 5 & 6 Days — Home & Gym)',
  targetKeyword: 'complete weekly workout split guide',
  secondaryKeywords: [
    'full body vs upper lower vs push pull legs',
    'home dumbbell workout split',
    'best workout split by days per week',
    'progressive overload double progression',
  ],
  category: 'workouts',
  cluster: 'Workout Splits & Programming',
  searchIntent: 'informational',
  conversionAngle: 'workout-generator',
  priority: 1,
  calculatorLink: '/exercises',
  relatedFoodIds: ['us-chicken-breast-grilled', 'glb-whey-scoop', 'eur-skyr-plain'],
  relatedExerciseSlugs: [
    'barbell-back-squat',
    'barbell-bench-press',
    'barbell-romanian-deadlift',
    'barbell-bent-over-row',
    'goblet-squat',
    'dumbbell-bulgarian-split-squat',
    'single-arm-dumbbell-row',
    'barbell-hip-thrust',
  ],
  relatedGuideSlugs: [
    'upper-lower-vs-push-pull-legs',
    '4-day-workout-split-guide',
    'best-workout-split-for-beginners',
    'push-pull-legs-workout-plan',
  ],
  status: 'published',
});

addTopic({
  slug: 'body-recomposition-lose-fat-build-muscle-guide',
  title: 'Body Recomposition Guide: How to Lose Fat and Build Muscle at the Same Time',
  targetKeyword: 'body recomposition guide lose fat build muscle',
  secondaryKeywords: [
    'body recomposition macros and calories',
    'how to track body recomposition',
    'lose belly fat while gaining muscle',
    'skinny fat recomposition plan',
  ],
  category: 'muscle-gain',
  cluster: 'Body Recomposition',
  searchIntent: 'informational',
  conversionAngle: 'consistency-reports',
  priority: 1,
  calculatorLink: '/calculators/macro',
  relatedFoodIds: [
    'us-chicken-breast-grilled',
    'us-sirloin-steak',
    'eur-skyr-plain',
    'us-turkey-egg-scramble',
    'ind-soya-chunks',
    'us-tofu-edamame-quinoa',
  ],
  relatedExerciseSlugs: [
    'barbell-back-squat',
    'incline-dumbbell-press',
    'barbell-romanian-deadlift',
    'barbell-hip-thrust',
    'dumbbell-lateral-raise',
  ],
  relatedGuideSlugs: ['4-day-workout-split-guide', 'everyday-staple-foods-macro-guide'],
  status: 'published',
});

// =====================================================================
// CLUSTER 1: FAT LOSS & CALORIE DEFICIT (~135 topics)
// =====================================================================
const fatLossAudiences = [
  'Beginners',
  'Busy Office Workers',
  'Women Over 30',
  'Men Over 30',
  'People Over 40',
  'Vegetarians',
  'Vegans',
  'Shift Workers',
  'College Students',
  'New Parents',
  'Runners Who Lift',
  'Former Athletes',
];
for (const aud of fatLossAudiences) {
  addTopic({
    title: `Sustainable Fat Loss Guide for ${aud}: Calories, Protein & Weekly Routine`,
    targetKeyword: `fat loss guide for ${aud.toLowerCase()}`,
    category: 'fat-loss',
    cluster: 'Audience Fat Loss Plans',
    conversionAngle: 'deficit-plan',
    priority: 2,
    calculatorLink: '/calculators/tdee',
    relatedGuideSlugs: ['homestyle-food-calorie-tracker'],
  });
}

const calorieLevels = [1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400];
for (const kcal of calorieLevels) {
  addTopic({
    title: `${kcal.toLocaleString()} Calorie Deficit Day: Who It Fits, Macro Split & Hunger Control`,
    targetKeyword: `${kcal} calorie diet macros fat loss`,
    category: 'fat-loss',
    cluster: 'Calorie Targets',
    conversionAngle: 'deficit-plan',
    priority: kcal >= 1400 && kcal <= 2100 ? 1 : 2,
    calculatorLink: '/calculators/tdee',
    relatedGuideSlugs: ['everyday-staple-foods-macro-guide'],
  });
}

const fatLossTopics = [
  'Why You Stopped Losing Weight in a Calorie Deficit (11 Fixes That Work)',
  'How to Break a Weight Loss Plateau Without Dropping Calories Lower',
  'Diet Breaks Explained: When to Eat at Maintenance During a Long Cut',
  'Refeed Days vs Cheat Meals: Science, Leptin, Glycogen & Fat Loss Math',
  'Reverse Dieting After Fat Loss: How to Keep Weight Off Permanently',
  'How Fast Should You Lose Weight? 0.5% vs 1% Body Weight per Week',
  'How to Lose Belly Fat & Visceral Fat: What Evidence Actually Shows',
  'NEAT (Non-Exercise Activity Thermogenesis): The Hidden Fat-Loss Lever',
  '10,000 Steps vs 7,000 Steps vs Cardio: Best Activity Goal for Fat Loss',
  'Walking on an Incline vs Running for Fat Loss and Muscle Retention',
  'HIIT vs Zone 2 Steady-State Cardio During a Calorie Deficit',
  'Why You Gain 2–4 lb Overnight After a Salty Meal (Water Weight Explained)',
  'How to Lose Fat Without Counting Calories Every Weekend',
  'The 80/20 Rule for Fat Loss: Flexible Dieting That Survives Social Life',
  'How Cooking Oil, Butter & Ghee Secretly Add 400+ Calories a Day',
  'Liquid Calories That Stall Fat Loss (Coffees, Juices, Smoothies & Sauces)',
  'How Alcohol Affects Fat Loss, Muscle Recovery, Sleep & Weekend Calories',
  'Metabolic Adaptation Explained: Why Your TDEE Drops While Dieting',
  'Adaptive TDEE vs Static Calculators: How to Adjust Calories Using Trends',
  'High-Volume Low-Calorie Foods That Keep You Full on a Deficit',
  'Fiber for Fat Loss: Why Hitting 25–35g Daily Cuts Cravings Fast',
  'Protein-Sparing Strategies for Aggressive Short-Term Cuts (Mini-Cuts)',
  'How to Run a 4-Week Mini-Cut Between Muscle-Building Phases',
  'How to Cut Fat After Vacation or Holidays Without Crash Dieting',
  'How to Eat at Restaurants and Still Hit Your Fat-Loss Deficit',
  'Fat Loss Without Losing Strength: Lifting Intensity Rules on a Cut',
  'Should You Cut or Bulk First? Decision Framework by Body Fat Percentage',
  'Skinny-Fat Fix: Cut, Bulk, or Recomp? Clear 90-Day Roadmap',
  'Why Cardio Alone Rarely Gives You the Lean Look You Want',
  'How Poor Sleep Increases Hunger Hormones and Stalls Fat Loss',
  'Stress, Cortisol & Water Retention: Why Scale Weight Spikes on Hard Weeks',
  'Hunger Scale Training: How to Tell Real Hunger from Habitual Snacking',
  'Evening Snacking Fixes: High-Protein Low-Calorie Nighttime Meals',
  'Sugar Cravings on a Diet: Practical Swaps That Keep Adherence High',
  'Zero-Calorie Sweeteners & Diet Soda During Fat Loss: What Studies Show',
  'Intermittent Fasting vs 4 Regular Meals for Fat Loss: Honest Comparison',
  'Morning Workouts vs Evening Workouts for Fat Loss Consistency',
  'How to Lose 5 kg (11 lb) Safely: Week-by-Week Calorie & Step Plan',
  'How to Lose 10 kg (22 lb) Without Rebounding: 16–24 Week Blueprint',
  'How to Lose 15 kg (33 lb) Sustainably: Phased Cut & Maintenance Plan',
  'How to Lose 20 kg (44 lb): Long-Term Deficit, Lifting & Recovery Strategy',
  'Post-Weight-Loss Maintenance: Exact Habits of People Who Keep It Off',
  'Why Crash Diets Backfire: Lean Mass Loss, Fatigue & Rapid Regain',
  'Food Weighing Myths: Do You Need a Kitchen Scale Forever?',
  'Raw vs Cooked Food Weight Mistakes That Ruin Calorie Accuracy',
  'How Menstrual Cycle Water Retention Masks True Fat Loss on the Scale',
  'Estimating Restaurant & Takeout Calories Without Obsessing',
  'Low-Carb vs Low-Fat for Fat Loss: What Randomized Trials Actually Find',
  'Ketogenic Diet for Fat Loss: Pros, Cons, Electrolytes & Sustainability',
  'Portion Control Without Starving: The High-Protein Plate Formula',
];
for (const title of fatLossTopics) {
  addTopic({
    title,
    targetKeyword: title.split(':')[0]!.toLowerCase(),
    category: 'fat-loss',
    cluster: 'Fat Loss Strategy',
    conversionAngle: 'deficit-plan',
    priority: 1,
    calculatorLink: '/calculators/tdee',
    relatedGuideSlugs: ['homestyle-food-calorie-tracker'],
  });
}

// Body-weight specific fat-loss calorie plans (55 kg to 120 kg)
for (const kg of [55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120]) {
  const lb = Math.round(kg * 2.20462);
  addTopic({
    title: `Fat Loss Calorie & Protein Targets at ${kg} kg (${lb} lb): Step-by-Step Deficit Guide`,
    targetKeyword: `calorie deficit for ${kg} kg ${lb} lb fat loss`,
    category: 'fat-loss',
    cluster: 'Bodyweight Deficit Guides',
    conversionAngle: 'deficit-plan',
    priority: 3,
    calculatorLink: '/calculators/tdee',
  });
  addTopic({
    title: `How Long Does It Take to Lose 10% Body Weight From ${kg} kg (${lb} lb)?`,
    targetKeyword: `time to lose 10 percent body weight ${kg} kg`,
    category: 'fat-loss',
    cluster: 'Goal Timeline Guides',
    conversionAngle: 'consistency-reports',
    priority: 3,
    calculatorLink: '/calculators/tdee',
  });
}

// Regional cuisine fat-loss guides
const fatLossCuisines = [
  'Indian Homestyle Meals',
  'Mediterranean Cuisine',
  'East Asian Rice & Noodle Bowls',
  'Mexican Tacos & Grain Bowls',
  'Middle Eastern Mezze & Grills',
  'British Comfort Food',
  'American Diner & Fast-Casual Food',
  'Italian Pasta & Flatbreads',
  'Japanese Bento & Sushi',
  'Thai Curries & Stir-Fries',
  'South Asian Vegetarian Plates',
  'Plant-Based Whole Food Cooking',
];
for (const cuisine of fatLossCuisines) {
  addTopic({
    title: `How to Lose Fat Eating ${cuisine} (Portion & Swap Guide)`,
    targetKeyword: `lose fat eating ${cuisine.toLowerCase()}`,
    category: 'fat-loss',
    cluster: 'Global Cuisine Fat Loss',
    conversionAngle: 'food-database',
    priority: 2,
    calculatorLink: '/foods',
  });
}

// Fat loss myths & fixes
const fatLossMyths = [
  'Do Carbs at Night Cause Weight Gain? Evidence Review',
  'Spot Reduction Myth: Why Ab Workouts Alone Do Not Burn Belly Fat',
  'Does Eating Every 3 Hours Really Boost Metabolism?',
  'Fat Burners & Detox Teas vs Real Calorie Deficit Math',
  'Starvation Mode Fact vs Fiction: What Actually Happens Under 1,200 kcal',
  'Does Sweating More Mean You Burned More Body Fat?',
  'Morning Lemon Water & Apple Cider Vinegar for Fat Loss: Reality Check',
  'Why Muscle Doesn’t Turn Into Fat (And How Recomp Actually Works)',
  'Gluten-Free & Dairy-Free Diets: Do They Actually Cause Fat Loss?',
  'Organic vs Regular Foods for Weight Loss Calories & Macros',
  'Cheat Day Damage Control: How One 4,000-Calorie Day Affects a Whole Week',
  'Best Low-Calorie Condiments, Dressings & Sauces That Add Flavor Safely',
  'Low-Calorie High-Protein Breakfasts That Curb Mid-Morning Cravings',
  'High-Satiety Work Lunches Under 500 Calories & 35g+ Protein',
  'Quick High-Protein Dinners Under 550 Calories in 20 Minutes',
  'Smart Travel Fat Loss: Airports, Hotels & Long Road Trips',
  'How to Stay in a Deficit During Festive Seasons & Family Dinners',
  'Fat Loss Tracker Checklist: 5 Numbers Worth Watching Every Week',
];
for (const title of fatLossMyths) {
  addTopic({
    title,
    targetKeyword: title.split(':')[0]!.replace(/\?/, '').toLowerCase(),
    category: 'fat-loss',
    cluster: 'Myths & Practical Fixes',
    conversionAngle: 'deficit-plan',
    priority: 2,
    calculatorLink: '/calculators/tdee',
  });
}

// =====================================================================
// CLUSTER 2: MUSCLE GAIN & BODY RECOMPOSITION (~130 topics)
// =====================================================================
const muscleCoreTopics = [
  'Lean Bulking Complete Guide: Surplus Size, Macros & Fat-Gain Ceiling',
  'Dirty Bulk vs Lean Bulk: Why +250 kcal Beats +700 kcal Every Time',
  'Progressive Overload Explained: 6 Proven Ways to Keep Building Muscle',
  'Double Progression Method: The Simplest Rep & Weight Rule in Lifting',
  'Training Volume Landmarks (MEV, MAV, MRV): Finding Your Weekly Set Sweet Spot',
  'Reps in Reserve (RIR) vs Training to Failure for Hypertrophy',
  'Hypertrophy Rep Ranges: Do 5, 10, or 20 Reps Build More Muscle?',
  'Rest Periods Between Sets: 60 Seconds vs 2–3 Minutes for Muscle Growth',
  'How Fast Can Natural Lifters Build Muscle? Year 1 to Year 4 Expectations',
  'Mechanical Tension vs Metabolic Stress vs Muscle Damage Explained',
  'Time Under Tension & Tempo Lifting: Controlled Eccentrics That Work',
  'Mind-Muscle Connection: When Internal Focus Helps Hypertrophy',
  'How Much Carbs Do You Need to Fuel Heavy Lifting & Muscle Gain?',
  'Intra-Workout & Post-Workout Nutrition: Does the Anabolic Window Matter?',
  'Pre-Workout Meal Timing & Macro Guide for Peak Gym Performance',
  'Post-Workout Protein & Carb Replenishment for Faster Recovery',
  'Hardgainer Muscle Gain Guide: High-Calorie Whole-Food Strategies',
  'How to Build Muscle After Age 40: Joint-Friendly Volume & Protein Rules',
  'Women’s Muscle Building Guide: Toning Myths, Lifting Heavy & Calories',
  'Beginner Gains Explained: How to Maximize Your First 12 Months',
  'Intermediate Lifting Plateau Fixes: Periodization & Exercise Rotation',
  'Deload Weeks Explained: When and How to Reduce Fatigue Without Losing Gains',
  'Creatine Monohydrate Guide: Dosing, Water Weight, Timing & Safety',
  'Caffeine & Pre-Workout Supplements: Evidence-Based Dosing & Tolerance',
  'Sleep & Muscle Hypertrophy: Why 6 Hours Costs You Real Growth',
  'Alcohol & Muscle Protein Synthesis: What Happens After a Night Out',
  'Cardio & Lifting Interference Effect: How to Stay Fit While Bulking',
  'Compound vs Isolation Exercises: Optimal Ratio in Every Workout',
  'Free Weights vs Machines vs Cables for Hypertrophy',
  'Unilateral Training Benefits: Fixing Left-Right Strength Imbalances',
  'Lengthened Partials & Full Range of Motion: What Recent Studies Show',
  'Supersets, Drop Sets & Myo-Reps: Time-Saving Hypertrophy Techniques',
  'How to Transition Smoothly From a Bulk to a Cut',
  'Mini-Bulks vs Long Off-Seasons: Choosing Your Mass-Building Timeline',
  'Calorie Surplus Math for Tall Lifters vs Shorter Lifters',
  'Vegetarian Lean Bulking Blueprint: Calorie-Dense High-Protein Staples',
  'Vegan Muscle Gain Blueprint: Leucine, Calories & Whole-Food Meals',
  'Halal Lean Bulking Macro Framework With Global Everyday Foods',
  'How to Gain 5 kg (11 lb) of Lean Mass Responsibly Over 6–12 Months',
  'Tracking Muscle Gain Without Guessing: Measurements, Lifts & Trend Lines',
  'Why Soreness (DOMS) Is a Poor Metric for Workout Effectiveness',
  'How to Build Muscle With Only Dumbbells at Home',
  'Can You Build Muscle Using Bodyweight Exercises Alone?',
  'Kettlebell Hypertrophy & Strength Conditioning Guide',
  'Resistance Band Muscle Growth: How to Keep Tension High',
  'Grip Strength & Forearm Development: Simple Additions to Pull Days',
  'Neck, Traps & Upper Back Thickness Guide for Balanced Posture',
  'How to Design a Strength Peaking Block After a Hypertrophy Phase',
  'Powerbuilding Guide: Combining Heavy Compound Lifts With Hypertrophy',
  'Periodization Simplified: Linear vs Undulating Progression',
];
for (const title of muscleCoreTopics) {
  addTopic({
    title,
    targetKeyword: title.split(':')[0]!.toLowerCase(),
    category: 'muscle-gain',
    cluster: 'Hypertrophy & Lean Bulking',
    conversionAngle: 'muscle-builder',
    priority: 1,
    calculatorLink: '/calculators/macro',
    relatedGuideSlugs: ['upper-lower-vs-push-pull-legs', '4-day-workout-split-guide'],
  });
}

// Muscle-group specific hypertrophy deep dives (12 groups × 6 angles = 72 topics)
const muscleGroups = [
  'Chest',
  'Back',
  'Shoulders',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Biceps',
  'Triceps',
  'Core',
  'Full Body',
  'Forearms',
];
const muscleAngles = [
  { sfx: 'Hypertrophy Guide: Weekly Sets, Rep Ranges & Best Exercise Order', kw: 'hypertrophy guide weekly sets' },
  { sfx: 'Workout at Home (Dumbbells & Bodyweight Only)', kw: 'home workout dumbbells bodyweight' },
  { sfx: 'Common Training Mistakes Keeping Your Growth Stuck', kw: 'training mistakes' },
  { sfx: 'Gym Specialization Block: 8-Week Volume & Recovery Plan', kw: 'specialization workout plan' },
  { sfx: 'Joint-Friendly Exercise Swaps for Lifters With Discomfort', kw: 'joint friendly exercise swaps' },
  { sfx: 'Strength & Size Progression Benchmarks by Experience Level', kw: 'strength progression benchmarks' },
];
for (const muscle of muscleGroups) {
  for (const ang of muscleAngles) {
    addTopic({
      title: `${muscle} ${ang.sfx}`,
      targetKeyword: `${muscle.toLowerCase()} ${ang.kw}`,
      category: 'muscle-gain',
      cluster: `${muscle} Growth`,
      conversionAngle: 'workout-generator',
      priority: 2,
      calculatorLink: `/exercises/muscle/${slugify(muscle)}`,
      relatedExerciseSlugs: pickExercisesByMuscle(muscle, 5),
      relatedGuideSlugs: ['4-day-workout-split-guide'],
    });
  }
}

// Surplus calories
for (const kcal of [2400, 2600, 2800, 3000, 3200, 3400, 3600, 3800]) {
  addTopic({
    title: `${kcal.toLocaleString()} Calorie Lean Bulk Guide: Macro Ratios & Easy Whole-Food Meals`,
    targetKeyword: `${kcal} calorie lean bulk macros`,
    category: 'muscle-gain',
    cluster: 'Bulk Calorie Targets',
    conversionAngle: 'muscle-builder',
    priority: 3,
    calculatorLink: '/calculators/macro',
  });
}

// =====================================================================
// CLUSTER 3: PROTEIN & MACRO NUTRITION (~135 topics)
// =====================================================================
const proteinWeights = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120];
for (const kg of proteinWeights) {
  const lb = Math.round(kg * 2.20462);
  addTopic({
    title: `How Much Protein Do You Need at ${kg} kg (${lb} lb)? Fat Loss vs Muscle Gain`,
    targetKeyword: `daily protein target ${kg} kg ${lb} lb`,
    category: 'protein-nutrition',
    cluster: 'Daily Protein Targets',
    conversionAngle: 'protein-tracker',
    priority: 3,
    calculatorLink: '/calculators/protein',
  });
}

const proteinTargetsG = [80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 200];
for (const g of proteinTargetsG) {
  addTopic({
    title: `How to Hit ${g}g of Protein a Day Easily (Real Meals, No Weird Diets)`,
    targetKeyword: `how to eat ${g}g protein a day`,
    category: 'protein-nutrition',
    cluster: 'Protein Gram Templates',
    conversionAngle: 'protein-tracker',
    priority: g >= 100 && g <= 180 ? 1 : 2,
    calculatorLink: '/calculators/protein',
  });
}

const macroNutritionTopics = [
  'Protein Timing Explained: 3 vs 4 vs 5 Protein Feedings per Day',
  'Leucine Threshold Guide: How Much Protein per Meal Triggers Muscle Growth',
  'Whey Isolate vs Whey Concentrate vs Casein: Best Protein Powder Guide',
  'Pea Protein vs Soy Protein vs Whey for Hypertrophy and Digestion',
  'Collagen Peptides vs Whey Protein: What Collagen Can and Cannot Build',
  'Are High-Protein Diets Safe for Healthy Kidneys? Research Review',
  'Complete vs Incomplete Proteins: Do Vegetarians Need Food Combining?',
  'Plant Protein Digestibility (PDCAAS & DIAAS) Made Simple',
  'High-Protein Breakfast Ideas Over 30g Protein (Sweet & Savory)',
  'High-Protein Work Snacks Under 200 Calories (Portable & Filling)',
  'High-Protein Desserts That Actually Fit Your Daily Macros',
  'High-Protein Soups, Stews & One-Pot Dinners for Busy Nights',
  'High-Protein Low-Carb Foods for Ketogenic & Cutting Phases',
  'High-Protein Low-Fat Foods for Lean Macro Precision',
  'High-Protein Dairy Options Compared: Skyr, Greek Yogurt, Quark & Cottage Cheese',
  'High-Protein Egg & Egg White Meal Ideas Beyond Plain Boiled Eggs',
  'High-Protein Fish & Seafood Guide: Omega-3s vs Lean White Fish',
  'High-Protein Legumes, Lentils & Beans: Calories, Carbs & Fiber Math',
  'Soya Chunks (TVP) Complete Guide: Cooking, Macros & Myth Busting',
  'Paneer vs Tofu vs Tempeh: Protein, Calories & Fat Compared',
  'Macronutrient Ratios Explained: 40/30/30 vs High-Carb vs Low-Carb',
  'Carb Cycling for Lifters: Training Days vs Rest Days Macro Math',
  'Healthy Dietary Fats Guide: Minimum Fat Intake for Hormone Health',
  'Omega-3 EPA & DHA Guide: Fatty Fish Portions vs Supplements',
  'Saturated Fat vs Unsaturated Fat: Practical Everyday Kitchen Swaps',
  'Glycemic Index vs Glycemic Load: Does It Matter for Active People?',
  'Soluble vs Insoluble Fiber: Gut Health, Satiety & Daily Targets',
  'How to Hit 30g of Fiber Daily Without Bloating or GI Distress',
  'Iron Deficiency in Athletes & Vegetarians: Food Sources & Vitamin C Pairing',
  'Calcium Without Dairy: Top Plant & Fortified Foods for Bone Strength',
  'Potassium vs Sodium Balance: Electrolytes for Energy & Performance',
  'Vitamin C Whole-Food Guide: Beyond Oranges for Recovery & Iron Absorption',
  'Magnesium, Zinc & Vitamin D for Active Adults: Food First Framework',
  'Sodium Intake for Lifters & Heavy Sweaters: Why Too Low Hurts Pumps',
  'Hydration Math: How Much Water Do You Actually Need Based on Training?',
  'Nutrient Density Explained: Getting Maximum Micronutrients per 100 kcal',
  'Ultra-Processed Foods vs Convenient High-Protein Staples: Nuanced Guide',
  'How to Read Nutrition Facts Labels Fast (Serving Size Traps Exposed)',
  'Net Carbs vs Total Carbs: What Actually Counts on Keto & Low-Carb',
  'Macro Counting vs Calorie-Only Tracking: Which Gets Better Results?',
  'Why Fiber Calories Are Counted Differently (2 kcal/g vs 4 kcal/g)',
  'Sugar Alcohols & Added Sugar Guidelines for Fitness-Minded Eaters',
  'Lactose-Free High-Protein Foods for Dairy-Sensitive Lifters',
  'Gluten-Free Carb & Protein Sources for Active Adults',
  'Nut-Free & Peanut-Free High-Protein Snack & Meal Guide',
  'Soy-Free Vegan & Vegetarian High-Protein Strategies',
  'Egg-Free Baking & High-Protein Breakfast Swaps',
  'Sesame-Free & Shellfish-Free Macro-Friendly Dining Guide',
  'Halal Protein Sources Ranked: Whole Foods, Cuts & Supplements',
  'Budget Protein Sources Ranked by Cost per 25g of Protein',
];
for (const title of macroNutritionTopics) {
  addTopic({
    title,
    targetKeyword: title.split(':')[0]!.toLowerCase(),
    category: 'protein-nutrition',
    cluster: 'Macros & Micronutrients',
    conversionAngle: 'protein-tracker',
    priority: 1,
    calculatorLink: '/calculators/protein',
  });
}

// Diet-specific macro deep dives
const diets = ['Omnivore', 'Vegetarian', 'Vegan', 'Eggetarian', 'Pescatarian', 'Halal', 'Keto'];
const dietAngles = [
  'Complete Macro Ratio Guide for Fat Loss',
  'Complete Macro Ratio Guide for Muscle Gain',
  'Best 15 High-Protein Grocery Staples',
  'Top 10 Nutrient Gaps to Watch & Easy Food Fixes',
  'Restaurant & Travel Ordering Cheatsheet',
  'Fast 15-Minute High-Protein Weeknight Dinners',
  'Budget High-Protein Shopping List',
  'Post-Workout Meal & Shake Ideas',
];
for (const diet of diets) {
  for (const ang of dietAngles) {
    const tag = diet.toLowerCase();
    addTopic({
      title: `${diet} Diet: ${ang}`,
      targetKeyword: `${diet.toLowerCase()} diet ${ang.toLowerCase()}`,
      category: 'protein-nutrition',
      cluster: `${diet} Nutrition`,
      conversionAngle: 'protein-tracker',
      priority: 2,
      calculatorLink: '/calculators/macro',
      relatedFoodIds: pickFoodsByTag(tag, 5, topics.length),
      relatedGuideSlugs:
        tag === 'halal'
          ? ['halal-meal-plan-for-muscle-gain']
          : tag === 'keto'
            ? ['keto-low-carb-meal-plan']
            : ['high-protein-vegetarian-vegan-eggetarian-meal-plan'],
    });
  }
}

// =====================================================================
// CLUSTER 4: 7-DAY MEAL PLANS & MEAL PREP (~135 topics)
// =====================================================================
const planDiets = ['Omnivore', 'Vegetarian', 'Vegan', 'Eggetarian', 'Pescatarian', 'Halal', 'Keto'];
const planGoals = [
  { label: 'Fat Loss (1,500 kcal)', kcal: '1500' },
  { label: 'Fat Loss (1,800 kcal)', kcal: '1800' },
  { label: 'Body Recomposition (2,000 kcal)', kcal: '2000' },
  { label: 'Maintenance (2,200 kcal)', kcal: '2200' },
  { label: 'Lean Muscle Gain (2,600 kcal)', kcal: '2600' },
  { label: 'High-Calorie Bulk (3,000 kcal)', kcal: '3000' },
];
for (const diet of planDiets) {
  for (const goal of planGoals) {
    addTopic({
      title: `7-Day ${diet} Meal Plan for ${goal.label} With Macros & Grocery List`,
      targetKeyword: `7 day ${diet.toLowerCase()} meal plan ${goal.kcal} calories`,
      category: 'meal-plans',
      cluster: `${diet} Meal Plans`,
      searchIntent: 'commercial',
      conversionAngle: 'meal-planner',
      priority: goal.kcal === '1800' || goal.kcal === '2000' ? 1 : 2,
      calculatorLink: '/calculators/macro',
      relatedFoodIds: pickFoodsByTag(diet.toLowerCase(), 6, topics.length),
    });
  }
}

const mealPrepTopics = [
  'Sunday Meal Prep Blueprint: Cook 5 Days of High-Protein Meals in 90 Minutes',
  'Zero-Cooking High-Protein Meal Plan for Ultra-Busy Weeks',
  'High-Protein Meal Prep on $50/Week: Full Grocery List & Portions',
  'High-Protein Meal Prep on $75/Week: Variety Without Boredom',
  'College Dorm High-Protein Meal Plan (Microwave & Mini-Fridge Only)',
  'Office Desk Lunch Meal Prep: 10 Cold & Reheatable High-Protein Bowls',
  'Overnight Oats High-Protein Prep: 7 Flavor Variations & Macros',
  'Egg Muffin & Frittata Batch Prep for Fast 25g+ Protein Breakfasts',
  'Chicken Breast Prep That Never Dries Out: Temperature, Marinades & Macros',
  'Ground Turkey & Lean Beef Batch Cooking for Mix-and-Match Bowls',
  'Tofu & Tempeh Meal Prep Guide: Pressing, Crisping & Sauces That Stick',
  'Lentil & Bean Batch Prep: Easy Base for Curries, Wraps & Grain Bowls',
  'Mediterranean 7-Day High-Protein Meal Plan & Grocery Checklist',
  'High-Protein Indian Homestyle 7-Day Meal Plan (Balanced Carbs & Protein)',
  'High-Protein British & European 7-Day Meal Plan With Everyday Groceries',
  'High-Protein American Workweek Meal Plan Under 30 Minutes per Night',
  'One-Pan Sheet-Pan High-Protein Dinners for Effortless Cleanup',
  'Slow Cooker & Instant Pot High-Protein Meal Prep Classics',
  'Air Fryer High-Protein Meal Prep Guide: 12 Fast Lean Meals',
  'Freezer-Friendly High-Protein Meals That Reheat Perfectly',
  'How to Build a Modular Mix-and-Match Meal Prep Matrix (12 Combos)',
  'Dairy-Free 7-Day High-Protein Meal Plan (Allergy-Safe & Balanced)',
  'Gluten-Free 7-Day High-Protein Meal Plan With Full Grocery List',
  'Nut-Free 7-Day High-Protein Meal Plan for Home & Work',
  'Soy-Free 7-Day High-Protein Meal Plan (Omnivore & Vegetarian)',
  'Egg-Free 7-Day High-Protein Meal Plan for Mornings & Shakes',
  'Low-FODMAP Friendly High-Protein Meal Ideas for Sensitive Stomachs',
  'High-Protein 15-Minute Lunches for Remote Workers',
  '5-Ingredient High-Protein Dinners When You Are Too Tired to Cook',
  'High-Protein Smoothie Prep Packs: Freeze, Blend & Hit 35g Fast',
  'How to Scale Any Recipe to Your Exact Macro Targets in 2 Minutes',
  'Grocery Shopping Strategy: Perimeter Layout & High-Protein Staples Checklist',
  'Pantry Staples for Emergency 20g–40g Protein Meals',
  'How to Prevent Meal Prep Fatigue Using Sauces, Spices & Textures',
  'Food Safety & Storage Rules for 4–5 Day Cooked Meal Prep',
  'Batch-Prepping High-Protein Rice & Grain Bowls Without Soggy Veggies',
  'High-Protein Wrap & Burrito Meal Prep (Low-Mess Portable Meals)',
  'High-Protein Pasta Bake & Casserole Prep Divided by Macros',
  'Family-Friendly High-Protein Meal Plan Everyone Actually Eats',
  'Two-Meal-a-Day (2MAD) High-Protein Schedule With Exact Portions',
  'Four-Meal High-Protein Muscle Gain Eating Schedule',
  'Five-Small-Meals vs Three-Big-Meals for Appetite & Energy',
  'Night-Shift Worker 7-Day High-Protein Meal Timing Guide',
  'Student Exam-Week Brain-Friendly High-Protein Meal Plan',
  'Post-Surgery or Recovery High-Protein Easy-Prep Meal Framework',
  'High-Protein Summer No-Cook Bowls, Salads & Wraps Plan',
  'High-Protein Winter Comfort Stews, Chilis & Hot Breakfasts Plan',
  '30-Day Rotating Meal System: Stop Deciding What to Eat Every Night',
  'Vegetarian High-Protein Lunchbox Ideas for Work & Gym Days',
  'Vegan Budget 7-Day High-Protein Grocery List & Prep Timeline',
  'Keto High-Protein Vegetarian 7-Day Menu (Low-Carb Without Boredom)',
  'Pescatarian High-Protein 7-Day Plan Featuring Salmon, Tuna, Cod & Shrimp',
  'High-Protein Indian Vegetarian 7-Day Fat Loss Plan (Paneer, Dal & Soya)',
  'High-Protein Halal 7-Day Fat Loss Meal Plan With Simple Groceries',
  'Intermittent Fasting 16:8 High-Protein 7-Day Meal Plan (1,800 kcal)',
  'High-Fiber 7-Day Meal Plan (35g+ Fiber & 140g+ Protein Daily)',
  'Anti-Inflammatory High-Protein 7-Day Mediterranean Menu',
  'Heart-Healthy Lean High-Protein 7-Day Grocery & Meal Plan',
  'Low-Sodium High-Protein 7-Day Meal Plan Using Fresh Herbs & Spices',
  'High-Protein Breakfast-for-Dinner Ideas Ready in 10 Minutes',
  'Quick High-Protein Post-Gym Meals You Can Make in Under 10 Minutes',
  'Traveling High-Protein Grocery Bag: 3-Day Hotel Room Plan',
  'High-Protein Bento Box Meal Prep Formula for Portion Control',
  'How to Turn Leftovers Into Macro-Balanced High-Protein Meals',
  'High-Protein Snack Plate (Adult Lunchable) Ideas Under 300 kcal',
  '3-Day Reset Meal Plan After an Indulgent Weekend (No Starving)',
  'High-Protein Sweet Breakfast Meal Plan (Pancakes, Oats & Yogurt Bowls)',
  'High-Protein Savory Breakfast Meal Plan (Scrambles, Toasts & Bowls)',
  'Simple Macro-Friendly Dip, Sauce & Dressing Prep Recipes',
  '7-Day High-Protein Meal Plan for Beginners Who Hate Tracking',
];
for (const title of mealPrepTopics) {
  addTopic({
    title,
    targetKeyword: title.split(':')[0]!.toLowerCase(),
    category: 'meal-plans',
    cluster: 'Meal Prep & Specialized Plans',
    searchIntent: 'commercial',
    conversionAngle: 'meal-planner',
    priority: 2,
    calculatorLink: '/calculators/macro',
  });
}

// =====================================================================
// CLUSTER 5: WORKOUT SPLITS & EXERCISE PROGRAMMING (~195 topics)
// =====================================================================
const splitDays = ['2-Day', '3-Day', '4-Day', '5-Day', '6-Day'];
const splitEquipment = [
  'Full Commercial Gym',
  'Dumbbells Only (Home)',
  'Bodyweight Only',
  'Kettlebell & Bands',
  'Barbell Home Rack',
  'Minimal Cable & Bench',
];
for (const days of splitDays) {
  for (const eq of splitEquipment) {
    addTopic({
      title: `${days} Workout Split for ${eq}: Complete Weekly Plan, Sets & Progression`,
      targetKeyword: `${days.toLowerCase()} workout split ${eq.toLowerCase()}`,
      category: 'workouts',
      cluster: 'Splits by Days & Gear',
      conversionAngle: 'workout-generator',
      priority: days === '3-Day' || days === '4-Day' ? 1 : 2,
      calculatorLink: '/exercises',
      relatedGuideSlugs: ['upper-lower-vs-push-pull-legs', 'best-workout-split-for-beginners'],
    });
  }
}

const workoutStrategyTopics = [
  '30-Minute Workout Routine: High-Efficiency Full Body Plan for Busy Days',
  '45-Minute Upper/Lower Workout Plan That Hits Every Muscle Twice Weekly',
  '20-Minute Home Dumbbell Circuit for Fat Loss & Muscle Retention',
  'Full Body vs Upper/Lower vs Bro Split: Complete Evidence Comparison',
  'Bro Split vs Push Pull Legs: Why Frequency Matters for Volume Quality',
  'How to Structure a Warm-Up Before Heavy Squats, Bench & Deadlifts',
  'Mobility Routine for Lifters: 10 Minutes for Hips, Ankles & Shoulders',
  'Core Training Guide: Anti-Extension, Anti-Rotation & Direct Ab Work',
  'Cardio Programming for Lifters: Where to Place Zone 2 Without Hurting Legs',
  'How to Return to the Gym After a 2-Week, 2-Month, or 1-Year Break',
  'Traveling Hotel Gym Workout Plan (Dumbbells & Cable Only)',
  'Outdoor Park Pull-Up Bar & Bodyweight Full-Body Plan',
  'How to Swap Exercises When Your Gym Machine Is Taken (Pattern Map)',
  'How Long Should You Keep the Same Workout Program Before Changing?',
  'Workout Logbook Guide: Why Tracking Sets & Reps Beats Guessing',
  'Injury-Prevention Rules for Self-Coached Home & Gym Lifters',
  'Strength Standards for Beginners vs Intermediates (Squat, Bench, Hinge, Row)',
  'How to Train Around Busy Work Travel With a 2-Day Minimum Effective Dose',
  'Minimum Effective Dose Training: Keep 90% of Gains in 2 Hours a Week',
  'Morning Home Workout Routine Before Work (Zero Commute Setup)',
  'Evening Gym Routine: Managing Energy, Crowds & Sleep Quality',
  'Dumbbell-Only Upper Body Hypertrophy Plan (Zero Machines Needed)',
  'Dumbbell-Only Lower Body Workout That Actually Builds Quads & Glutes',
  'Resistance Band Pull & Push Full-Body Routine for Beginners',
  'Kettlebell Conditioning & Strength Split (3 Days per Week)',
  'Pull-Up Progression Guide: Zero to 10 Strict Unassisted Reps',
  'Push-Up Progression Guide: From Incline to Deficit & Weighted Sets',
  'Squat Depth, Ankle Mobility & Stance Width Troubleshooting',
  'How to Build a Home Gym on a $150, $500, or $1,500 Budget',
  'Why Rest Timers Secretly Improve Your Total Weekly Lifting Volume',
];
for (const title of workoutStrategyTopics) {
  addTopic({
    title,
    targetKeyword: title.split(':')[0]!.toLowerCase(),
    category: 'workouts',
    cluster: 'Training Strategy',
    conversionAngle: 'workout-generator',
    priority: 2,
    calculatorLink: '/exercises',
  });
}

// All 162 real exercise programming & progression guides mapped cleanly to data/exercises.json!
for (const ex of exercises) {
  addTopic({
    slug: `${ex.slug}-programming-progression-guide`,
    title: `${ex.name}: Sets, Reps, Common Mistakes & 12-Week Progression Guide`,
    targetKeyword: `${ex.name.toLowerCase()} sets reps progression`,
    secondaryKeywords: [
      `${ex.name.toLowerCase()} form tips`,
      `${ex.name.toLowerCase()} alternatives`,
      `${ex.primaryMuscle.toLowerCase()} exercise progression`,
    ],
    category: 'workouts',
    cluster: `${ex.primaryMuscle} Exercise Guides`,
    searchIntent: 'informational',
    conversionAngle: 'workout-generator',
    priority: ex.difficulty === 'beginner' || ex.category === 'compound' ? 2 : 3,
    calculatorLink: `/exercises/${ex.slug}`,
    relatedExerciseSlugs: [ex.slug, ...pickExercisesByMuscle(ex.primaryMuscle, 3)],
    relatedGuideSlugs: ['4-day-workout-split-guide'],
  });
}

// =====================================================================
// CLUSTER 6: FOOD CALORIES, SWAPS & COMPARISONS (~215 topics)
// =====================================================================
const foodComparisonPairs: Array<[string, string, string, string]> = [
  ['Icelandic Skyr', 'Greek Yogurt', 'eur-skyr-plain', 'eur-greek-yogurt-0'],
  ['Paneer', 'Extra-Firm Tofu', 'ind-paneer', 'glb-tofu-firm'],
  ['Grilled Chicken Breast', 'Roast Turkey Breast', 'us-chicken-breast-grilled', 'us-turkey-breast'],
  ['Whey Protein Isolate', 'Pea Protein Isolate', 'glb-whey-scoop', 'glb-pea-protein'],
  ['Canned Tuna in Water', 'Herb-Roasted Salmon', 'us-tuna-canned-water', 'eur-salmon-asparagus'],
  ['Soya Chunks', 'Tempeh', 'ind-soya-chunks', 'glb-tempeh'],
  ['Whole Eggs', 'Egg Whites', 'glb-egg-whites-4', 'ind-egg-bhurji'],
  ['Chicken Tikka', 'Tandoori Chicken', 'ind-chicken-tikka', 'ind-tandoori-chicken'],
  ['Brown Rice', 'Quinoa', 'us-tofu-edamame-quinoa', 'ind-soya-pulao'],
  ['Sweet Potato', 'White Potato', 'eur-roast-turkey-potatoes', 'us-chicken-breast-grilled'],
  ['Oats', 'Sourdough Toast', 'glb-pea-oats-banana', 'glb-scrambled-tofu-toast'],
  ['Lean Sirloin Steak', 'Ground Turkey 93%', 'us-sirloin-steak', 'us-ground-turkey-93'],
  ['Grilled Shrimp', 'Baked Tilapia', 'us-shrimp-grilled', 'us-tilapia-baked'],
  ['Smoked Haddock', 'Baked White Cod', 'uk-smoked-haddock', 'eur-cod-mediterranean'],
  ['Casein Protein', 'Whey Protein Isolate', 'glb-casein-scoop', 'glb-whey-scoop'],
  ['Quark', 'Icelandic Skyr', 'eur-quark-lean', 'eur-skyr-plain'],
  ['Red Lentil Bolognese', 'Three-Bean Tofu Chilli', 'eur-lentil-bolognese', 'uk-tofu-bean-chill'],
  ['Olive Oil', 'Ghee vs Butter', 'us-chicken-breast-grilled', 'ind-palak-paneer'],
  ['Almond Butter', 'Peanut Butter', 'us-vegan-pb-oats', 'glb-pea-protein'],
  ['Cottage Cheese', 'Greek Yogurt 0%', 'eur-greek-yogurt-0', 'eur-quark-lean'],
  ['Black Beans', 'Chickpeas', 'us-tofu-edamame-quinoa', 'eur-lentil-bolognese'],
  ['Whole Wheat Roti', 'Sourdough Bread', 'glb-scrambled-tofu-toast', 'ind-soya-pulao'],
  ['Basmati Rice', 'Jasmine Rice', 'ind-soya-pulao', 'us-tofu-stirfry'],
  ['Protein Coffee', 'Whey Milk Shake', 'us-protein-coffee', 'glb-whey-milk-shake'],
  ['Pea Shake with Soy Milk', 'Whey Shake with Skim Milk', 'glb-soy-pea-shake', 'glb-whey-milk-shake'],
];

const validFoodSet = new Set(foods.map((f) => f.id));
for (const [a, b, idA, idB] of foodComparisonPairs) {
  const validIds = [idA, idB].filter((id) => validFoodSet.has(id));
  addTopic({
    title: `${a} vs ${b}: Calories, Protein, Carbs, Fat & Which Is Better for Your Goal`,
    targetKeyword: `${a.toLowerCase()} vs ${b.toLowerCase()} calories protein`,
    category: 'food-guides',
    cluster: 'Food Macro Comparisons',
    searchIntent: 'comparison',
    conversionAngle: 'food-database',
    priority: 1,
    calculatorLink: '/foods',
    relatedFoodIds: validIds.length > 0 ? validIds : pickFoodsByTag('omnivore', 2),
  });
}

const foodDeepDiveGeneral = [
  '25 Highest-Volume Low-Calorie Foods Under 100 Calories per Serving',
  '20 Surprising Everyday Foods Higher in Calories Than You Think',
  'Best Low-Calorie Swaps That Save 500+ Calories a Day Without Sacrificing Taste',
  'Raw vs Cooked Rice, Pasta, Lentils & Chicken: Exact Conversion Chart',
  'Cooking Methods Compared: Air Frying, Grilling, Pan-Searing & Boiling Calories',
  'Oil Spray vs Pouring Olive Oil: Exact Calorie Difference Over 30 Days',
  'High-Protein Fast-Casual Ordering Guide: Bowls, Wraps & Grill Plates',
  'Best High-Protein Dairy-Free Milk Alternatives Compared (Soy, Oat, Almond, Pea)',
  'Best Fruits for Fat Loss & Pre-Workout Energy (Calories & Fiber Ranked)',
  'Best Vegetables for High-Volume Meal Prep & Iron, Potassium & Vitamin C',
  'Nuts & Seeds Calorie Guide: Healthy Fats Without Blowing Your Deficit',
  'Whole Grains Ranked by Fiber and Protein per Cooked Cup',
  'High-Protein Breads, Wraps & Pasta Alternatives Worth Buying',
  'Yogurt Aisle Decoded: Plain, Greek, Skyr, Kefir & Flavored Sugar Math',
  'Seafood Mercury & Macro Guide: Weekly Rotation for Omega-3 & Protein',
];
for (const title of foodDeepDiveGeneral) {
  addTopic({
    title,
    targetKeyword: title.split(':')[0]!.toLowerCase(),
    category: 'food-guides',
    cluster: 'Everyday Food Strategy',
    conversionAngle: 'food-database',
    priority: 2,
    calculatorLink: '/foods',
  });
}

// 225 real food deep dives directly mapped from data/foods.json!
for (const food of foods.slice(0, 225)) {
  const shortName = cleanFoodName(food.name);
  addTopic({
    slug: `${food.id}-fat-loss-muscle-guide`,
    title: `Is ${shortName} Good for Fat Loss & Muscle Gain? Calories, Macros & Best Swaps`,
    targetKeyword: `${shortName.toLowerCase()} calories protein fat loss`,
    secondaryKeywords: [
      `${shortName.toLowerCase()} macros`,
      `${shortName.toLowerCase()} nutrition facts`,
      `healthy swaps for ${shortName.toLowerCase()}`,
    ],
    category: 'food-guides',
    cluster: `${food.category} Deep Dives`,
    searchIntent: 'informational',
    conversionAngle: 'food-database',
    priority: food.proteinG >= 20 ? 2 : 3,
    calculatorLink: `/foods/${food.id}`,
    relatedFoodIds: [food.id],
    relatedGuideSlugs: ['homestyle-food-calorie-tracker', 'everyday-staple-foods-macro-guide'],
  });
}

// =====================================================================
// CLUSTER 7: HEALTHY HABITS, RECOVERY & TRACKING (~95 topics)
// =====================================================================
const habitTopics = [
  'Why 7-Day Moving Averages Beat Daily Scale Weigh-Ins for Mental Sanity',
  'How to Take Accurate Body Measurements (Waist, Chest, Hips, Arms & Thighs)',
  'Progress Photo Protocol: Lighting, Angles & Cadence That Actually Shows Change',
  'The Sunday 10-Minute Weekly Fitness Review That Doubles Consistency',
  'How to Build an Automatic Morning Routine Around Hydration, Steps & Protein',
  'Sleep Hygiene Checklist for Lifters: Cool Room, Light, Caffeine Cutoff & Timing',
  'Caffeine Half-Life Math: Why a 4 PM Coffee Can Reduce Deep Sleep Quality',
  'Active Recovery Days: What to Do Between Heavy Strength Sessions',
  'Stress Management Tools That Protect Recovery and Curb Emotional Eating',
  'How to Track Habits Without Turning Fitness Into a Full-Time Job',
  'All-or-Nothing Thinking: The #1 Reason Diets Collapse Every Friday Night',
  'How to Recover Immediately After Overeating (Without Punishing Cardio)',
  'Minimum Viable Week: Staying on Track During Brutal Work Deadlines',
  'Partner, Family & Roommate Support: Eating Healthy Without Cooking Two Dinners',
  'Social Events & Dinners Out: 7 Practical Rules That Protect Progress',
  'Alcohol Reduction Strategies for Better Body Composition and Sleep',
  'How to Track Home-Cooked Family Meals When You Didn’t Cook Them',
  'Hydration Habit Stack: Easy Ways to Hit 2.5–3.5 Liters Daily',
  'Electrolytes Guide: Signs You Need More Sodium, Potassium or Magnesium',
  'Step-Count Habit Stacking: Add 3,000 Extra Steps Without Extra Cardio Time',
  'Standing Desks & Walking Meetings: Practical NEAT Upgrades for Desk Jobs',
  'Metric (kg/cm) vs Imperial (lb/ft-in) Fitness Tracking Conversion Cheat Sheet',
  'How to Stay Motivated When Progress Slows After Month 3',
  'Identity-Based Fitness Habits: Going From “Trying” to Consistent',
  'How to Plan Your Year Into Cut, Maintain & Build Seasons',
  'Maintenance Phases: The Underrated Secret to Long-Term Leanness',
  'Gym Anxiety Guide for Complete Beginners: First 4 Visits Step by Step',
  'Overcoming Scale Anxiety: Interpreting Fluctuations With Calm Data',
  'Setting Realistic 90-Day Fitness Goals You Can Actually Finish',
  'Why Weekly Adherence Score (80%+) Beats 7 Days of Perfection',
  'Digital Privacy in Health Apps: Why Your Weight & Meal Logs Matter',
  'Why Ad-Free Interfaces Improve Daily Logging Compliance',
  'Screen-Free Wind-Down Habits That Improve Next-Day Workout Drive',
  'Morning Weigh-In Timing Rules for Cleanest Data Quality',
  'How Long It Really Takes to Form a Consistent Gym Habit',
  'Cold Plunge vs Sauna vs Walking for Post-Lift Recovery: Honest Evidence',
  'Stretching vs Mobility vs Foam Rolling: What Actually Prevents Tightness',
  'Overtraining Symptoms vs Normal Fatigue: When to Pull Back Volume',
  'Managing Hunger During Long Work Calls & Commutes',
  'Weekend Meal Rhythm: Keeping Breakfast & Protein Steady on Saturdays',
  'How to Handle Unexpected Illness Without Losing Months of Progress',
  'Back-to-Basics Reset: The 5-Day Checklist When You Feel Off Track',
  'Journaling Energy, Mood & Hunger Alongside Calorie Trends',
  'Why Simple Repeating Meals Beat Fancy Recipes for Consistency',
  'Building Your Personal Top-10 Go-To High-Protein Meal Rotation',
  'How to Stop Restarting Every Monday: Sustainable Tracking Blueprint',
  'Pre-Commitment Hacks: Packing Gear, Pre-Logging Meals & Gym Scheduling',
  'Evaluating Your Fitness Data Quarterly: Strength, Waist, Bloodwork & Energy',
  'Post-Vacation Restart Protocol: First 7 Days Back Without Guilt',
  'Managing Cravings During Late-Night Gaming, Movies or Study Sessions',
  'Balancing Running, Sports & Lifting in One Realistic Weekly Calendar',
  'How Parents Stay Fit in 3 Short Sessions a Week Without Burnout',
  'Fitness Routines for Frequent Flyers & Business Travelers',
  'Hydration, Caffeine & Protein Tips for Shift Workers & Night Schedules',
  'Why Tracking Water & Fiber Together Solves Half of Diet Complaints',
  'Simple Kitchen Setup That Makes Healthy Eating the Default Choice',
  'Grocery Delivery Habits That Cut Impulse Junk Calories Automatically',
  'How to Read Your Own Weight Trend Slope (kg/week vs lb/week)',
  'Celebrating Non-Scale Victories: Energy, Sleep, Clothes Fit & PRs',
  'Creating a Clean Annual Fitness Backup & Year-in-Review Scorecard',
];
for (const title of habitTopics) {
  addTopic({
    title,
    targetKeyword: title.split(':')[0]!.toLowerCase(),
    category: 'healthy-habits',
    cluster: 'Habits, Recovery & Consistency',
    conversionAngle: 'consistency-reports',
    priority: 2,
    calculatorLink: '/calculators/bmr',
  });
}

// =====================================================================
// CLUSTER 8: FITNESS APP & TOOL COMPARISONS (~70 topics)
// =====================================================================
const competitors = [
  'MyFitnessPal',
  'Cronometer',
  'Lose It',
  'MacroFactor',
  'Noom',
  'Yazio',
  'Lifesum',
  'FatSecret',
  'Carbon Diet Coach',
  'RP Diet Coach',
  'Hevy',
  'Strong',
  'Fitbod',
  'JEFIT',
  'Google Sheets',
];
for (const comp of competitors) {
  addTopic({
    title: `Best ${comp} Alternative (2026): Ad-Free All-in-One Fitness & Nutrition Comparison`,
    targetKeyword: `best ${comp.toLowerCase()} alternative 2026`,
    category: 'app-comparisons',
    cluster: 'Competitor Alternatives',
    searchIntent: 'comparison',
    conversionAngle: 'ad-free-switch',
    priority: comp === 'MyFitnessPal' || comp === 'Cronometer' || comp === 'Lose It' ? 1 : 2,
    calculatorLink: '/pricing',
    relatedGuideSlugs: ['best-ad-free-myfitnesspal-alternative'],
  });
  addTopic({
    title: `FitsForge vs ${comp} (2026): Price, Features, Privacy & Who Should Switch`,
    targetKeyword: `fitsforge vs ${comp.toLowerCase()}`,
    category: 'app-comparisons',
    cluster: 'Head-to-Head Comparisons',
    searchIntent: 'comparison',
    conversionAngle: 'ad-free-switch',
    priority: 2,
    calculatorLink: '/compare',
    relatedGuideSlugs: ['best-ad-free-myfitnesspal-alternative'],
  });
}

const buyingGuideTopics = [
  'Best Ad-Free Calorie & Macro Tracker Apps in 2026 (Ranked)',
  'Best All-in-One Workout & Meal Plan App Under $10/Month (2026)',
  'Why Paying $9.99/mo for an Ad-Free Tracker Beats “Free” Data-Selling Apps',
  'Best Fitness Tracker With No Ads and Zero Data Brokers (Privacy Guide)',
  'Best Calorie Counter for Everyday Cooked & International Meals (2026)',
  'Best High-Protein Vegetarian & Vegan Meal Planner App (2026)',
  'Best Halal Meal Plan & Macro Tracking App Worldwide (2026)',
  'Best Keto & Low-Carb Meal Plan Tracker Without Clutter (2026)',
  'Best Home Workout & Nutrition App for Dumbbell/Bodyweight Users (2026)',
  'Best Metric (kg/cm) & Imperial (lb/ft-in) Fitness Tracker Worldwide',
  'Best Allergy-Safe 7-Day Meal Planner & Grocery Checklist App (2026)',
  'Best Calorie Tracker With Portable JSON Export & Zero Lock-In',
  'Separate Workout App + Calorie App vs All-in-One: True Annual Cost Comparison',
  'How to Switch From an Ad-Heavy Calorie App to FitsForge in 5 Minutes',
  'Best Free TDEE, BMR, Macro & Protein Calculators (No Email Wall)',
  'Best Fitness App With Weekly PDF Progress Reports & Trend Charts',
  'Best Private Body Measurement & Progress Photo Tracker (Cloud Synced)',
  'Top Features Actually Worth Paying $9.99/mo For in a Fitness App',
  'Free vs Paid Fitness Trackers: When Free Tools Are Enough vs When Pro Pays Off',
  'Best Workout Split Generator & Rest Timer Web App (Phone & Laptop)',
  'Browser-Based Fitness Tracker vs Bloated Mobile Apps: Pros & Cons',
  'Best Fitness App for Beginners Who Feel Overwhelmed by Trackers',
  'Best Fitness & Meal App for Couples With Different Calorie Goals',
  'Best Calorie App for Students & Budget-Conscious Lifters (2026)',
  'Best Non-Subscription-Trap Fitness Apps With 1-Click Cancel',
  'MyFitnessPal vs Lose It vs FitsForge: Feature & Pricing Breakdown',
  'Cronometer vs MacroFactor vs FitsForge: Tracking vs Complete Plan',
  'Fitbod vs Hevy vs FitsForge: Workouts Only vs Workouts + Nutrition',
  'Is a $9.99/mo Meal + Workout App Cheaper Than One Takeout Lunch?',
  'Complete Buyer’s Checklist: 9 Questions Before Paying for Any Fitness App',
];
for (const title of buyingGuideTopics) {
  addTopic({
    title,
    targetKeyword: title.split(':')[0]!.toLowerCase(),
    category: 'app-comparisons',
    cluster: 'Buyer Guides & ROI',
    searchIntent: 'commercial',
    conversionAngle: 'ad-free-switch',
    priority: 1,
    calculatorLink: '/pricing',
    relatedGuideSlugs: [
      'best-ad-free-myfitnesspal-alternative',
      'private-offline-fitness-tracker-no-data-selling',
    ],
  });
}

// =====================================================================
// FINAL DEDUPED WRITE + REPORT
// =====================================================================
const outputDir = path.join(ROOT, 'content', 'blog');
fs.mkdirSync(outputDir, { recursive: true });
const outFile = path.join(outputDir, 'topics.json');
fs.writeFileSync(outFile, JSON.stringify(topics, null, 2) + '\n', 'utf8');

const counts = new Map<string, number>();
for (const t of topics) {
  counts.set(t.category, (counts.get(t.category) ?? 0) + 1);
}
console.log(`Generated ${topics.length} deduplicated SEO blog topics -> ${outFile}`);
for (const [cat, n] of counts.entries()) {
  console.log(`  ${cat}: ${n}`);
}
