export interface GuideTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: GuideTable;
}

export interface GuideCitation {
  label: string;
  source: string;
  url: string;
}

export interface GuideArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: 'Nutrition' | 'Workouts' | 'Privacy' | 'Comparisons';
  readMinutes: number;
  lastUpdated: string;
  directAnswer: string;
  sections: GuideSection[];
  faqs: Array<{ q: string; a: string }>;
  citations: GuideCitation[];
  relatedLinks: Array<{ label: string; href: string }>;
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'homestyle-food-calorie-tracker',
    title: 'Calorie Counter for Homestyle & Everyday Meals: Complete Guide',
    metaTitle: 'Everyday & Homestyle Food Calorie Guide',
    metaDescription:
      'Track accurate calories and macros for everyday cooked meals including grain bowls, curries, oats, eggs, flatbreads, and lean proteins.',
    category: 'Nutrition',
    readMinutes: 6,
    lastUpdated: '2026-12-13',
    directAnswer:
      'Tracking everyday meals accurately requires portion-aware entries for cooked dishes rather than raw dry ingredients. For example, 150 g cooked chicken breast supplies 248 kcal and 46.5 g protein, a 200 g bowl of yellow dal tadka adds 195 kcal and 11 g protein, 100 g fresh paneer provides 265 kcal and 18 g protein, and a 250 g bowl of rolled oats with berries provides ~260 kcal.',
    sections: [
      {
        heading: 'Why Do Generic Calorie Trackers Miss Homestyle Meals?',
        paragraphs: [
          'Many legacy calorie apps rely heavily on packaged supermarket barcodes from a single market. When users search for everyday cooked meals—such as oatmeal, grilled grain bowls, lentil stews, curries, flatbreads, or home-prepared plates—crowdsourced databases often return inconsistent serving weights or unverified estimates.',
          'FitsForge bundles 327+ curated everyday and international entries in a verified browser database—each with standardized cooked serving weights, full macronutrients, fiber, and micronutrient highlights (iron, calcium, potassium, vitamin C).',
        ],
        bullets: [
          'Standardized cooked portions (e.g., 150 g chicken breast, 200 g cooked lentils, 1 medium roti = 40 g, 1 bowl oats = 250 g)',
          'Dietary tags for omnivore, vegetarian, eggetarian, vegan, pescatarian, halal, and low-carb/keto filtering',
          'Allergen exclusions for dairy, eggs, peanuts, tree nuts, gluten, soy, fish, shellfish, and sesame',
        ],
      },
      {
        heading: 'How Many Calories and Protein Are in Everyday Staples?',
        paragraphs: [
          'Use the reference table below from the FitsForge nutrition database to estimate daily meals before scaling portions in your diary.',
        ],
        table: {
          caption: 'Calories and macros for common everyday dishes (FitsForge Food Database)',
          headers: ['Food Item', 'Serving Size', 'Calories', 'Protein', 'Carbs', 'Fat'],
          rows: [
            ['Grilled Chicken Breast', '150 g cooked', '248 kcal', '46.5 g', '0 g', '5.4 g'],
            ['Herb-Roasted Salmon & Asparagus', '1 plate (260 g)', '390 kcal', '35 g', '6 g', '24 g'],
            ['Porridge Oats with Berries', '1 bowl (260 g)', '260 kcal', '9 g', '44 g', '4.5 g'],
            ['Yellow Dal Tadka', '1 bowl (200 g)', '195 kcal', '11 g', '26 g', '5 g'],
            ['Paneer (Fresh)', '100 g cube', '265 kcal', '18 g', '3 g', '21 g'],
            ['Whole Wheat Roti / Flatbread', '1 medium (40 g)', '105 kcal', '3.5 g', '21 g', '0.8 g'],
            ['Boiled Whole Eggs', '2 large (100 g)', '155 kcal', '12.6 g', '1.1 g', '10.6 g'],
          ],
        },
      },
      {
        heading: 'How Can You Increase Protein in Everyday Meals?',
        paragraphs: [
          'Traditional home-cooked plates often skew toward refined grains and starchy sides, leaving daily protein near the sedentary baseline (0.83 g/kg/day per WHO/FAO) rather than the 1.4–2.0 g/kg/day range recommended by the International Society of Sports Nutrition (ISSN) for active individuals building muscle or retaining lean mass during fat loss.',
        ],
        bullets: [
          'Anchor breakfast with eggs, Greek yogurt / skyr, protein oats, or lentil crepes (+18–30 g protein)',
          'Add 100 g paneer, 150 g firm tofu, 50 g dry soya chunks (26 g protein), or lean poultry/fish to lunch and dinner',
          'Pair grains or flatbreads with concentrated protein sides instead of relying on starch alone',
        ],
      },
    ],
    faqs: [
      {
        q: 'How accurate are homemade dish calories?',
        a: 'Cooking oils, butter, and ghee account for the largest calorie variance in home cooking. Logging the base dish plus any extra added fats (1 tbsp oil or ghee ≈ 120–126 kcal) keeps estimates accurate across cuisines.',
      },
      {
        q: 'Does FitsForge support vegetarian, eggetarian, halal, and vegan diets?',
        a: 'Yes. During onboarding you can select omnivore, vegetarian, vegan, eggetarian, pescatarian, halal, or keto and filter your 7-day meal plan and food search automatically.',
      },
    ],
    citations: [
      {
        label: 'WHO / FAO Protein and Amino Acid Requirements in Human Nutrition',
        source: 'World Health Organization',
        url: 'https://www.who.int/publications/i/item/9789241209359',
      },
      {
        label:
          'Jäger et al. (2017) International Society of Sports Nutrition Position Stand: Protein and Exercise',
        source: 'Journal of the International Society of Sports Nutrition',
        url: 'https://pubmed.ncbi.nlm.nih.gov/28642676/',
      },
    ],
    relatedLinks: [
      { label: 'Explore All 327+ Foods', href: '/foods' },
      { label: 'Calculate Your Daily Macros', href: '/calculators/macro' },
      {
        label: 'Macros for Everyday Staple Foods',
        href: '/guides/everyday-staple-foods-macro-guide',
      },
    ],
  },
  {
    slug: 'everyday-staple-foods-macro-guide',
    title: 'Macros for Everyday Staple Foods: Protein, Carbs & Fat Guide (2026)',
    metaTitle: 'Macros for Everyday Staple Foods',
    metaDescription:
      'Complete calorie, protein, carb, fat, and fiber macro tables for chicken, salmon, eggs, yogurt, paneer, lentils, oats, rice, and flatbreads.',
    category: 'Nutrition',
    readMinutes: 5,
    lastUpdated: '2026-12-13',
    directAnswer:
      'Per standard cooked serving, 150 g grilled chicken breast delivers 248 kcal (46.5 g protein), 170 g Icelandic skyr gives 108 kcal (19 g protein), 100 g fresh paneer supplies 265 kcal (18 g protein), 200 g cooked lentils provide 195 kcal (11 g protein, 6 g fiber), and 150 g cooked brown rice adds 168 kcal.',
    sections: [
      {
        heading: 'What Are the Exact Macros for Core Protein and Carb Staples?',
        paragraphs: [
          'Knowing exact macro splits helps you hit daily protein and calorie goals without banning your favorite meals. Below are representative per-serving values used across FitsForge meal plans.',
        ],
        table: {
          caption: 'Macro & fiber breakdown of core everyday staples',
          headers: ['Food', 'Portion', 'Calories', 'Protein', 'Carbs', 'Fat', 'Fiber'],
          rows: [
            ['Grilled Chicken Breast', '150 g', '248', '46.5 g', '0 g', '5.4 g', '0 g'],
            ['Icelandic Skyr (0% Fat)', '170 g', '108', '19 g', '7 g', '0.4 g', '0 g'],
            ['Paneer (Fresh)', '100 g', '265', '18 g', '3 g', '21 g', '0 g'],
            ['Extra-Firm Tofu', '150 g', '144', '16.5 g', '3.5 g', '7.5 g', '1.8 g'],
            ['Yellow Dal / Cooked Lentils', '200 g', '195', '11 g', '26 g', '5 g', '6 g'],
            ['Dry Rolled Oats', '60 g dry', '230', '8 g', '40 g', '4 g', '6 g'],
            ['Cooked Brown Rice', '150 g', '168', '3.8 g', '35 g', '1.4 g', '2.7 g'],
            ['Whole Wheat Roti', '40 g', '105', '3.5 g', '21 g', '0.8 g', '3 g'],
          ],
        },
      },
      {
        heading: 'How Do You Balance High-Carb Grains and Flatbreads?',
        paragraphs: [
          'Grains, oats, rice, sourdough, and flatbreads provide reliable training energy and dietary fiber, but they are relatively low in protein compared to total calories. Pairing them with a dedicated protein source stabilizes post-meal satiety and supports lean mass.',
        ],
        bullets: [
          'Pair oats or toast with Greek yogurt, skyr, egg whites, or a scoop of whey/pea protein',
          'Keep rice or flatbread portions measured (105–210 kcal) and anchor the plate with poultry, fish, tofu, paneer, or lentils',
          'Include 2+ servings of fibrous vegetables daily to hit >= 25 g/day of dietary fiber',
        ],
      },
    ],
    faqs: [
      {
        q: 'Which plant or dairy foods pack the highest protein per calorie?',
        a: 'Fat-free skyr / Greek yogurt (~19 g protein in 108 kcal), soya chunks / TVP (~26 g in 172 kcal), extra-firm tofu (~16.5 g in 144 kcal), and egg whites (~14.4 g in 68 kcal) deliver dense protein with minimal fat.',
      },
      {
        q: 'Do I weigh foods raw or cooked when tracking?',
        a: 'FitsForge uses standardized cooked portions for prepared dishes (rice, pasta, lentils, grilled meats) and clearly states dry vs cooked weight on every food page.',
      },
    ],
    citations: [
      {
        label: 'USDA FoodData Central Nutrient Reference',
        source: 'U.S. Department of Agriculture',
        url: 'https://fdc.nal.usda.gov/',
      },
      {
        label: 'UK McCance and Widdowson Composition of Foods (CoFID)',
        source: 'GOV.UK / Public Health England',
        url: 'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid',
      },
    ],
    relatedLinks: [
      { label: 'Grilled Chicken Breast Nutrition', href: '/foods/us-chicken-breast-grilled' },
      { label: 'Icelandic Skyr Nutrition', href: '/foods/eur-skyr-plain' },
      { label: 'Protein Intake Calculator', href: '/calculators/protein' },
    ],
  },
  {
    slug: 'high-protein-vegetarian-vegan-eggetarian-meal-plan',
    title: 'High-Protein Vegetarian, Vegan & Eggetarian Meal Plan Guide',
    metaTitle: 'High-Protein Veg & Vegan Meal Plan',
    metaDescription:
      'Hit 110–150g protein daily without meat using paneer, soya chunks, tofu, Greek yogurt, skyr, lentils, and eggs.',
    category: 'Nutrition',
    readMinutes: 6,
    lastUpdated: '2026-12-13',
    directAnswer:
      'You can reach 120–150 g of daily protein on a vegetarian, vegan, or eggetarian diet by anchoring every meal with a 25–40 g primary protein source such as soya chunks (52 g protein per 100 g dry), Icelandic skyr (19 g per 170 g), paneer (18 g per 100 g), firm tofu, or egg whites.',
    sections: [
      {
        heading: 'What Are the Best Protein Sources for Veg, Vegan, and Eggetarian Diets?',
        paragraphs: [
          'Relying only on dal or nuts makes hitting 130+ g of protein difficult because lentils carry ~2.5× more carbohydrates than protein, and nuts carry ~2.5× more fat calories. Combining concentrated dairy/egg/soy proteins solves this cleanly.',
        ],
        table: {
          caption: 'High-protein plant, dairy, and egg staples (per standard serving)',
          headers: ['Food', 'Diet Compatibility', 'Serving', 'Calories', 'Protein'],
          rows: [
            [
              'Boiled Soya Chunks (TVP)',
              'Vegan / Veg / Eggetarian',
              '50 g dry',
              '172 kcal',
              '26 g',
            ],
            ['Whey Protein Isolate', 'Veg / Eggetarian', '1 scoop (30 g)', '118 kcal', '26 g'],
            [
              'Pea Protein Isolate',
              'Vegan / Veg / Eggetarian',
              '1 scoop (32 g)',
              '125 kcal',
              '24 g',
            ],
            ['Tempeh (Steamed)', 'Vegan / Veg / Eggetarian', '120 g', '232 kcal', '23 g'],
            ['Icelandic Skyr (0% Fat)', 'Veg / Eggetarian', '170 g pot', '108 kcal', '19 g'],
            ['Egg Bhurji / Spiced Scramble (3 Eggs)', 'Eggetarian', '175 g', '275 kcal', '19 g'],
            ['Extra-Firm Tofu', 'Vegan / Veg / Eggetarian', '150 g', '144 kcal', '16.5 g'],
          ],
        },
      },
      {
        heading: 'What Does a Sample 2,100 kcal / 135 g Protein Day Look Like?',
        paragraphs: [
          'Combining diverse whole-food staples prevents diet fatigue and supplies complete essential amino acids across the day.',
        ],
        bullets: [
          'Breakfast: Scrambled Tofu on Sourdough (or 2 Lentil Chillas + Low-Fat Yogurt) — ~21–24 g protein',
          'Lunch: Lentil Bolognese with Whole-Wheat Pasta or Soya Chunk Rice Bowl — ~23–26 g protein',
          'Snack: 170 g Skyr (or Pea Protein Shake with Soy Milk) + Berries — ~24–31 g protein',
          'Dinner: Palak Paneer (or Tempeh & Quinoa Bowl) + Whole-Grain Side + Salad — ~22–24 g protein',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do plant proteins build as much muscle as whey or meat?',
        a: 'Yes, when total daily protein reaches ~1.6–2.0 g/kg and complementary sources (legumes + grains or soy/pea blends) provide adequate leucine (~2.5–3 g per meal), hypertrophy outcomes match animal-based diets.',
      },
      {
        q: 'Can FitsForge exclude dairy, nuts, or soy from vegetarian meal plans?',
        a: 'Yes. FitsForge filters out any selected allergens (dairy, eggs, peanuts, nuts, gluten, soy, fish, shellfish, sesame) before generating your 7-day meal schedule and grocery list.',
      },
    ],
    citations: [
      {
        label:
          'Hevia-Larraín et al. (2021) High-Protein Plant-Based vs Omnivorous Diets for Resistance Training',
        source: 'Sports Medicine (PubMed)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/33599941/',
      },
      {
        label: 'NHS Eatwell Guide: Vegetarian & Vegan Protein Choices',
        source: 'UK National Health Service',
        url: 'https://www.nhs.uk/live-well/eat-well/',
      },
    ],
    relatedLinks: [
      { label: 'Calculate Your Protein Need', href: '/calculators/protein' },
      { label: 'Soya Chunks Nutrition', href: '/foods/ind-soya-chunks' },
      { label: 'Icelandic Skyr Nutrition', href: '/foods/eur-skyr-plain' },
    ],
  },
  {
    slug: 'halal-meal-plan-for-muscle-gain',
    title: 'Halal Meal Plan for Muscle Gain: Macros & Weekly Framework',
    metaTitle: 'Halal Meal Plan for Muscle Gain',
    metaDescription:
      'Build lean muscle on a halal diet with high-protein chicken, lamb, fish, eggs, and dairy meals across diverse global cuisines.',
    category: 'Nutrition',
    readMinutes: 5,
    lastUpdated: '2026-12-13',
    directAnswer:
      'A halal muscle-gain meal plan pairs a modest 250 kcal daily surplus above TDEE with 1.8–2.2 g/kg of protein from halal-certified poultry, lean beef/lamb, fish, eggs, and dairy—excluding pork and alcohol-derived ingredients while keeping carbohydrates high enough to fuel progressive overload.',
    sections: [
      {
        heading: 'How Should You Structure Calories and Macros for Halal Lean Bulking?',
        paragraphs: [
          'Rapid weight gain leads to unnecessary fat accumulation. Adding ~250 kcal above your Mifflin-St Jeor TDEE targets roughly 0.25 kg (0.5 lb) of weekly weight gain—ideal for building strength with minimal fat gain.',
        ],
        bullets: [
          'Protein: 2.0 g/kg body weight (e.g., 150 g/day for a 75 kg lifter)',
          'Dietary fat: ~25% of total calories from olive oil, ghee, avocado, eggs, and fatty fish',
          'Carbohydrates: remaining ~45–55% of calories from rice, oats, flatbreads, sweet potatoes, and fruit',
        ],
      },
      {
        heading: 'Which Halal Meals Deliver 35–45 g of Protein per Serving?',
        paragraphs: [
          'FitsForge tags halal-compatible foods explicitly so pork products are excluded automatically across all meal styles.',
        ],
        table: {
          caption: 'High-protein halal meal ideas from the FitsForge database',
          headers: ['Meal', 'Style', 'Calories', 'Protein', 'Carbs', 'Fat'],
          rows: [
            ['Tandoori Chicken (Skinless, 200 g)', 'Grilled & Spiced', '290 kcal', '44 g', '4 g', '10 g'],
            ['Greek Chicken Souvlaki & Pita', 'Mediterranean', '415 kcal', '36 g', '38 g', '12 g'],
            ['Chicken, Black Bean & Rice Bowl', 'Grain Bowl', '520 kcal', '42 g', '54 g', '14 g'],
            ['Herb-Roasted Salmon & Asparagus', 'Seafood Plate', '390 kcal', '35 g', '6 g', '24 g'],
            ['Roast Turkey, Greens & Potatoes', 'Roast Plate', '425 kcal', '42 g', '40 g', '9.5 g'],
          ],
        },
      },
    ],
    faqs: [
      {
        q: 'Does FitsForge exclude pork automatically when Halal is selected?',
        a: 'Yes. Selecting Halal during onboarding or in Settings filters out all pork-based dishes across meal plan generation and grocery list creation.',
      },
      {
        q: 'How can I verify halal protein supplements?',
        a: 'Choose whey or plant protein powders carrying recognized halal certification and avoid gelatin capsules derived from non-halal bovine or porcine sources.',
      },
    ],
    citations: [
      {
        label: 'Iraki et al. (2019) Nutrition Recommendations for Bodybuilders in the Off-Season',
        source: 'Sports (MDPI / PubMed Central)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/31247944/',
      },
    ],
    relatedLinks: [
      { label: 'Calculate Your TDEE & Surplus', href: '/calculators/tdee' },
      { label: 'Tandoori Chicken Nutrition', href: '/foods/ind-tandoori-chicken' },
      { label: 'Upper/Lower vs PPL Split', href: '/guides/upper-lower-vs-push-pull-legs' },
    ],
  },
  {
    slug: 'keto-low-carb-meal-plan',
    title: 'Keto & Low-Carb Meal Plan: Veg & Non-Veg Foods Under 40g Carbs',
    metaTitle: 'Keto & Low-Carb Meal Plan & Foods',
    metaDescription:
      'Follow a low-carb ketogenic diet using eggs, salmon, chicken, paneer, tofu, avocado, and leafy greens while keeping net carbs under 40g.',
    category: 'Nutrition',
    readMinutes: 5,
    lastUpdated: '2026-12-13',
    directAnswer:
      'A ketogenic meal plan keeps daily carbohydrates between 20–40 g by replacing rice, bread, pasta, and potatoes with high-protein, low-carb staples such as eggs, salmon, grilled poultry, paneer, firm tofu, avocado, and sautéed leafy greens cooked in olive oil, butter, or ghee.',
    sections: [
      {
        heading: 'Which Everyday Foods Fit Under a 20–40 g Daily Carb Limit?',
        paragraphs: [
          'Because traditional grains (bread, rice, oats, pasta, flatbreads) contain 20–45 g carbs per serving, a keto plan swaps the base starch for fibrous vegetables, avocado, cheese, tofu, eggs, fish, or grilled meats.',
        ],
        table: {
          caption: 'Keto-compatible foods in FitsForge',
          headers: ['Food Item', 'Serving', 'Calories', 'Protein', 'Carbs', 'Fat'],
          rows: [
            ['Herb-Roasted Salmon & Asparagus', '260 g', '390 kcal', '35 g', '6 g', '24 g'],
            ['Paneer (Fresh)', '100 g', '265 kcal', '18 g', '3 g', '21 g'],
            ['Spiced Egg Scramble (3 Eggs)', '175 g', '275 kcal', '19 g', '5 g', '20 g'],
            ['Tandoori Chicken (Skinless)', '200 g', '290 kcal', '44 g', '4 g', '10 g'],
            ['Palak Paneer', '220 g', '290 kcal', '15 g', '11 g', '21 g'],
            ['Spiced Tofu Bhurji', '180 g', '210 kcal', '18 g', '7 g', '12 g'],
          ],
        },
      },
      {
        heading: 'What Micronutrients Should You Watch on a Keto Diet?',
        paragraphs: [
          'Cutting grains and legumes quickly drops fiber, potassium, and magnesium intake. Prioritize low-carb vegetables and hydration.',
        ],
        bullets: [
          'Include sautéed spinach (6.4 mg iron and 839 mg potassium per cup), broccoli, zucchini, and avocado',
          'Add 2 tbsp chia seeds (9.8 g fiber) or ground flaxseed to plain yogurt or smoothies',
          'Drink 3+ liters of water daily and keep sodium and electrolytes balanced',
        ],
      },
    ],
    faqs: [
      {
        q: 'How does FitsForge compute macros when Keto is selected?',
        a: 'FitsForge caps daily carbohydrate targets at 20–40 g (~6% of calories), sets protein around 1.8 g/kg body weight to preserve lean mass, and allocates remaining calories to dietary fat.',
      },
      {
        q: 'Is keto required for fat loss?',
        a: 'No. Randomized controlled trials consistently show fat loss depends on an overall calorie deficit and adequate protein, whether carbohydrates are low or moderate.',
      },
    ],
    citations: [
      {
        label:
          'Hall et al. (2016) Energy expenditure and body composition changes after an isocaloric ketogenic diet',
        source: 'American Journal of Clinical Nutrition',
        url: 'https://pubmed.ncbi.nlm.nih.gov/27385608/',
      },
    ],
    relatedLinks: [
      { label: 'Macro Calculator (with Keto option)', href: '/calculators/macro' },
      { label: 'Palak Paneer Nutrition', href: '/foods/ind-palak-paneer' },
      { label: 'Egg Bhurji Nutrition', href: '/foods/ind-egg-bhurji' },
    ],
  },
  {
    slug: 'upper-lower-vs-push-pull-legs',
    title: 'Upper/Lower vs Push Pull Legs: Which Split Builds More Muscle?',
    metaTitle: 'Upper/Lower vs Push Pull Legs Split',
    metaDescription:
      'Compare Upper/Lower (4 days/week) vs Push Pull Legs (5–6 days/week) on muscle hypertrophy, recovery, weekly volume, and schedule fit.',
    category: 'Workouts',
    readMinutes: 6,
    lastUpdated: '2026-12-13',
    directAnswer:
      'Both Upper/Lower and Push/Pull/Legs build equivalent muscle when total weekly sets per muscle group (10–20 sets) are matched. Upper/Lower is ideal for 4 training days per week and hits every muscle twice weekly, while Push/Pull/Legs suits 5–6 days per week with shorter, more focused sessions.',
    sections: [
      {
        heading: 'How Do Upper/Lower and Push Pull Legs Compare Side by Side?',
        paragraphs: [
          'Research on resistance training frequency shows training each muscle group roughly twice per week outperforms once-weekly "bro splits" primarily because it helps lifters accumulate higher quality weekly volume.',
        ],
        table: {
          caption: 'Upper/Lower vs Push/Pull/Legs comparison',
          headers: ['Factor', 'Upper / Lower', 'Push / Pull / Legs (PPL)'],
          rows: [
            ['Ideal days per week', '4 days (or 5 with arm/core day)', '5 to 6 days'],
            ['Muscle frequency', '2× per week per muscle', '2× per week (on 6-day PPL)'],
            ['Session length', '50–65 minutes', '40–55 minutes'],
            ['Recovery days', '3 rest days/week', '1–2 rest days/week'],
            ['Best for', 'Busy schedules, balanced strength', 'High-volume intermediate/advanced'],
          ],
        },
      },
      {
        heading: 'Which Split Should You Choose Based on Your Schedule?',
        paragraphs: [
          'Consistency over 12+ weeks beats theoretical optimization every time. Pick the split you can realistically complete without skipping workouts.',
        ],
        bullets: [
          'Choose Upper/Lower if you train 4 days/week (Mon/Tue/Thu/Fri) or want extra recovery between sessions',
          'Choose Push/Pull/Legs if you enjoy lifting 5–6 days/week and prefer dedicating each day to fewer muscle groups',
          'Choose Full Body if you train 2–3 days/week so every muscle still receives 2–3 weekly stimuli',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can beginners run Push/Pull/Legs 6 days a week?',
        a: 'Most beginners recover faster and progress more consistently on a 3-day Full Body or 4-day Upper/Lower split before stepping up to 5–6 day PPL volume.',
      },
      {
        q: 'How does FitsForge assign my workout split?',
        a: 'FitsForge maps 2–3 days to Full Body, 4 days (or 5-day beginners) to Upper/Lower, and 5–6 intermediate/advanced days to Push/Pull/Legs—matching exercises to your available gear.',
      },
    ],
    citations: [
      {
        label:
          'Schoenfeld et al. (2016) Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy',
        source: 'Sports Medicine (PubMed)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/27102172/',
      },
      {
        label: 'WHO (2020) Guidelines on Physical Activity and Sedentary Behaviour',
        source: 'World Health Organization',
        url: 'https://www.who.int/publications/i/item/9789240015128',
      },
    ],
    relatedLinks: [
      { label: '4-Day Workout Split Guide', href: '/guides/4-day-workout-split-guide' },
      { label: 'Browse 162 Exercises', href: '/exercises' },
      { label: 'Best Split for Beginners', href: '/guides/best-workout-split-for-beginners' },
    ],
  },
  {
    slug: '4-day-workout-split-guide',
    title: '4-Day Workout Split Guide: Upper/Lower Schedule & Progression',
    metaTitle: '4-Day Workout Split (Upper/Lower)',
    metaDescription:
      'A complete 4-day Upper/Lower workout split with sample exercises, rep ranges, rest times, and weekly progressive overload rules.',
    category: 'Workouts',
    readMinutes: 6,
    lastUpdated: '2026-12-13',
    directAnswer:
      'The most effective 4-day workout split is an Upper/Lower routine, training Upper Body on Monday and Thursday and Lower Body on Tuesday and Friday. Every major muscle group gets trained twice weekly with 10–14 working sets while keeping three full days for recovery and progression.',
    sections: [
      {
        heading: 'What Is the Ideal Weekly Schedule for a 4-Day Split?',
        paragraphs: [
          'Spacing two consecutive training days followed by a mid-week rest day keeps fatigue low and joint recovery high.',
        ],
        table: {
          caption: 'Balanced 4-Day Upper/Lower weekly schedule',
          headers: ['Day', 'Session Focus', 'Primary Exercises', 'Target Sets × Reps'],
          rows: [
            [
              'Monday',
              'Upper A (Push Focus)',
              'Bench Press, Bent-Over Row, Overhead Press, Triceps Pushdown',
              '3–4 × 6–12',
            ],
            [
              'Tuesday',
              'Lower A (Quad Focus)',
              'Back Squat, Romanian Deadlift, Leg Curl, Calf Raise, Plank',
              '3–4 × 6–15',
            ],
            ['Wednesday', 'Rest / Walk', '7,000–10,000 steps & mobility', 'Active recovery'],
            [
              'Thursday',
              'Upper B (Pull Focus)',
              'Pull-Up/Lat Pulldown, Incline Dumbbell Press, Face Pull, Bicep Curl',
              '3–4 × 8–15',
            ],
            [
              'Friday',
              'Lower B (Posterior Focus)',
              'Hip Thrust, Bulgarian Split Squat, Leg Extension, Hanging Knee Raise',
              '3–4 × 8–15',
            ],
          ],
        },
      },
      {
        heading: 'How Should You Progress Weights Each Week?',
        paragraphs: ['Double progression is simple and reliable across all experience levels:'],
        bullets: [
          'Pick a rep range such as 8–12 reps per set',
          'Keep weight constant until you hit 10–12 clean reps across all working sets with 1–2 reps in reserve',
          'Increase load by 2.5 kg (5 lb) on compounds or 1–2 kg on isolations the following week',
        ],
      },
    ],
    faqs: [
      {
        q: 'How long should a 4-day Upper/Lower workout take?',
        a: 'Typically 45 to 60 minutes including warm-up sets and 60–120 second rest intervals.',
      },
      {
        q: 'Can I do a 4-day split with dumbbells only at home?',
        a: 'Yes. Dumbbell bench presses, goblet squats, dumbbell RDLs, single-arm rows, and Bulgarian split squats cover every movement pattern cleanly.',
      },
    ],
    citations: [
      {
        label:
          'Schoenfeld et al. (2017) Dose-response relationship between weekly resistance training volume and muscle mass',
        source: 'Journal of Sports Sciences',
        url: 'https://pubmed.ncbi.nlm.nih.gov/27433992/',
      },
    ],
    relatedLinks: [
      { label: 'Barbell Bench Press Guide', href: '/exercises/barbell-bench-press' },
      { label: 'Barbell Back Squat Guide', href: '/exercises/barbell-back-squat' },
      { label: 'Upper/Lower vs PPL Comparison', href: '/guides/upper-lower-vs-push-pull-legs' },
    ],
  },
  {
    slug: 'best-workout-split-for-beginners',
    title: 'Best Workout Split for Beginners (2, 3, or 4 Days a Week)',
    metaTitle: 'Best Beginner Workout Split (2–4 Days)',
    metaDescription:
      'Learn the best beginner workout splits for 2, 3, or 4 days per week with compound lifts, recovery tips, and realistic progression.',
    category: 'Workouts',
    readMinutes: 5,
    lastUpdated: '2026-12-13',
    directAnswer:
      'A 3-day Full Body workout split (Monday, Wednesday, and Friday) is the best starting routine for most beginners. Practicing foundational squat, hip hinge, push, pull, and core movements three times weekly builds lifting skill and measurable strength gains quickly without overwhelming recovery capacity.',
    sections: [
      {
        heading: 'Why Do Beginners Grow Fastest on Full Body Splits?',
        paragraphs: [
          'In your first 6–12 months of lifting, neurological coordination improves rapidly. Repeating fundamental movement patterns 3 times weekly reinforces good technique while keeping per-session soreness manageable.',
        ],
        bullets: [
          '2 days/week: Full Body A + Full Body B (great for packed schedules)',
          '3 days/week: Full Body A / B / C (gold standard for beginners)',
          '4 days/week: Upper / Lower A & B (once accustomed to 3-day training)',
        ],
      },
      {
        heading: 'Which 5 Movement Patterns Should Every Beginner Cover?',
        paragraphs: [
          'Every balanced session includes one exercise from each movement category rather than 4 variations of chest or biceps.',
        ],
        table: {
          caption: 'Core beginner movement patterns and equipment swaps',
          headers: ['Pattern', 'Gym Option', 'Home Dumbbell / Bodyweight Swap'],
          rows: [
            ['Knee Dominant (Quads)', 'Leg Press / Back Squat', 'Goblet Squat / Bodyweight Squat'],
            ['Hip Hinge (Hamstrings/Glutes)', 'Romanian Deadlift', 'Dumbbell RDL / Glute Bridge'],
            [
              'Horizontal/Vertical Push',
              'Machine / Dumbbell Press',
              'Standard Push-Up / Pike Push-Up',
            ],
            [
              'Horizontal/Vertical Pull',
              'Lat Pulldown / Cable Row',
              'Single-Arm Dumbbell Row / Inverted Row',
            ],
            ['Core Stability', 'Hanging Knee Raise', 'Forearm Plank / Dead Bug'],
          ],
        },
      },
    ],
    faqs: [
      {
        q: 'How many sets per exercise should a beginner do?',
        a: 'Start with 2–3 working sets per exercise (6–10 weekly sets per muscle group) and add a third or fourth set only after technique feels automatic.',
      },
      {
        q: 'What if I miss a scheduled workout day?',
        a: 'Simply resume the next day in sequence rather than cramming two workouts into one day.',
      },
    ],
    citations: [
      {
        label: 'ACSM (2009) Progression Models in Resistance Training for Healthy Adults',
        source: 'Medicine & Science in Sports & Exercise',
        url: 'https://pubmed.ncbi.nlm.nih.gov/19204579/',
      },
    ],
    relatedLinks: [
      { label: 'Goblet Squat Guide', href: '/exercises/goblet-squat' },
      { label: 'Single-Arm Dumbbell Row Guide', href: '/exercises/single-arm-dumbbell-row' },
      { label: 'Calculate Your TDEE', href: '/calculators/tdee' },
    ],
  },
  {
    slug: 'private-offline-fitness-tracker-no-data-selling',
    title: 'Private Fitness Tracker With No Data Selling: Zero Ad Tracking',
    metaTitle: 'Private Fitness Tracker (Zero Ad Tracking)',
    metaDescription:
      'Why storing calorie logs, weight trends, and progress photos privately per UID in Cloud Firestore keeps your health data safe with zero ad selling.',
    category: 'Privacy',
    readMinutes: 4,
    lastUpdated: '2026-12-13',
    directAnswer:
      'Most free calorie apps monetize user food logs, body weights, and behavioral profiles through ad networks or data brokers. FitsForge keeps workouts, nutrition diaries, measurements, and progress photos strictly scoped to your authenticated UID inside Google Cloud Firestore with cross-device auto-sync, JSON export, and zero ad-network sharing.',
    sections: [
      {
        heading: 'What Data Do Traditional Fitness Apps Collect?',
        paragraphs: [
          'Free ad-supported trackers commonly bundle email addresses, location signals, body weights, reproductive or health patterns, and meal logs on remote marketing servers. Once uploaded, deleting an account rarely removes historical ad-tech aggregations.',
        ],
        bullets: [
          'Third-party ad SDKs and cross-app behavioral profiling',
          'Commercial resale of anonymized diet and weight trends',
          'Vendor lock-in with paywalled data exports',
        ],
      },
      {
        heading: 'How Does FitsForge Protect Your Fitness and Nutrition Logs?',
        paragraphs: [
          'FitsForge computes all product math—BMR/TDEE, workout splits, meal planning, moving averages, and weekly reports—client-side in TypeScript and stores your records privately per Firebase UID in Cloud Firestore so logging in on another device auto-populates everything.',
        ],
        table: {
          caption: 'Where each piece of FitsForge data lives',
          headers: ['Data Type', 'Storage Location', 'Sold or Shared With Ads?'],
          rows: [
            ['Profile, goals & calorie targets', 'Cloud Firestore (users/{uid})', 'Never'],
            [
              'Workouts, food diary & meal plans',
              'Cloud Firestore (users/{uid}/fitness_data/*)',
              'Never',
            ],
            [
              'Weight check-ins & progress photos',
              'Cloud Firestore (users/{uid}/progress_entries/*)',
              'Never',
            ],
            ['Account login UID & email', 'Firebase Auth', 'Auth only'],
            [
              'Pro billing state',
              'Cloud Firestore (users/{uid}/subscription/current)',
              'Subscription status only',
            ],
          ],
        },
      },
    ],
    faqs: [
      {
        q: 'Does my FitsForge data auto-populate when I log in on another device?',
        a: 'Yes. Because your profile, workout plan, food diary, meal plan, and body check-ins are stored privately in Cloud Firestore under your account UID, signing in on a new phone, tablet, or computer restores everything immediately.',
      },
      {
        q: 'Can I still export a full portable copy of my data?',
        a: 'Yes. Open Settings → Export Data (JSON) anytime to download a complete portable backup file, or wipe/delete your account and Firestore records with one click.',
      },
      {
        q: 'Are workout plans, meal plans, and weekly reports shared with external LLMs?',
        a: 'No. All workout splits, calorie targets, 7-day meal plans, moving averages, and weekly reports run using deterministic algorithms inside your browser—nothing personal is ever sent to external LLMs or ad networks.',
      },
    ],
    citations: [
      {
        label: 'Google Cloud Firestore Security Rules Overview',
        source: 'Firebase Documentation',
        url: 'https://firebase.google.com/docs/firestore/security/get-started',
      },
    ],
    relatedLinks: [
      { label: 'How FitsForge Works (About)', href: '/about' },
      { label: 'Data & Nutrition Methodology', href: '/editorial-policy' },
      { label: 'Compare Free vs Pro', href: '/pricing' },
    ],
  },
  {
    slug: 'best-ad-free-myfitnesspal-alternative',
    title: 'Best Ad-Free MyFitnessPal Alternative Worldwide (2026)',
    metaTitle: 'Best Ad-Free Calorie Tracker Alternative',
    metaDescription:
      'Compare FitsForge vs generic ad-heavy calorie apps: 327+ everyday & international foods, no banner ads, custom workouts, and $9.99/mo Pro.',
    category: 'Comparisons',
    readMinutes: 5,
    lastUpdated: '2026-12-15',
    directAnswer:
      'For people anywhere in the world, the biggest pain point in legacy calorie trackers is cluttered crowdsourced food databases, banner ads, and juggling separate workout apps. FitsForge combines 327+ verified everyday and international foods, custom weekly workouts, 7-day meal plans, and private ad-free tracking—Free tools or $9.99/mo Pro.',
    sections: [
      {
        heading: 'Why Look for an Ad-Free Calorie & Workout Alternative?',
        paragraphs: [
          'Generic calorie apps often suffer from bloated, unverified user submissions and distracting banner ads. Searching for everyday cooked meals like grilled chicken bowls, oatmeal with berries, lentil stew, or jacket potatoes returns dozens of inconsistent entries.',
        ],
        bullets: [
          'Crowdsourced entries often omit fiber, micronutrients, or accurate cooked weights',
          'Workouts, meal plans, and macro guidance typically require separate apps or higher subscription tiers',
          'Heavy client trackers and ad scripts slow down quick meal logging on mobile',
        ],
      },
      {
        heading: 'How Does FitsForge Compare Feature-by-Feature?',
        paragraphs: [
          'FitsForge puts your workouts, 7-day meal plans, and daily food tracking in one simple ad-free app with instant kg/cm and lb/ft-in switching.',
        ],
        table: {
          caption: 'FitsForge Free vs Pro capabilities for users worldwide',
          headers: ['Capability', 'FitsForge Free ($0)', 'FitsForge Pro ($9.99/mo)'],
          rows: [
            [
              '327+ everyday & international foods',
              'Read-Only Public Nutrition Lookup',
              'Daily Food & Water Log + Any Past Day + Vitamins + Custom Recipes',
            ],
            [
              'Custom Workouts & Exercise Guides',
              '162 Exercise Form Guides (Read-Only)',
              'Custom Weekly Workouts + Live Rest Timer + 1-Tap Swaps + Progression',
            ],
            [
              '7-Day Allergy-Safe Meal Plan',
              'Free Calculators Only',
              'Full 7 Days + 1-Tap Meal Swaps + Automatic Grocery Checklist',
            ],
            ['Calorie / BMR / Macro / Protein Calculators', 'Included', 'Included'],
            [
              'Weight Trend, Measurements & Photos',
              'Pro Only',
              'Smooth Weight Trend + Goal Date + Body Measurements + Private Photos',
            ],
            [
              'Weekly Reports & Data Backup',
              'Pro Only',
              'Weekly PDF & PNG Progress Reports + JSON Backup Export/Import',
            ],
          ],
        },
      },
    ],
    faqs: [
      {
        q: 'Can I switch between kg/cm and lb/ft-in anytime?',
        a: 'Yes. FitsForge has a persistent metric/imperial toggle in the sidebar and Settings that converts body weight, height, measurements, and workout loads immediately.',
      },
      {
        q: 'Does FitsForge work worldwide across different currencies?',
        a: 'Yes. FitsForge displays clear pricing in USD ($9.99/mo Pro) and processes major international cards and local payment methods globally via Dodo Payments.',
      },
    ],
    citations: [
      {
        label: 'USDA FoodData Central Nutrient Reference',
        source: 'U.S. Department of Agriculture',
        url: 'https://fdc.nal.usda.gov/',
      },
      {
        label: 'UK McCance and Widdowson Composition of Foods Integrated Dataset',
        source: 'GOV.UK / Public Health England',
        url: 'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid',
      },
    ],
    relatedLinks: [
      { label: 'Browse All 327+ Foods', href: '/foods' },
      { label: 'Free TDEE Calculator', href: '/calculators/tdee' },
      { label: 'See Full Pricing', href: '/pricing' },
    ],
  },
  {
    slug: 'push-pull-legs-workout-plan',
    title: 'Push Pull Legs Workout Plan: 5-Day & 6-Day Split Guide',
    metaTitle: 'Push Pull Legs Workout Plan (5–6 Days)',
    metaDescription:
      'Structure a 5-day or 6-day Push Pull Legs (PPL) workout plan with exercise order, weekly volume (10–20 sets/muscle), and progressive overload rules.',
    category: 'Workouts',
    readMinutes: 6,
    lastUpdated: '2026-12-28',
    directAnswer:
      'A Push/Pull/Legs (PPL) split groups training by movement pattern: Push (chest, shoulders, triceps), Pull (back, rear delts, biceps), and Legs (quads, hamstrings, glutes, calves). Running PPL 5 to 6 days per week delivers 10–20 weekly working sets per muscle group while giving each pattern 48–72 hours of recovery.',
    sections: [
      {
        heading: 'How Do You Organize a 5-Day or 6-Day Push Pull Legs Week?',
        paragraphs: [
          'Unlike once-weekly body-part splits, a 6-day PPL routine hits every major muscle group twice every seven days without marathon 90-minute gym sessions. If you prefer two rest days, a 5-day rotating PPL schedule simply picks up with the next session in order.',
        ],
        table: {
          caption: 'Sample 6-Day Push Pull Legs weekly structure',
          headers: ['Day', 'Session Focus', 'Core Exercises', 'Target Sets × Reps'],
          rows: [
            [
              'Day 1',
              'Push A (Chest Focus)',
              'Barbell Bench Press, Seated Dumbbell Shoulder Press, Incline Dumbbell Fly, Cable Triceps Pushdown',
              '3–4 × 6–12',
            ],
            [
              'Day 2',
              'Pull A (Width Focus)',
              'Lat Pulldown or Pull-Up, Chest-Supported Row, Face Pull, Barbell Bicep Curl',
              '3–4 × 8–15',
            ],
            [
              'Day 3',
              'Legs A (Quad Focus)',
              'Barbell Back Squat or Leg Press, Romanian Deadlift, Leg Extension, Standing Calf Raise',
              '3–4 × 6–15',
            ],
            [
              'Day 4',
              'Push B (Shoulder Focus)',
              'Overhead Press, Incline Dumbbell Press, Dumbbell Lateral Raise, Overhead Rope Extension',
              '3–4 × 8–15',
            ],
            [
              'Day 5',
              'Pull B (Thickness Focus)',
              'Barbell Bent-Over Row, Close-Grip Lat Pulldown, Reverse Pec Deck Fly, Hammer Curl',
              '3–4 × 8–15',
            ],
            [
              'Day 6',
              'Legs B (Posterior Focus)',
              'Hip Thrust, Bulgarian Split Squat, Seated Leg Curl, Seated Calf Raise, Hanging Knee Raise',
              '3–4 × 8–15',
            ],
          ],
        },
      },
      {
        heading: 'How Much Weekly Volume and Progression Should You Use on PPL?',
        paragraphs: [
          'Research on weekly resistance-training volume indicates most intermediate lifters build muscle efficiently at 10–20 hard sets per muscle group per week—roughly 5–8 sets per session across two weekly appearances.',
        ],
        bullets: [
          'Start with 3 working sets per movement so recovery stays ahead of joint soreness',
          'Use double progression: keep load fixed until every set hits the top of the target rep range with 1–2 reps in reserve, then add 2.5 kg (5 lb)',
          'Rest 90–120 seconds between heavy compound lifts and 45–60 seconds on isolations',
        ],
      },
    ],
    faqs: [
      {
        q: 'Is Push Pull Legs better than Upper/Lower for muscle growth?',
        a: 'When weekly sets per muscle group are equal, both splits produce comparable hypertrophy. Choose Upper/Lower if you train 4 days per week and Push/Pull/Legs if you train 5–6 days per week and enjoy shorter focused sessions.',
      },
      {
        q: 'Can I run Push Pull Legs at home with dumbbells?',
        a: 'Yes. Dumbbell bench presses, incline presses, lateral raises, one-arm dumbbell rows, goblet squats, Bulgarian split squats, and dumbbell RDLs map directly into a home PPL schedule.',
      },
    ],
    citations: [
      {
        label:
          'Schoenfeld et al. (2016) Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy',
        source: 'Sports Medicine (PubMed)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/27102172/',
      },
      {
        label:
          'Schoenfeld et al. (2017) Dose-response relationship between weekly resistance training volume and muscle mass',
        source: 'Journal of Sports Sciences',
        url: 'https://pubmed.ncbi.nlm.nih.gov/27433992/',
      },
    ],
    relatedLinks: [
      { label: 'Upper/Lower vs Push Pull Legs', href: '/guides/upper-lower-vs-push-pull-legs' },
      { label: '4-Day Workout Split Guide', href: '/guides/4-day-workout-split-guide' },
      { label: 'Browse All 162 Exercises', href: '/exercises' },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((g) => g.slug === slug);
}
