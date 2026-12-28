export interface UseCaseSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface UseCaseTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface UseCasePageData {
  slug: string;
  badge: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  directAnswer: string;
  sections: UseCaseSection[];
  table: UseCaseTable;
  steps: string[];
  faqs: Array<{ q: string; a: string }>;
  relatedLinks: Array<{ label: string; href: string }>;
}

export const USE_CASE_PAGES: UseCasePageData[] = [
  {
    slug: 'home-workout-meal-plan',
    badge: 'Home & Minimal Equipment',
    metaTitle: 'Home Workout & 7-Day Meal Plan App (No Gym)',
    metaDescription:
      'Build custom home workouts for bodyweight, dumbbells, bands, or kettlebells paired with 7-day meal plans and macro tracking in FitsForge Pro ($9.99/mo).',
    h1: 'Home Workout & 7-Day Meal Plan App (No Gym Required)',
    directAnswer:
      'FitsForge builds structured 2-to-6-day home workouts matched strictly to the equipment you own—bodyweight, dumbbells, resistance bands, kettlebells, or a pull-up bar—alongside a matching 7-day meal plan, live rest timer, 1-tap exercise swaps, and weekly weight progression for $9.99 USD/month.',
    sections: [
      {
        heading: 'How Does FitsForge Adapt Strength Training for Home Equipment?',
        paragraphs: [
          'Generic workout apps assume commercial cable towers and barbells, leaving home lifters constantly skipping movements. FitsForge filters its 162-movement library by your exact gear selection and arranges Full Body (2–3 days/week) or Upper/Lower (4 days/week) splits around balanced push, pull, squat, hinge, and core patterns.',
        ],
        bullets: [
          'Bodyweight-only setups pair push-up progressions, inverted rows, split squats, glute bridges, and core holds',
          'Dumbbell or kettlebell setups unlock goblet squats, Bulgarian split squats, RDLs, floor/bench presses, single-arm rows, and overhead presses',
          'Every session includes a live set logger, built-in rest timer, 1-tap exercise swap, and next-week weight/rep progression prompts',
        ],
      },
      {
        heading: 'Why Pair Home Workouts With a 7-Day Calorie-Matched Meal Plan?',
        paragraphs: [
          'Training consistently at home only delivers fat loss or lean muscle growth when daily calories and protein match your goal. FitsForge connects your Mifflin-St Jeor calorie target directly to a 7-day menu using 327 everyday foods and builds a categorized grocery list automatically.',
        ],
      },
    ],
    table: {
      caption: 'Sample Home Equipment Swaps Built Into FitsForge',
      headers: ['Movement Pattern', 'Bodyweight Option', 'Dumbbell / Band Swap'],
      rows: [
        ['Horizontal Push', 'Standard / Decline Push-Up', 'Single-Arm Dumbbell Floor Press'],
        ['Horizontal Pull', 'Inverted Row', 'Single-Arm Dumbbell Row / Band Seated Row'],
        ['Knee Dominant (Quads)', 'Split Squat / Wall Sit', 'Goblet Squat / Dumbbell Reverse Lunge'],
        ['Hip Hinge (Hamstrings)', 'Single-Leg Glute Bridge', 'Dumbbell RDL / Kettlebell Swing'],
        ['Core Stability', 'Forearm Plank / Dead Bug', 'Pallof Press / Suitcase Carry'],
      ],
    },
    steps: [
      'Try the 10-second Plan Preview on the homepage and choose "Home (3 days/wk)" to inspect a sample Day 1 workout and meal day free.',
      'Select your exact equipment (bodyweight, dumbbells, kettlebells, resistance bands, or pull-up bar) during Pro onboarding.',
      'Follow your weekly sessions with the live rest timer and log meals in 1 tap from your 7-day home menu.',
    ],
    faqs: [
      {
        q: 'Can I build muscle working out only at home with dumbbells or bodyweight?',
        a: 'Yes. Training each major muscle group 2–3 times per week with 10–15 hard working sets near failure builds muscle effectively at home when paired with progressive overload (adding reps or weight weekly) and 1.6–2.0 g/kg daily protein.',
      },
      {
        q: 'What if I later join a gym and want barbell or cable workouts?',
        a: 'Pro members can update available equipment and training days anytime in Settings to regenerate their weekly workout split without losing logged workout or nutrition history.',
      },
    ],
    relatedLinks: [
      { label: 'Browse All 162 Exercises', href: '/exercises' },
      { label: 'Best Beginner Workout Split', href: '/guides/best-workout-split-for-beginners' },
      { label: 'See Pro Pricing ($9.99/mo)', href: '/pricing' },
    ],
  },
  {
    slug: 'allergy-safe-meal-planner',
    badge: '7 Diets · 9 Allergen Filters',
    metaTitle: 'Allergy-Safe 7-Day Meal Plan & Macro Tracker',
    metaDescription:
      'Generate 7-day calorie-matched meal plans excluding dairy, eggs, peanuts, tree nuts, gluten, soy, fish, shellfish, or sesame across 7 diet styles.',
    h1: 'Allergy-Safe 7-Day Meal Plan & Macro Tracker (9 Exclusions)',
    directAnswer:
      'FitsForge filters its 327-food nutrition catalog across 7 dietary preferences (omnivore, vegetarian, eggetarian, vegan, pescatarian, halal, keto) and 9 common allergens (dairy, eggs, peanuts, tree nuts, gluten, soy, fish, shellfish, sesame) before generating your 7-day meal plan, 1-tap meal swaps, and grocery list.',
    sections: [
      {
        heading: 'How Does FitsForge Handle Multiple Allergies Without Breaking Protein Targets?',
        paragraphs: [
          'Manually removing dairy, gluten, nuts, or soy from generic recipe blogs often leaves daily protein far too low. FitsForge tags every one of its 327 bundled foods with explicit diet labels and top-9 allergen flags so excluded ingredients never appear in generated meal slots or swap suggestions.',
        ],
        bullets: [
          'Supported Diet Styles: Omnivore, Vegetarian, Eggetarian, Vegan, Pescatarian, Halal, and Keto (<=40 g carbs/day)',
          'Supported Top-9 Allergen Exclusions: Dairy, Eggs, Peanuts, Tree Nuts, Gluten, Soy, Fish, Shellfish, and Sesame',
          'Includes 1-tap meal swaps filtered by your active exclusions plus custom homemade recipes',
        ],
      },
    ],
    table: {
      caption: 'Allergy-Friendly High-Protein Anchors in the FitsForge Database',
      headers: ['Allergen Avoided', 'High-Protein Swap Options in FitsForge', 'Diet Compatibility'],
      rows: [
        ['Dairy-Free', 'Grilled chicken breast, salmon, egg whites, extra-firm tofu, tempeh, pea protein', 'Omnivore / Vegan / Halal'],
        ['Gluten-Free', 'Brown/jasmine rice, quinoa, oats, potatoes, lentils, lean meats & fish', 'All 7 diet styles'],
        ['Soy-Free', 'Skyr, Greek yogurt, paneer, chicken, turkey, fish, lentils, whey isolate', 'Omnivore / Veg / Halal'],
        ['Nut & Peanut-Free', 'Pumpkin seeds (pepitas), chia seeds, olive oil, avocado, roasted chickpeas', 'All 7 diet styles'],
      ],
    },
    steps: [
      'Check individual allergen flags on any of the 327 public pages in the FitsForge Food Database for free.',
      'Calculate your daily calories and protein using the Macro Calculator (including metric kg and imperial lb support).',
      'Select your diet and allergen exclusions in FitsForge Pro ($9.99/mo) to generate an allergy-filtered 7-day menu and grocery checklist.',
    ],
    faqs: [
      {
        q: 'If I have severe anaphylactic food allergies, should I still check product labels?',
        a: 'Yes. FitsForge allergen tags help filter bundled recipes, but packaged foods, restaurant dishes, and cross-contact risks vary by brand—always verify physical ingredient labels and review our Medical Disclaimer.',
      },
      {
        q: 'Can I combine Vegan or Halal with multiple allergen exclusions?',
        a: 'Yes. You can pair any of the 7 diet preferences with multiple allergen exclusions at once, and also save your own allergen-safe homemade recipes inside the Pro diary.',
      },
    ],
    relatedLinks: [
      { label: 'Explore 327 Food Profiles', href: '/foods' },
      { label: 'High-Protein Veg & Vegan Guide', href: '/guides/high-protein-vegetarian-vegan-eggetarian-meal-plan' },
      { label: 'Read Medical Disclaimer', href: '/medical-disclaimer' },
    ],
  },
];

export function getUseCaseBySlug(slug: string): UseCasePageData | undefined {
  return USE_CASE_PAGES.find((u) => u.slug === slug);
}
