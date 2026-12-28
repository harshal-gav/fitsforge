export interface ComparisonRow {
  feature: string;
  fitsforge: string;
  competitor: string;
}

export interface ComparisonPageData {
  slug: string;
  competitorName: string;
  competitorUrl: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  directAnswer: string;
  pricingNote: string;
  summaryRows: ComparisonRow[];
  chooseFitsForge: string[];
  chooseCompetitor: string[];
  stepsToSwitch: string[];
  faqs: Array<{ q: string; a: string }>;
  relatedLinks: Array<{ label: string; href: string }>;
}

export const COMPARISON_PAGES: ComparisonPageData[] = [
  {
    slug: 'fitsforge-vs-cronometer',
    competitorName: 'Cronometer',
    competitorUrl: 'https://cronometer.com',
    metaTitle: 'FitsForge vs Cronometer (2026): Price & Plan',
    metaDescription:
      'Compare FitsForge ($9.99/mo Pro) vs Cronometer ($10.99/mo Gold) across ad-free tracking, custom workout splits, 7-day meal plans, and nutrient accuracy.',
    h1: 'FitsForge vs Cronometer (2026): Which Fitness & Nutrition App Fits You?',
    directAnswer:
      'FitsForge ($0 free tools; $9.99 USD/month Pro) combines calorie and macro tracking with custom weekly workout splits, 7-day allergy-safe meal plans, grocery checklists, and zero ads on both tiers. Cronometer ($0 ad-supported Basic; $10.99/month or $59.99/year Gold) specializes in deep micronutrient logging and barcode scanning but does not generate workout splits or weekly meal plans.',
    pricingNote: 'Prices reflect published 2026 US standard list rates.',
    summaryRows: [
      {
        feature: 'Free Tier & Ads',
        fitsforge: '$0 Free tools (calculators, 327 foods, 162 exercises) — 100% ad-free',
        competitor: '$0 Basic tracker — includes banner ads',
      },
      {
        feature: 'Paid Monthly Plan',
        fitsforge: '$9.99 USD/month (~$0.33/day, cancel anytime)',
        competitor: '$10.99 USD/month ($59.99/year Gold)',
      },
      {
        feature: 'Custom Weekly Workouts',
        fitsforge: 'Included (Full Body, Upper/Lower, PPL + rest timer + progression)',
        competitor: 'Not included (activity logging only)',
      },
      {
        feature: '7-Day Meal Plans & Grocery List',
        fitsforge: 'Included (7 diets, 9 allergy exclusions, 1-tap meal swaps)',
        competitor: 'Not included (manual recipe & repeat items)',
      },
      {
        feature: 'Food & Nutrient Database',
        fitsforge: '327 curated everyday & international dishes + custom foods & 5 key micros',
        competitor: 'Verified USDA/NCCDB catalog tracking up to 95 micronutrients',
      },
      {
        feature: 'Units & Global Use',
        fitsforge: 'Instant kg/cm and lb/ft-in switch worldwide',
        competitor: 'Metric & imperial units worldwide',
      },
    ],
    chooseFitsForge: [
      'You want one $9.99/mo ad-free workspace for custom workouts, 7-day meal plans, grocery lists, food logging, and weight forecasts',
      'You train at home or the gym and want built-in rest timers, 1-tap exercise swaps, and automatic weekly weight progression',
      'You prefer curated everyday cooked meals across omnivore, vegetarian, vegan, eggetarian, halal, and keto diets with 9 allergy filters',
    ],
    chooseCompetitor: [
      'You need clinical-grade tracking of up to 95 trace vitamins, minerals, and amino acids with a barcode scanner',
      'You already follow a separate workout program and prefer Cronometer Gold’s $59.99/year annual discount without meal generation',
    ],
    stepsToSwitch: [
      'Run the free TDEE or Macro Calculator on FitsForge to confirm your calorie, protein, carb, fat, and fiber targets.',
      'Preview your personalized Day 1 workout and meals in 10 seconds on the homepage without creating an account.',
      'Upgrade to Pro ($9.99/mo) to unlock your custom weekly split, 7-day allergy-safe meal plan, daily food/water log, and weekly PDF scorecard.',
    ],
    faqs: [
      {
        q: 'Does FitsForge track micronutrients like Cronometer?',
        a: 'FitsForge tracks calories, protein, carbs, fat, and fiber alongside five key daily micronutrients (iron, calcium, potassium, vitamin C, and sodium) across 327 everyday foods. Cronometer tracks a broader clinical panel of up to 95 micronutrients, while FitsForge adds custom weekly workouts and automated 7-day meal plans.',
      },
      {
        q: 'Which app is cheaper on a monthly plan?',
        a: 'FitsForge Pro costs $9.99 USD/month billed monthly with zero ads, compared to Cronometer Gold at $10.99 USD/month (though Cronometer offers an annual $59.99/year plan). FitsForge also keeps its calculators, 327 food pages, and 162 exercise guides completely ad-free.',
      },
    ],
    relatedLinks: [
      { label: 'FitsForge vs MacroFactor', href: '/compare/fitsforge-vs-macrofactor' },
      { label: 'Best Ad-Free MyFitnessPal Alternative', href: '/guides/best-ad-free-myfitnesspal-alternative' },
      { label: 'Compare Free vs Pro Pricing', href: '/pricing' },
    ],
  },
  {
    slug: 'fitsforge-vs-macrofactor',
    competitorName: 'MacroFactor',
    competitorUrl: 'https://macrofactorapp.com',
    metaTitle: 'FitsForge vs MacroFactor (2026) Comparison',
    metaDescription:
      'Compare FitsForge ($0 free / $9.99/mo Pro all-in-one) vs MacroFactor ($11.99/mo per app, no free tier) on workouts, meal plans, coaching, and price.',
    h1: 'FitsForge vs MacroFactor (2026): All-in-One Plan vs Macro Coaching',
    directAnswer:
      'FitsForge offers permanent free tools ($0) and a single $9.99 USD/month ad-free Pro plan covering custom workouts, 7-day allergy-safe meal plans, grocery lists, and calorie/weight tracking. MacroFactor has no permanent free tier (7-day trial only) and charges $11.99/month separately for Nutrition or Workouts ($89.99/year bundle), focusing on adaptive expenditure coaching without fixed meal plans.',
    pricingNote: 'Prices reflect published 2026 US standard list rates.',
    summaryRows: [
      {
        feature: 'Free Forever Tools',
        fitsforge: 'Yes ($0 TDEE/BMR/macro/protein calculators, 327 foods, 162 exercise guides)',
        competitor: 'No permanent free tier (7-day free trial only)',
      },
      {
        feature: 'Monthly Subscription Price',
        fitsforge: '$9.99 USD/month for workouts + meal plans + food & progress tracking',
        competitor: '$11.99/mo (single app) · $89.99/yr Nutrition + Workouts bundle',
      },
      {
        feature: '7-Day Meal Plans + Grocery List',
        fitsforge: 'Included (7 diets, 9 allergen exclusions, 1-tap meal swaps)',
        competitor: 'Not included (flexible macro coaching only)',
      },
      {
        feature: 'Workouts & Progressive Overload',
        fitsforge: 'Built into the same Pro app (Full Body, Upper/Lower, PPL + rest timer)',
        competitor: 'Requires separate MacroFactor Workouts subscription/app',
      },
      {
        feature: 'Energy Expenditure & Weight Trend',
        fitsforge: 'Mifflin-St Jeor targets + smoothed 7-day moving average & goal date',
        competitor: 'Dynamic weekly expenditure algorithm + weight trend smoothing',
      },
      {
        feature: 'Ads & Data Privacy',
        fitsforge: '100% ad-free, private per-UID storage, JSON export anytime',
        competitor: '100% ad-free',
      },
    ],
    chooseFitsForge: [
      'You want workouts, 7-day meal plans, a grocery checklist, food tracking, and weekly PDF reports in one $9.99/mo web app',
      'You prefer starting with permanent free calculators, food lookups, and exercise guides before paying anything',
      'You want ready-to-follow daily meals matched to vegetarian, vegan, eggetarian, halal, keto, or allergy needs rather than building every day from scratch',
    ],
    chooseCompetitor: [
      'You prefer adherence-neutral dynamic TDEE expenditure coaching that adjusts weekly calories strictly from weight vs calorie intake',
      'You already cook your own macro meals freely and want barcode/AI photo logging plus separate periodized RIR training tools',
    ],
    stepsToSwitch: [
      'Calculate your baseline maintenance TDEE and protein targets free using FitsForge Calculators.',
      'Test a Day 1 sample workout and meal plan on the homepage with your diet and equipment.',
      'Unlock FitsForge Pro ($9.99/mo) to get all 7 days of meals, grocery lists, workout logging, smoothed 7-day weight trends, and weekly PDF exports.',
    ],
    faqs: [
      {
        q: 'Does MacroFactor generate weekly meal plans like FitsForge?',
        a: 'No. MacroFactor is a flexible macro-coaching and logging platform that sets daily calorie and macro targets rather than generating fixed 7-day menus. FitsForge Pro builds complete 7-day allergy-safe meal plans with 1-tap swaps and an automatic grocery checklist.',
      },
      {
        q: 'Can I use FitsForge without paying monthly right away?',
        a: 'Yes. FitsForge provides free TDEE, BMR, macro, and protein calculators, 327 food nutrition profiles, 162 exercise guides, and a 10-second Day 1 plan preview at $0 with no credit card or trial countdown.',
      },
    ],
    relatedLinks: [
      { label: 'FitsForge vs Cronometer', href: '/compare/fitsforge-vs-cronometer' },
      { label: 'Best Ad-Free MyFitnessPal Alternative', href: '/guides/best-ad-free-myfitnesspal-alternative' },
      { label: 'Try Free TDEE Calculator', href: '/calculators/tdee' },
    ],
  },
];

export function getComparisonBySlug(slug: string): ComparisonPageData | undefined {
  return COMPARISON_PAGES.find((c) => c.slug === slug);
}
