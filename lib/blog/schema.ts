import { z } from 'zod';

export const BLOG_CATEGORIES = [
  'fat-loss',
  'muscle-gain',
  'protein-nutrition',
  'meal-plans',
  'workouts',
  'food-guides',
  'healthy-habits',
  'app-comparisons',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export const CONVERSION_ANGLES = [
  'deficit-plan',
  'muscle-builder',
  'protein-tracker',
  'meal-planner',
  'workout-generator',
  'food-database',
  'consistency-reports',
  'ad-free-switch',
] as const;

export type ConversionAngle = (typeof CONVERSION_ANGLES)[number];

export const SEARCH_INTENTS = [
  'informational',
  'commercial',
  'transactional',
  'comparison',
] as const;

export type SearchIntent = (typeof SEARCH_INTENTS)[number];

export const BlogFaqSchema = z.object({
  q: z.string().min(5),
  a: z.string().min(15),
});

export const BlogCitationSchema = z.object({
  label: z.string().min(5),
  source: z.string().min(2),
  url: z.string().url(),
});

export const BlogRelatedLinkSchema = z.object({
  label: z.string().min(3),
  href: z.string().startsWith('/'),
});

export const BlogFrontmatterSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case'),
  title: z.string().min(12).max(120),
  metaTitle: z.string().min(10).max(70),
  metaDescription: z.string().min(70).max(175),
  category: z.enum(BLOG_CATEGORIES),
  cluster: z.string().min(2).max(80),
  targetKeyword: z.string().min(3).max(120),
  secondaryKeywords: z.array(z.string().min(2)).min(2).max(12),
  searchIntent: z.enum(SEARCH_INTENTS).default('informational'),
  conversionAngle: z.enum(CONVERSION_ANGLES),
  calculatorLink: z.string().startsWith('/').default('/calculators/tdee'),
  featured: z.boolean().default(false),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  author: z.string().default('FitsForge Editorial Team'),
  directAnswer: z.string().min(80).max(600),
  keyTakeaways: z.array(z.string().min(10)).min(3).max(7),
  faqs: z.array(BlogFaqSchema).min(3).max(12),
  citations: z.array(BlogCitationSchema).min(2).max(12),
  relatedLinks: z.array(BlogRelatedLinkSchema).min(2).max(8),
  relatedFoodIds: z.array(z.string()).default([]),
  relatedExerciseSlugs: z.array(z.string()).default([]),
});

export type BlogFrontmatter = z.infer<typeof BlogFrontmatterSchema>;

export interface BlogTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface BlogPostSummary {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: BlogCategory;
  cluster: string;
  targetKeyword: string;
  conversionAngle: ConversionAngle;
  searchIntent: SearchIntent;
  calculatorLink: string;
  featured: boolean;
  publishedAt: string;
  updatedAt: string;
  directAnswer: string;
  wordCount: number;
  readMinutes: number;
}

export interface BlogPost extends BlogPostSummary {
  frontmatter: BlogFrontmatter;
  content: string;
  toc: BlogTocItem[];
}

export const BlogTopicSchema = z.object({
  id: z.number().int().positive(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(12).max(120),
  targetKeyword: z.string().min(3).max(120),
  secondaryKeywords: z.array(z.string()).min(2),
  category: z.enum(BLOG_CATEGORIES),
  cluster: z.string().min(2),
  searchIntent: z.enum(SEARCH_INTENTS),
  conversionAngle: z.enum(CONVERSION_ANGLES),
  priority: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  calculatorLink: z.string().startsWith('/'),
  relatedFoodIds: z.array(z.string()),
  relatedExerciseSlugs: z.array(z.string()),
  relatedGuideSlugs: z.array(z.string()),
  status: z.enum(['queued', 'published', 'draft']),
});

export type BlogTopic = z.infer<typeof BlogTopicSchema>;

export interface BlogCategoryMeta {
  slug: BlogCategory;
  name: string;
  shortName: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  defaultAngle: ConversionAngle;
  calculatorHref: string;
  calculatorLabel: string;
}

export const BLOG_CATEGORY_META: Record<BlogCategory, BlogCategoryMeta> = {
  'fat-loss': {
    slug: 'fat-loss',
    name: 'Fat Loss & Calorie Deficit',
    shortName: 'Fat Loss',
    description:
      'Science-backed calorie deficit strategies, plateau troubleshooting, protein retention rules, and weight-trend forecasting built for sustainable fat loss.',
    metaTitle: 'Fat Loss & Calorie Deficit Blog',
    metaDescription:
      'Evidence-based fat loss guides covering calorie deficits, preserving lean muscle, breaking plateaus, and sustainable weight loss without crash dieting.',
    defaultAngle: 'deficit-plan',
    calculatorHref: '/calculators/tdee',
    calculatorLabel: 'Free TDEE & Deficit Calculator',
  },
  'muscle-gain': {
    slug: 'muscle-gain',
    name: 'Muscle Gain & Body Recomposition',
    shortName: 'Muscle Gain',
    description:
      'Lean bulking surpluses, hypertrophy volume landmarks, body recomposition blueprints, and strength progression systems for natural lifters.',
    metaTitle: 'Muscle Gain & Recomposition Blog',
    metaDescription:
      'Practical muscle-building guides covering lean bulking calories, body recomposition, hypertrophy sets, recovery, and progressive overload.',
    defaultAngle: 'muscle-builder',
    calculatorHref: '/calculators/macro',
    calculatorLabel: 'Free Macro Surplus Calculator',
  },
  'protein-nutrition': {
    slug: 'protein-nutrition',
    name: 'Protein & Macro Nutrition',
    shortName: 'Protein & Macros',
    description:
      'Complete protein-per-calorie rankings, daily macro ratios, fiber and micronutrient planning, and plant, dairy, egg, and halal protein guides.',
    metaTitle: 'Protein, Macros & Nutrition Blog',
    metaDescription:
      'Hit your daily protein and macro targets with data-backed guides for omnivore, vegetarian, vegan, eggetarian, halal, and low-carb diets.',
    defaultAngle: 'protein-tracker',
    calculatorHref: '/calculators/protein',
    calculatorLabel: 'Free Protein Intake Calculator',
  },
  'meal-plans': {
    slug: 'meal-plans',
    name: '7-Day Meal Plans & Meal Prep',
    shortName: 'Meal Plans',
    description:
      'Calorie-calibrated weekly meal plans, batch-prep systems, budget grocery checklists, and allergy-safe rotations across everyday global cuisines.',
    metaTitle: 'High-Protein Meal Plans & Prep Blog',
    metaDescription:
      'Structured 7-day high-protein meal plans for fat loss, muscle gain, veg, vegan, halal, and keto goals—complete with macros and grocery lists.',
    defaultAngle: 'meal-planner',
    calculatorHref: '/calculators/macro',
    calculatorLabel: 'Calculate Your Meal Macros',
  },
  workouts: {
    slug: 'workouts',
    name: 'Workout Splits & Home Training',
    shortName: 'Workouts',
    description:
      'Full Body, Upper/Lower, and Push/Pull/Legs splits, dumbbell and bodyweight home programs, exercise swaps, and double-progression templates.',
    metaTitle: 'Workout Splits & Training Blog',
    metaDescription:
      'Actionable workout split guides for 2–6 days per week covering gym and home equipment, exercise selection, sets, reps, and progression.',
    defaultAngle: 'workout-generator',
    calculatorHref: '/exercises',
    calculatorLabel: 'Browse 162 Exercise Guides',
  },
  'food-guides': {
    slug: 'food-guides',
    name: 'Food Calories, Swaps & Comparisons',
    shortName: 'Food Guides',
    description:
      'Accurate cooked-weight calorie breakdowns, side-by-side food comparisons, cooking oil math, and smarter everyday swaps from our 327-food catalog.',
    metaTitle: 'Food Calories & Macro Swaps Blog',
    metaDescription:
      'Compare real calories, protein, carbs, fat, and fiber across everyday and international foods to build smarter high-satiety meals.',
    defaultAngle: 'food-database',
    calculatorHref: '/foods',
    calculatorLabel: 'Search 327 Food Profiles',
  },
  'healthy-habits': {
    slug: 'healthy-habits',
    name: 'Consistency, Recovery & Tracking',
    shortName: 'Habits & Tracking',
    description:
      'Weight moving averages, sleep and stress impact on body composition, hydration targets, weekly check-ins, and adherence psychology.',
    metaTitle: 'Fitness Habits, Recovery & Tracking Blog',
    metaDescription:
      'Stay consistent year-round with practical guides on weight trend charts, hydration, sleep, adherence systems, and weekly progress reviews.',
    defaultAngle: 'consistency-reports',
    calculatorHref: '/calculators/bmr',
    calculatorLabel: 'Free BMR & Baseline Calculator',
  },
  'app-comparisons': {
    slug: 'app-comparisons',
    name: 'Fitness App & Tool Comparisons',
    shortName: 'Comparisons',
    description:
      'Honest comparisons of calorie trackers, workout loggers, and meal planners—helping you choose an ad-free, private system without juggling three apps.',
    metaTitle: 'Fitness & Calorie App Comparisons',
    metaDescription:
      'Compare ad-free fitness trackers, meal plan apps, and workout loggers on price, privacy, food accuracy, and all-in-one value.',
    defaultAngle: 'ad-free-switch',
    calculatorHref: '/pricing',
    calculatorLabel: 'Compare Free vs Pro ($9.99/mo)',
  },
};

export interface ConversionPlaybook {
  badge: string;
  headline: string;
  painPoint: string;
  benefits: string[];
  ctaLabel: string;
  secondaryLabel: string;
  secondaryHref: string;
  diyLabel: string;
  diyPoints: string[];
  proPoints: string[];
}

export const CONVERSION_PLAYBOOKS: Record<ConversionAngle, ConversionPlaybook> = {
  'deficit-plan': {
    badge: 'Fat-Loss System · $9.99/mo',
    headline: 'Stop doing deficit math in a spreadsheet every Sunday',
    painPoint:
      'FitsForge Pro turns your Mifflin-St Jeor target into a complete daily calorie ceiling, matching 7-day meal plan, 1-tap food log, and smooth 7-day weight trend forecast—all ad-free.',
    benefits: [
      'Automatic daily calorie, protein, carb, fat & fiber targets',
      '7-day allergy-safe meal plan matched to your exact deficit',
      'Smooth 7-day moving-average weight chart & goal-date forecast',
      'Custom home/gym lifting plan to preserve lean muscle',
    ],
    ctaLabel: 'Start My Fat-Loss Plan · $9.99/mo',
    secondaryLabel: 'Run Free TDEE Calculator',
    secondaryHref: '/calculators/tdee',
    diyLabel: 'DIY Spreadsheets & Free Apps',
    diyPoints: [
      'Manually recalculate calories & macros every 2–3 weeks',
      'Guess meals daily while staring at conflicting barcode entries',
      'Panic over normal 1–2 lb water-weight fluctuations on the scale',
      'Pay separately for workout app + meal app + ad-free tracker',
    ],
    proPoints: [
      'Auto-calculated targets synced across phone, tablet & laptop',
      '7-day meal plan + 1-tap swaps + automatic grocery checklist',
      'Smoothed weight trend + realistic goal date + weekly PDF scorecard',
      'One ad-free platform for workouts, meals & food logs ($0.33/day)',
    ],
  },
  'muscle-builder': {
    badge: 'Lean Bulk & Recomp · $9.99/mo',
    headline: 'Build measurable muscle without tracking sets in Notes',
    painPoint:
      'FitsForge Pro pairs a controlled calorie/protein target with custom Full Body, Upper/Lower, or PPL workouts, a live rest timer, 1-tap exercise swaps, and automatic next-week weight progression.',
    benefits: [
      'Custom 2-to-6-day workout splits matched to your exact gear',
      'Live set/rep logger with built-in rest timer & progression cues',
      'Protein-anchored 7-day meal plan + daily food diary',
      'Body measurements, private progress photos & weekly reports',
    ],
    ctaLabel: 'Build My Custom Plan · $9.99/mo',
    secondaryLabel: 'Calculate Bulk Macros Free',
    secondaryHref: '/calculators/macro',
    diyLabel: 'Generic PDF Routines',
    diyPoints: [
      'Static splits that ignore your home dumbbells or schedule',
      'No built-in progression tracking or rest timer between sets',
      'Separate calorie tracker needed to hit your daily surplus',
      'No visual measurement or trend report tying lifts to body weight',
    ],
    proPoints: [
      'Adaptive splits mapped to 8 equipment setups & 162 exercises',
      'Live double-progression prompts + 1-tap biomechanically matched swaps',
      'Integrated calorie, protein, carb, fat & water tracking',
      'Weekly progress PDF/PNG showing adherence & trend velocity',
    ],
  },
  'protein-tracker': {
    badge: 'Daily Protein Engine · $9.99/mo',
    headline: 'Hit your exact protein number every single day—without guesswork',
    painPoint:
      'Knowing you need 140g of protein is easy. Actually logging everyday cooked dishes, swapping dairy/soy/nuts safely, and seeing your fiber and vitamins hit 100% takes one clean daily system.',
    benefits: [
      '1-tap logging across 327+ verified cooked everyday & global foods',
      '7 dietary modes (omnivore, veg, vegan, eggetarian, pescatarian, halal, keto)',
      'Automatic filtering across 9 major food allergens',
      'Daily protein, fiber, water & key micronutrient tracking',
    ],
    ctaLabel: 'Unlock Daily Protein Log · $9.99/mo',
    secondaryLabel: 'Check Your Protein Need Free',
    secondaryHref: '/calculators/protein',
    diyLabel: 'Crowdsourced Free Counters',
    diyPoints: [
      '50 duplicate entries for chicken, oats, rice, dal & yogurt',
      'Pop-up banner ads slowing down every quick meal log',
      'No dietary + allergen filter across an entire 7-day menu',
      'Missing fiber, iron, calcium, potassium & vitamin C totals',
    ],
    proPoints: [
      'Standardized cooked weights + custom recipe builder',
      '100% ad-free speed on mobile and desktop',
      'Allergy-safe 7-day menus built around your protein target',
      'Full macro, fiber, water & micronutrient daily breakdown',
    ],
  },
  'meal-planner': {
    badge: 'Automated Meal Planning · $9.99/mo',
    headline: 'Generate next week’s 7-day meal plan & grocery list in 60 seconds',
    painPoint:
      'Stop spending two hours every Sunday calculating portions from blog recipes. FitsForge Pro builds an entire 7-day calorie-calibrated menu with 1-tap swaps and an auto-grouped shopping checklist.',
    benefits: [
      'Complete Mon–Sun breakfast, lunch, snack & dinner schedule',
      'Matched to your exact calorie target, diet & 9 allergen filters',
      '1-tap meal swaps when cravings or fridge contents change',
      'Instant categorized grocery checklist synced across devices',
    ],
    ctaLabel: 'Generate My 7-Day Plan · $9.99/mo',
    secondaryLabel: 'Explore 327 Foods Free',
    secondaryHref: '/foods',
    diyLabel: 'Static Blog Meal Plans',
    diyPoints: [
      'Locked to one generic calorie number (rarely matches yours)',
      'Breaks instantly if you dislike one ingredient or have an allergy',
      'Requires manually scaling every gram and building a shopping list',
      'Cannot log swaps or connect directly to your workout calories',
    ],
    proPoints: [
      'Scaled automatically to your personal TDEE & protein goal',
      '7 diets + 9 allergy exclusions enforced before generation',
      'Swap any meal in 1 tap and keep daily macros dialed in',
      'Zero ads, instant unlock, cancel anytime for ~$0.33/day',
    ],
  },
  'workout-generator': {
    badge: 'Custom Training · $9.99/mo',
    headline: 'Get a complete workout split tailored to your exact equipment',
    painPoint:
      'Whether you lift at a full commercial gym or train at home with dumbbells and bands, FitsForge Pro builds your weekly split, tracks every set with a live rest timer, and tells you when to add weight.',
    benefits: [
      'Full Body, Upper/Lower, or PPL matched to 2–6 days/week',
      'Smart equipment matching (bodyweight, dumbbells, bands, kettlebell, gym)',
      '1-tap exercise swaps when a bench or machine is taken',
      'Integrated live rest timer + automatic progression tracking',
    ],
    ctaLabel: 'Build My Workout Split · $9.99/mo',
    secondaryLabel: 'Browse 162 Free Exercise Guides',
    secondaryHref: '/exercises',
    diyLabel: 'Random Saved Workouts',
    diyPoints: [
      'Unbalanced muscle volume and skipped posterior-chain work',
      'No progression history to know if you actually got stronger',
      'Stuck waiting on taken machines with no matched backup lift',
      'Still needs a separate app for calories, protein & body weight',
    ],
    proPoints: [
      'Balanced push/pull/squat/hinge/core volume every week',
      'Every set, rep, load & PR saved privately to your account',
      '1-tap biomechanically matched swap drawn from 162 guides',
      'Paired with 7-day meal plans & weekly PDF progress reports',
    ],
  },
  'food-database': {
    badge: 'Verified Food Log · $9.99/mo',
    headline: 'Turn 327+ verified food profiles into a 10-second daily diary',
    painPoint:
      'Free lookup is great for checking one dish—but real fat loss and muscle gain happen when you log meals, custom recipes, cooking oils, and water every day in a clean, ad-free diary.',
    benefits: [
      'Log any past or current day from 327+ standardized cooked foods',
      'Save custom homemade recipes & quick-add calories in seconds',
      'Track daily water, fiber, iron, calcium, potassium & vitamin C',
      'Export/import full JSON backups anytime with zero lock-in',
    ],
    ctaLabel: 'Unlock Full Food Diary · $9.99/mo',
    secondaryLabel: 'Search 327 Foods Free',
    secondaryHref: '/foods',
    diyLabel: 'Mental Math & Memory',
    diyPoints: [
      'Underestimating cooking oils, snacks & sauces by 400–700 kcal/day',
      'No visibility into weekly average calories vs daily spikes',
      'Hard to verify if fiber, protein & water actually hit target',
      'No link between food intake and 7-day weight trend rate',
    ],
    proPoints: [
      'Fast 1-tap logging with cooked weights + custom homemade meals',
      'Clear daily macro rings + weekly adherence scorecard',
      'Paired directly with your personalized meal plan & grocery list',
      'Zero ad trackers and private per-UID Firestore storage',
    ],
  },
  'consistency-reports': {
    badge: 'Progress & Accountability · $9.99/mo',
    headline: 'Replace motivation swings with clear weekly proof of progress',
    painPoint:
      'Most people quit because daily scale noise hides real fat loss. FitsForge Pro smooths out water fluctuations, projects your estimated goal date, and exports clean weekly PDF/PNG progress reports.',
    benefits: [
      '7-day moving-average weight trend chart + goal-date projection',
      'Body measurement logs & private progress photo timeline',
      'Weekly scorecard PDF & PNG downloads to celebrate streaks',
      'Automatic cross-device cloud sync + full JSON data export',
    ],
    ctaLabel: 'Start Tracking Clearly · $9.99/mo',
    secondaryLabel: 'Try Free BMR Calculator',
    secondaryHref: '/calculators/bmr',
    diyLabel: 'Daily Raw Scale Weigh-Ins',
    diyPoints: [
      'Quitting during a normal sodium/carb water-weight bump',
      'No unified view linking calories, workouts, sleep & waist trend',
      'Screenshots scattered across camera roll and three apps',
      'No weekly reset ritual to course-correct before months slip by',
    ],
    proPoints: [
      'Smoothed trend line shows true fat loss rate in kg or lb/week',
      'Side-by-side adherence score across workouts, protein & water',
      'Private photos & measurements scoped strictly to your account UID',
      'Simple $9.99/mo (~$0.33/day) all-in-one habit system',
    ],
  },
  'ad-free-switch': {
    badge: 'All-In-One Ad-Free · $9.99/mo',
    headline: 'Replace 3 clunky, ad-heavy fitness apps with one clean workspace',
    painPoint:
      'Why pay $15–$25/mo across separate calorie trackers, workout loggers, and meal planners when FitsForge Pro bundles all three—100% ad-free, private, and synced globally—for $9.99 USD/month?',
    benefits: [
      'Workouts + 7-day meal plans + daily food/water log in one app',
      'Zero banner ads, zero data selling, zero crowdsourced junk entries',
      'Instant kg/cm ↔ lb/ft-in switching + global local currency pricing',
      'Cancel renewal in 1 click anytime with zero lock-in',
    ],
    ctaLabel: 'Switch to FitsForge Pro · $9.99/mo',
    secondaryLabel: 'Compare Free vs Pro',
    secondaryHref: '/pricing',
    diyLabel: 'Fragmented App Stack',
    diyPoints: [
      '$19.99/mo calorie app + $10–$15/mo workout app + meal PDFs',
      'Banner ads, pop-up upsells & behavioral tracking SDKs',
      'Bloated databases filled with duplicate unverified user entries',
      'Export walls & zero unified weekly report',
    ],
    proPoints: [
      'Single flat $9.99 USD/mo (~$0.33/day) for the entire system',
      '100% ad-free with private UID-scoped cloud sync & JSON export',
      '327 curated everyday foods + 162 structured exercise guides',
      'Instant unlock right after checkout, cancel anytime in 1 click',
    ],
  },
};
