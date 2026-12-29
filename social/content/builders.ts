import { BRAND_CONFIG } from '@/lib/config/brand';
import { computeBmr, computeCalorieTarget, computeTdee } from '@/lib/calculators/bmr';
import { computeMacroTargets, computeWaterTargetMl } from '@/lib/calculators/macros';
import type { Exercise, FoodItem } from '@/types';
import { pickCompatibleAlbumTrack } from '../audio/album';
import type { DailySelection, DuelRound, ThemeId, VideoScene, VideoScript } from '../types';
import {
  FOOD_BATTLE_PAIRS,
  GOAL_BLUEPRINT_PRESETS,
  getAllExercises,
  getAllFoods,
  getPromoPresets,
  selectDailyTopic,
} from './catalog';

const THEME_ORDER: ThemeId[] = [
  'emerald',
  'ocean',
  'amber',
  'crimson',
  'violet',
  'mint',
  'cobalt',
  'volt',
];

function formatGoalLabel(goal: string): string {
  switch (goal) {
    case 'lose_weight':
      return 'Fat Loss';
    case 'build_muscle':
      return 'Build Muscle';
    case 'maintain':
      return 'Stay Lean';
    default:
      return 'Get Fit';
  }
}

function formatEquipmentLabel(eq: string): string {
  return eq
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function shortenText(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) {
    return clean;
  }
  const sliced = clean.slice(0, maxChars - 3);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > maxChars * 0.5 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

function normalizeTag(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function buildHashtags(specific: string[]): string[] {
  const base = ['fitsforge', 'fitness', 'workout', 'nutrition', 'shorts', 'reels'];
  const merged = [...specific, ...base].map(normalizeTag).filter((t) => t.length >= 2);
  return Array.from(new Set(merged)).slice(0, 12);
}

function buildScriptId(selection: DailySelection, slug: string): string {
  const timeTag =
    selection.hour !== undefined
      ? `${selection.date}T${String(selection.hour).padStart(2, '0')}`
      : selection.date;
  const runSuffix = selection.runNumber !== undefined ? `-r${selection.runNumber}` : '';
  return `${timeTag}${runSuffix}-${selection.topic.format}-${slug}`;
}

function sanitizeYt(s: string): string {
  return s.replace(/->/g, ':').replace(/<=/g, 'max ').replace(/>=/g, 'min ').replace(/[<>]/g, '');
}

function buildStandardProCtaScene(title: string): VideoScene {
  return {
    kind: 'cta_card',
    id: 'cta',
    durationSec: 7,
    badge: 'FITSFORGE PRO · $9.99/MO',
    title,
    headline: 'What $9.99/mo Gets You',
    subheadline: 'Everything in 1 clean app — zero ads',
    priceTag: '$9.99/month (~$0.33/day)',
    valueBullets: [
      'Custom home & gym workout plans',
      '7-day meal plans + grocery list',
      'Calorie, protein & weight tracker',
    ],
    ctaUrlLabel: 'Start at fitsforge.com',
    accent: 'emerald',
  };
}

function finalizeScript(
  selection: DailySelection,
  partial: Omit<
    VideoScript,
    | 'totalDurationSec'
    | 'youtubeTitle'
    | 'youtubeDescription'
    | 'instagramCaption'
    | 'audioVariant'
    | 'albumTrackId'
    | 'albumTrackTitle'
    | 'themeId'
  > & {
    youtubeHookTitle: string;
    summaryLine: string;
    valueLines: string[];
  },
): VideoScript {
  const totalDurationSec = Number(
    partial.scenes.reduce((sum, s) => sum + s.durationSec, 0).toFixed(2),
  );
  if (totalDurationSec < 30 || totalDurationSec > 60) {
    throw new Error(
      `Script "${partial.id}" duration (${totalDurationSec}s) must be strictly between 30s and 60s.`,
    );
  }

  const hashLine = partial.hashtags.map((h) => `#${h}`).join(' ');
  const safeHookTitle = sanitizeYt(partial.youtubeHookTitle);
  const rawYtTitle = `${safeHookTitle} #Shorts`;
  const youtubeTitle =
    rawYtTitle.length <= 100 ? rawYtTitle : `${safeHookTitle.slice(0, 91).trim()} #Shorts`;

  const youtubeDescription = [
    sanitizeYt(partial.summaryLine),
    '',
    `What $9.99/mo (~$0.33/day) gets you at ${BRAND_CONFIG.url}/pricing:`,
    `- Custom home & gym workout splits with rest timer`,
    `- 7-day meal plans (7 diets, 9 allergy filters) + grocery list`,
    `- Daily calorie, protein, water & weight progress tracker (100% ad-free)`,
    '',
    ...partial.valueLines.map((line) => `- ${sanitizeYt(line)}`),
    '',
    `Website: ${BRAND_CONFIG.url} | Pro Plan ($9.99/mo): ${BRAND_CONFIG.url}/pricing`,
    `Disclaimer: ${sanitizeYt(BRAND_CONFIG.disclaimer)}`,
    '',
    hashLine,
  ].join('\n');

  const instagramCaption = [
    partial.youtubeHookTitle,
    '',
    partial.summaryLine,
    '',
    ...partial.valueLines.map((line) => `• ${line}`),
    '',
    `What you get for $9.99/month at fitsforge.com:`,
    `• Custom workouts for home or gym`,
    `• 7-day meal plans + grocery list`,
    `• Daily calorie, protein & weight tracker (0 ads)`,
    '',
    `Start free or subscribe at fitsforge.com/pricing (${partial.ctaUrl})`,
    '',
    hashLine,
  ].join('\n');

  const themeId = THEME_ORDER[Math.abs(selection.dayIndex) % THEME_ORDER.length]!;
  const albumTrack = pickCompatibleAlbumTrack(partial.audioMood, selection.dayIndex);

  return {
    id: partial.id,
    date: partial.date,
    format: partial.format,
    slug: partial.slug,
    topicLabel: partial.topicLabel,
    coverKicker: partial.coverKicker,
    coverTitle: partial.coverTitle,
    coverSubtitle: partial.coverSubtitle,
    totalDurationSec,
    audioMood: partial.audioMood,
    audioVariant: selection.dayIndex,
    albumTrackId: albumTrack.id,
    albumTrackTitle: `${albumTrack.title} (${albumTrack.keyLabel}, ${albumTrack.bpm} BPM)`,
    themeId,
    scenes: partial.scenes,
    ctaUrl: partial.ctaUrl,
    youtubeTitle,
    youtubeDescription,
    instagramCaption,
    hashtags: partial.hashtags,
  };
}

function buildExerciseScript(selection: DailySelection, exercise: Exercise): VideoScript {
  const stepSlice = exercise.instructions.slice(0, 3).map((inst, idx) => ({
    heading: `Step ${idx + 1}`,
    detail: shortenText(inst, 95),
  }));

  const simpleFixes = [
    `Keep control on the way down`,
    `Keep your back & core tight`,
    `Move smoothly — do not rush`,
  ];
  const mistakeSlice = exercise.mistakes.slice(0, 2).map((m, idx) => ({
    mistake: shortenText(m, 68),
    fixHint: simpleFixes[idx % simpleFixes.length]!,
  }));

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: `${exercise.primaryMuscle.toUpperCase()} EXERCISE`,
      kicker: 'DO IT RIGHT',
      title: shortenText(exercise.name, 34),
      subtitle: `Builds ${exercise.primaryMuscle} · Simple 3-step form`,
      heroMetric: `${exercise.defaultSets}x${exercise.defaultReps}`,
      heroUnit: `Sets & Reps · ${exercise.defaultRestSeconds}s rest`,
      highlightPills: [formatEquipmentLabel(exercise.equipment), '$9.99/mo Pro App'],
      accent: 'emerald',
    },
    {
      kind: 'step_list',
      id: 'cues',
      durationSec: 13,
      badge: 'HOW TO DO IT',
      title: '3 Easy Form Steps',
      subtitle: `Focus on your ${exercise.primaryMuscle.toLowerCase()}`,
      steps: stepSlice,
      accent: 'emerald',
    },
    {
      kind: 'mistake_cards',
      id: 'mistakes',
      durationSec: 9,
      badge: 'AVOID THIS',
      title: 'Don’t Make These Mistakes',
      mistakes: mistakeSlice,
      accent: 'rose',
    },
    {
      kind: 'stats_grid',
      id: 'specs',
      durationSec: 6,
      badge: 'QUICK CHEAT SHEET',
      title: 'Workout Numbers',
      stats: [
        { label: 'Target', value: exercise.primaryMuscle, accent: 'emerald' },
        {
          label: 'Sets x Reps',
          value: `${exercise.defaultSets} x ${exercise.defaultReps}`,
          accent: 'sky',
        },
        { label: 'Rest', value: `${exercise.defaultRestSeconds} sec`, accent: 'amber' },
        { label: 'Gear', value: formatEquipmentLabel(exercise.equipment), accent: 'emerald' },
      ],
      accent: 'emerald',
    },
    buildStandardProCtaScene('Get Workouts Built For You'),
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/exercises/${exercise.slug}`;
  return finalizeScript(selection, {
    id: buildScriptId(selection, exercise.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: exercise.slug,
    topicLabel: exercise.name,
    coverKicker: `${exercise.primaryMuscle.toUpperCase()} GUIDE`,
    coverTitle: shortenText(exercise.name, 34),
    coverSubtitle: `${exercise.defaultSets}x${exercise.defaultReps} · Form & Mistakes`,
    audioMood: 'energetic',
    scenes,
    ctaUrl,
    youtubeHookTitle: `${shortenText(exercise.name, 48)}: Simple Form Guide`,
    summaryLine: `How to do ${exercise.name} for ${exercise.primaryMuscle} (${exercise.defaultSets} sets of ${exercise.defaultReps} reps, ${exercise.defaultRestSeconds}s rest).`,
    valueLines: [
      ...stepSlice.map((s) => `${s.heading}: ${s.detail}`),
      ...mistakeSlice.map((m) => `Avoid: ${m.mistake}`),
    ],
    hashtags: buildHashtags([
      exercise.primaryMuscle,
      exercise.equipment,
      exercise.name.split(' ')[0] ?? 'workout',
      'gymtips',
      'exerciseform',
    ]),
  });
}

function buildFoodSpotlightScript(selection: DailySelection, food: FoodItem): VideoScript {
  const proteinPer100Kcal =
    food.calories > 0 ? Number(((food.proteinG / food.calories) * 100).toFixed(1)) : 0;
  const dietLabel = food.dietTags.slice(0, 2).map((d) => d.toUpperCase());
  const allergenNote =
    food.allergens.length > 0 ? `Contains ${food.allergens.join(', ')}` : 'Allergy Friendly';

  const tipSteps = [
    {
      heading: '1 Standard Serving',
      detail: `${food.servingLabel} gives ${food.proteinG}g protein for ${food.calories} kcal`,
    },
    {
      heading: 'Protein Score',
      detail: `${proteinPer100Kcal}g protein per 100 calories`,
    },
    {
      heading: 'Who It Fits',
      detail: `${food.dietTags.slice(0, 3).join(', ')} (${allergenNote})`,
    },
  ];

  const servingSubtitle = /\d+\s*g\b/i.test(food.servingLabel)
    ? food.servingLabel
    : `${food.servingLabel} (${food.servingGrams} g)`;

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: 'FOOD MACRO CHECK',
      kicker: 'IS IT WORTH IT?',
      title: shortenText(food.name, 36),
      subtitle: `${food.servingLabel} · Simple nutrition facts`,
      heroMetric: `${food.proteinG}g`,
      heroUnit: `Protein in ${food.calories} kcal`,
      highlightPills: [...dietLabel, '$9.99/mo Meal Plans'].slice(0, 3),
      accent: 'emerald',
    },
    {
      kind: 'macro_rings',
      id: 'macros',
      durationSec: 11,
      badge: 'INSIDE 1 SERVING',
      title: 'Calories & Macros',
      subtitle: servingSubtitle,
      servingLabel: food.servingLabel,
      calories: food.calories,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatG: food.fatG,
      fiberG: food.fiberG,
      highlights: [
        { label: 'Protein / 100 kcal', value: `${proteinPer100Kcal} g` },
        { label: 'Fiber', value: `${food.fiberG} g` },
      ],
      accent: 'emerald',
    },
    {
      kind: 'step_list',
      id: 'takeaways',
      durationSec: 12,
      badge: 'SIMPLE TAKEAWAY',
      title: 'How It Fits Your Diet',
      steps: tipSteps,
      accent: 'sky',
    },
    buildStandardProCtaScene('Turn Foods Into a 7-Day Plan'),
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/foods/${food.id}`;
  return finalizeScript(selection, {
    id: buildScriptId(selection, food.id),
    date: selection.date,
    format: selection.topic.format,
    slug: food.id,
    topicLabel: food.name,
    coverKicker: 'FOOD CHECK',
    coverTitle: shortenText(food.name, 34),
    coverSubtitle: `${food.proteinG}g Protein · ${food.calories} kcal`,
    audioMood: 'clean',
    scenes,
    ctaUrl,
    youtubeHookTitle: `${shortenText(food.name, 46)}: ${food.proteinG}g Protein (${food.calories} kcal)`,
    summaryLine: `${food.name} (${food.servingLabel}) has ${food.calories} kcal, ${food.proteinG}g protein, ${food.carbsG}g carbs, ${food.fatG}g fat, and ${food.fiberG}g fiber.`,
    valueLines: [
      `${proteinPer100Kcal}g protein per 100 kcal`,
      `Diet fit: ${food.dietTags.join(', ')}`,
    ],
    hashtags: buildHashtags(['highprotein', 'macros', 'fatloss', 'healthyfood', 'mealprep']),
  });
}

function buildDuelRound(
  metric: string,
  leftVal: number,
  rightVal: number,
  unit: string,
  higherIsBetter: boolean,
): DuelRound {
  const maxVal = Math.max(leftVal, rightVal, 0.01);
  const leftPct = Math.max(10, Math.round((leftVal / maxVal) * 100));
  const rightPct = Math.max(10, Math.round((rightVal / maxVal) * 100));
  let winner: 'left' | 'right' | 'tie' = 'tie';
  if (Math.abs(leftVal - rightVal) > 0.05) {
    winner = higherIsBetter
      ? leftVal > rightVal
        ? 'left'
        : 'right'
      : leftVal < rightVal
        ? 'left'
        : 'right';
  }
  return {
    metric,
    leftValue: `${leftVal}${unit}`,
    rightValue: `${rightVal}${unit}`,
    leftPct,
    rightPct,
    winner,
  };
}

function buildFoodBattleScript(
  selection: DailySelection,
  slug: string,
  allFoods: FoodItem[],
): VideoScript {
  const pair = FOOD_BATTLE_PAIRS.find((p) => p.slug === slug) ?? FOOD_BATTLE_PAIRS[0]!;
  const left = allFoods.find((f) => f.id === pair.leftId);
  const right = allFoods.find((f) => f.id === pair.rightId);
  if (!left || !right) {
    throw new Error(`Missing foods for battle pair "${pair.slug}".`);
  }

  const leftDensity = Number(((left.proteinG / Math.max(left.calories, 1)) * 100).toFixed(1));
  const rightDensity = Number(((right.proteinG / Math.max(right.calories, 1)) * 100).toFixed(1));

  const rounds: DuelRound[] = [
    buildDuelRound('Protein (More Wins)', left.proteinG, right.proteinG, 'g', true),
    buildDuelRound('Calories (Fewer = Leaner)', left.calories, right.calories, ' kcal', false),
    buildDuelRound('Protein per 100 kcal', leftDensity, rightDensity, 'g', true),
  ];

  const cleanFoodTitle = (raw: string): string =>
    shortenText(raw.replace(/\s*\([^)]*\)/g, '').trim(), 24);
  const leftShort = cleanFoodTitle(left.name);
  const rightShort = cleanFoodTitle(right.name);
  const winnerName = leftDensity >= rightDensity ? leftShort : rightShort;
  const verdict = `${winnerName} gives you more protein per calorie.`;

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: 'FOOD BATTLE',
      kicker: 'WHICH IS BETTER?',
      title: `${leftShort} vs ${rightShort}`,
      subtitle: 'Simple side-by-side calorie & protein check',
      heroMetric: 'VS',
      heroUnit: `${left.proteinG}g vs ${right.proteinG}g Protein`,
      highlightPills: ['Real Food Data', '$9.99/mo Meal Plans'],
      accent: 'amber',
    },
    {
      kind: 'duel_bars',
      id: 'duel',
      durationSec: 13,
      badge: 'HEAD TO HEAD',
      title: 'Which Wins?',
      leftName: leftShort,
      leftSub: left.servingLabel,
      rightName: rightShort,
      rightSub: right.servingLabel,
      rounds,
      verdict,
      accent: 'amber',
    },
    {
      kind: 'step_list',
      id: 'when-to-pick',
      durationSec: 10,
      badge: 'QUICK ANSWER',
      title: 'Which Should You Eat?',
      steps: [
        {
          heading: leftShort,
          detail: `${left.proteinG}g protein · ${left.calories} kcal (${leftDensity}g / 100 kcal)`,
        },
        {
          heading: rightShort,
          detail: `${right.proteinG}g protein · ${right.calories} kcal (${rightDensity}g / 100 kcal)`,
        },
      ],
      accent: 'emerald',
    },
    buildStandardProCtaScene('Get Easy Meal Swaps Daily'),
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/foods`;
  return finalizeScript(selection, {
    id: buildScriptId(selection, pair.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: pair.slug,
    topicLabel: pair.title,
    coverKicker: 'FOOD BATTLE',
    coverTitle: `${leftShort} vs ${rightShort}`,
    coverSubtitle: `${left.proteinG}g vs ${right.proteinG}g Protein`,
    audioMood: 'versus',
    scenes,
    ctaUrl,
    youtubeHookTitle: `${leftShort} vs ${rightShort}: Which Has Better Protein?`,
    summaryLine: `${left.name} (${left.calories} kcal, ${left.proteinG}g protein) vs ${right.name} (${right.calories} kcal, ${right.proteinG}g protein).`,
    valueLines: [
      `${left.name}: ${left.proteinG}g protein in ${left.calories} kcal`,
      `${right.name}: ${right.proteinG}g protein in ${right.calories} kcal`,
      verdict,
    ],
    hashtags: buildHashtags(['foodcomparison', 'highprotein', 'fatloss', 'macros', 'diettips']),
  });
}

function buildGoalBlueprintScript(
  selection: DailySelection,
  slug: string,
  allFoods: FoodItem[],
): VideoScript {
  const preset = GOAL_BLUEPRINT_PRESETS.find((p) => p.slug === slug) ?? GOAL_BLUEPRINT_PRESETS[0]!;
  const bmr = computeBmr({
    weightKg: preset.weightKg,
    heightCm: preset.heightCm,
    age: preset.age,
    sex: preset.sex,
  });
  const tdee = computeTdee(bmr, preset.activityLevel);
  const calorieTarget = computeCalorieTarget(tdee, preset.goal, preset.sex);
  const macros = computeMacroTargets({
    calorieTarget,
    weightKg: preset.weightKg,
    goal: preset.goal,
    dietPreference: preset.dietPreference,
  });
  const waterMl = computeWaterTargetMl(preset.weightKg, preset.activityLevel);

  const sampleMeals = preset.sampleFoodIds
    .map((id) => allFoods.find((f) => f.id === id))
    .filter((f): f is FoodItem => Boolean(f));

  const mealSteps = sampleMeals.map((food, idx) => ({
    heading: `Meal Idea ${idx + 1}: ${shortenText(food.name, 26)}`,
    detail: `${food.proteinG}g protein · ${food.calories} kcal (${food.servingLabel})`,
  }));

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: `${formatGoalLabel(preset.goal).toUpperCase()} PLAN`,
      kicker: `${preset.weightKg} KG · ${preset.dietPreference.toUpperCase()}`,
      title: `Daily ${formatGoalLabel(preset.goal)} Numbers`,
      subtitle: 'Simple daily calories & protein anyone can follow',
      heroMetric: `${calorieTarget}`,
      heroUnit: `Calories / Day · ${macros.proteinG}g Protein`,
      highlightPills: [`${(waterMl / 1000).toFixed(1)}L Water`, '$9.99/mo Auto Plans'],
      accent: 'sky',
    },
    {
      kind: 'macro_rings',
      id: 'macros',
      durationSec: 11,
      badge: 'DAILY TARGETS',
      title: 'What to Eat Each Day',
      subtitle: `${preset.weightKg} kg ${preset.dietPreference} plan`,
      servingLabel: 'Full Day Goal',
      calories: calorieTarget,
      proteinG: macros.proteinG,
      carbsG: macros.carbsG,
      fatG: macros.fatG,
      fiberG: macros.fiberG,
      highlights: [
        { label: 'Daily Water', value: `${(waterMl / 1000).toFixed(1)} Liters` },
        { label: 'Burn Rate (TDEE)', value: `${tdee} kcal` },
      ],
      accent: 'emerald',
    },
    {
      kind: 'step_list',
      id: 'sample-foods',
      durationSec: 12,
      badge: 'REAL MEAL IDEAS',
      title: '3 Easy Foods to Hit This',
      steps: mealSteps,
      accent: 'emerald',
    },
    buildStandardProCtaScene('Get Your Exact Numbers + Plan'),
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/calculators/macro`;
  return finalizeScript(selection, {
    id: buildScriptId(selection, preset.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: preset.slug,
    topicLabel: preset.title,
    coverKicker: 'DAILY PLAN',
    coverTitle: `${preset.weightKg}kg ${formatGoalLabel(preset.goal)}`,
    coverSubtitle: `${calorieTarget} kcal · ${macros.proteinG}g Protein`,
    audioMood: 'clean',
    scenes,
    ctaUrl,
    youtubeHookTitle: `${preset.weightKg} kg ${formatGoalLabel(preset.goal)} Plan: ${calorieTarget} kcal`,
    summaryLine: `Daily target for ${preset.weightKg} kg (${preset.dietPreference}): ${calorieTarget} calories, ${macros.proteinG}g protein, ${macros.carbsG}g carbs, ${macros.fatG}g fat.`,
    valueLines: [
      `Daily burn (TDEE): ${tdee} kcal | Target: ${calorieTarget} kcal`,
      `Protein: ${macros.proteinG}g | Carbs: ${macros.carbsG}g | Fat: ${macros.fatG}g`,
    ],
    hashtags: buildHashtags([
      'caloriedeficit',
      'macros',
      preset.dietPreference,
      'fatloss',
      'mealplan',
    ]),
  });
}

function buildPromoScript(selection: DailySelection, slug: string): VideoScript {
  const presets = getPromoPresets();
  const promo = presets.find((p) => p.slug === slug) ?? presets[0]!;

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: 'FITSFORGE.COM',
      kicker: 'ONE SIMPLE APP',
      title: shortenText(promo.hookTitle, 42),
      subtitle: 'Workouts + 7-Day Meal Plans + Macro Tracker',
      heroMetric: '$9.99',
      heroUnit: 'per month (~$0.33/day) · Zero Ads',
      highlightPills: ['No Ads', 'Home & Gym', '7-Day Menus'],
      accent: 'emerald',
    },
    {
      kind: 'step_list',
      id: 'what-you-get',
      durationSec: 12,
      badge: 'WHAT $9.99/MO GETS YOU',
      title: 'Everything In One Place',
      steps: [
        {
          heading: '1. Custom Workouts',
          detail: 'Home or gym plans + built-in rest timer',
        },
        {
          heading: '2. 7-Day Meal Plans',
          detail: 'Allergy-safe menus + auto grocery list',
        },
        {
          heading: '3. Daily Progress Tracker',
          detail: 'Calories, protein, water & weight trend',
        },
      ],
      accent: 'emerald',
    },
    {
      kind: 'comparison_table',
      id: 'compare',
      durationSec: 11,
      badge: 'WHY SWITCH',
      title: 'FitsForge vs Other Apps',
      leftColumn: promo.leftColumn,
      rightColumn: promo.rightColumn,
      rows: promo.rows.slice(0, 3).map((r) => ({ ...r, highlightLeft: true })),
      callout: 'Try calculators free first — upgrade anytime for $9.99/mo.',
      accent: 'emerald',
    },
    buildStandardProCtaScene('Start Today at fitsforge.com'),
  ];

  return finalizeScript(selection, {
    id: buildScriptId(selection, promo.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: promo.slug,
    topicLabel: promo.title,
    coverKicker: '$9.99/MO PRO APP',
    coverTitle: shortenText(promo.title, 34),
    coverSubtitle: 'Workouts + 7-Day Meal Plans · No Ads',
    audioMood: 'energetic',
    scenes,
    ctaUrl: promo.ctaUrl,
    youtubeHookTitle: shortenText(promo.hookTitle, 80),
    summaryLine: promo.callout,
    valueLines: [
      'Custom home & gym workout plans + live rest timer',
      '7-day meal plans (7 diets, 9 allergy filters) + grocery list',
      'Daily food, water & weight forecast tracker for $9.99/mo',
    ],
    hashtags: buildHashtags(promo.hashtags),
  });
}

export function buildVideoScript(selection: DailySelection): VideoScript {
  const { format, slug } = selection.topic;
  switch (format) {
    case 'exercise_form': {
      const all = getAllExercises();
      const exercise = all.find((e) => e.slug === slug);
      if (!exercise) {
        throw new Error(`Exercise "${slug}" not found in data/exercises.json.`);
      }
      return buildExerciseScript(selection, exercise);
    }
    case 'food_spotlight': {
      const all = getAllFoods();
      const food = all.find((f) => f.id === slug);
      if (!food) {
        throw new Error(`Food "${slug}" not found in data/foods.json.`);
      }
      return buildFoodSpotlightScript(selection, food);
    }
    case 'food_battle':
      return buildFoodBattleScript(selection, slug, getAllFoods());
    case 'goal_blueprint':
      return buildGoalBlueprintScript(selection, slug, getAllFoods());
    case 'fitsforge_promo':
      return buildPromoScript(selection, slug);
  }
}

export function buildDailyVideoScript(
  options: {
    date?: string;
    hour?: number;
    runNumber?: number;
    format?: DailySelection['topic']['format'];
    slug?: string;
    index?: number;
  } = {},
): VideoScript {
  const selection = selectDailyTopic(options);
  return buildVideoScript(selection);
}
