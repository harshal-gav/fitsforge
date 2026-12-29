import { BRAND_CONFIG } from '@/lib/config/brand';
import { computeBmr, computeCalorieTarget, computeTdee } from '@/lib/calculators/bmr';
import { computeMacroTargets, computeWaterTargetMl } from '@/lib/calculators/macros';
import type { Exercise, FoodItem } from '@/types';
import type { DailySelection, DuelRound, VideoScene, VideoScript } from '../types';
import {
  FOOD_BATTLE_PAIRS,
  GOAL_BLUEPRINT_PRESETS,
  getAllExercises,
  getAllFoods,
  getPromoPresets,
  selectDailyTopic,
} from './catalog';

function formatGoalLabel(goal: string): string {
  switch (goal) {
    case 'lose_weight':
      return 'Fat Loss';
    case 'build_muscle':
      return 'Build Muscle';
    case 'maintain':
      return 'Maintain';
    default:
      return 'General Fitness';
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
  return `${(lastSpace > maxChars * 0.55 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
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
  return `${timeTag}-${selection.topic.format}-${slug}`;
}

function finalizeScript(
  partial: Omit<
    VideoScript,
    'totalDurationSec' | 'youtubeTitle' | 'youtubeDescription' | 'instagramCaption'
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

  const sanitizeYt = (s: string): string =>
    s.replace(/->/g, ':').replace(/<=/g, 'max ').replace(/>=/g, 'min ').replace(/[<>]/g, '');

  const hashLine = partial.hashtags.map((h) => `#${h}`).join(' ');
  const safeHookTitle = sanitizeYt(partial.youtubeHookTitle);
  const rawYtTitle = `${safeHookTitle} #Shorts`;
  const youtubeTitle =
    rawYtTitle.length <= 100 ? rawYtTitle : `${safeHookTitle.slice(0, 91).trim()} #Shorts`;

  const youtubeDescription = [
    sanitizeYt(partial.summaryLine),
    '',
    `Unlock FitsForge Pro for $9.99/mo (~$0.33/day, 100% ad-free): custom home/gym workouts, 7-day allergy-safe meal plans, grocery lists & progress tracking: ${BRAND_CONFIG.url}/pricing`,
    `Explore free calculators & guides at ${partial.ctaUrl}`,
    '',
    ...partial.valueLines.map((line) => `- ${sanitizeYt(line)}`),
    '',
    `Website: ${BRAND_CONFIG.url} | Pro Subscription ($9.99/mo): ${BRAND_CONFIG.url}/pricing`,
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
    `Get FitsForge Pro for $9.99/month (~$0.33/day) — custom workouts, 7-day meal plans & daily macro tracking with ZERO ads.`,
    `Start free or subscribe at fitsforge.com/pricing (${partial.ctaUrl})`,
    '',
    hashLine,
  ].join('\n');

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
    scenes: partial.scenes,
    ctaUrl: partial.ctaUrl,
    youtubeTitle,
    youtubeDescription,
    instagramCaption,
    hashtags: partial.hashtags,
  };
}

function buildExerciseScript(selection: DailySelection, exercise: Exercise): VideoScript {
  const stepSlice = exercise.instructions.slice(0, 4).map((inst, idx) => ({
    heading: `Step ${idx + 1}`,
    detail: shortenText(inst, 110),
  }));

  const contextualFixes = [
    `Maintain steady ${exercise.primaryMuscle.toLowerCase()} tension through the full range`,
    `Brace your core and control the lowering tempo (2-3 sec)`,
    `Keep joints stacked and avoid rushing past peak contraction`,
  ];
  const mistakeSlice = exercise.mistakes.slice(0, 3).map((m, idx) => ({
    mistake: shortenText(m, 105),
    fixHint: contextualFixes[idx % contextualFixes.length]!,
  }));

  const secondaryText =
    exercise.secondaryMuscles.length > 0
      ? exercise.secondaryMuscles.join(', ')
      : 'Core Stabilizers';

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: `${exercise.primaryMuscle.toUpperCase()} FORM GUIDE`,
      kicker: 'EXERCISE BREAKDOWN',
      title: `Master ${exercise.name}`,
      subtitle: `${exercise.defaultSets} sets x ${exercise.defaultReps} reps · Stop leaving gains on the table`,
      heroMetric: `${exercise.defaultSets}x${exercise.defaultReps}`,
      heroUnit: `${exercise.defaultRestSeconds}s rest`,
      highlightPills: [
        formatEquipmentLabel(exercise.equipment),
        exercise.difficulty.toUpperCase(),
        exercise.category.toUpperCase(),
      ],
      accent: 'emerald',
    },
    {
      kind: 'stats_grid',
      id: 'targets',
      durationSec: 7,
      badge: 'MUSCLE & PROGRAM SPECS',
      title: 'Target Profile & Setup',
      subtitle: `Primary driver: ${exercise.primaryMuscle}`,
      stats: [
        { label: 'Primary Muscle', value: exercise.primaryMuscle, accent: 'emerald' },
        { label: 'Secondary', value: shortenText(secondaryText, 24), accent: 'sky' },
        {
          label: 'Target Volume',
          value: `${exercise.defaultSets} x ${exercise.defaultReps}`,
          accent: 'emerald',
        },
        {
          label: 'Rest Timer',
          value: `${exercise.defaultRestSeconds} sec`,
          numericTarget: exercise.defaultRestSeconds,
          unit: 's',
          accent: 'amber',
        },
      ],
      footerNote: `Equipment: ${formatEquipmentLabel(exercise.equipment)} · Level: ${exercise.difficulty}`,
      accent: 'emerald',
    },
    {
      kind: 'step_list',
      id: 'cues',
      durationSec: 15,
      badge: 'PROPER EXECUTION',
      title: `${stepSlice.length} Form Cues to Nail Every Rep`,
      subtitle: 'Control the eccentric and lock in posture',
      steps: stepSlice,
      footerNote: 'Log every set & progressive weight target inside FitsForge',
      accent: 'emerald',
    },
    {
      kind: 'mistake_cards',
      id: 'mistakes',
      durationSec: 10,
      badge: 'AVOID THESE ERRORS',
      title: 'Common Mistakes That Kill Gains',
      subtitle: 'Fix these immediately on your next session',
      mistakes: mistakeSlice,
      accent: 'rose',
    },
    {
      kind: 'cta_card',
      id: 'cta',
      durationSec: 6,
      badge: 'WWW.FITSFORGE.COM',
      title: 'Unlock Custom Workouts & 7-Day Meals',
      headline: 'Go Pro at FitsForge',
      subheadline: 'Custom splits + rest timer + 7-day meal plans (100% ad-free)',
      priceTag: 'Pro $9.99/mo (~$0.33/day) · Cancel Anytime',
      valueBullets: [
        '162+ exercise guides & calculators free at fitsforge.com',
        'Pro ($9.99/mo) builds your custom workouts + 7-day menus',
        'Syncs across phone & laptop — start at fitsforge.com/pricing',
      ],
      ctaUrlLabel: 'fitsforge.com/pricing',
      accent: 'emerald',
    },
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/exercises/${exercise.slug}`;
  return finalizeScript({
    id: buildScriptId(selection, exercise.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: exercise.slug,
    topicLabel: exercise.name,
    coverKicker: `${exercise.primaryMuscle.toUpperCase()} FORM`,
    coverTitle: exercise.name,
    coverSubtitle: `${exercise.defaultSets}x${exercise.defaultReps} · Form Cues & Mistakes`,
    audioMood: 'energetic',
    scenes,
    ctaUrl,
    youtubeHookTitle: `How to Do ${exercise.name} Correctly (${exercise.primaryMuscle} Form)`,
    summaryLine: `${exercise.name} targets ${exercise.primaryMuscle} (${secondaryText}) with ${exercise.defaultSets} sets of ${exercise.defaultReps} reps and ${exercise.defaultRestSeconds}s rest.`,
    valueLines: [
      ...stepSlice.map((s) => `${s.heading}: ${s.detail}`),
      ...mistakeSlice.slice(0, 2).map((m) => `Avoid: ${m.mistake}`),
    ],
    hashtags: buildHashtags([
      exercise.primaryMuscle,
      exercise.equipment,
      exercise.name.split(' ')[0] ?? 'strengthtraining',
      'exercisetips',
      'gymform',
    ]),
  });
}

function buildFoodSpotlightScript(selection: DailySelection, food: FoodItem): VideoScript {
  const proteinPer100Kcal =
    food.calories > 0 ? Number(((food.proteinG / food.calories) * 100).toFixed(1)) : 0;
  const proteinCaloriesPct =
    food.calories > 0 ? Math.min(100, Math.round(((food.proteinG * 4) / food.calories) * 100)) : 0;

  const microHighlights: Array<{ label: string; value: string }> = [
    { label: 'Protein / 100 kcal', value: `${proteinPer100Kcal} g` },
    { label: 'Protein Share', value: `${proteinCaloriesPct}% of kcal` },
  ];
  if (food.micronutrients.potassiumMg) {
    microHighlights.push({ label: 'Potassium', value: `${food.micronutrients.potassiumMg} mg` });
  }
  if (food.micronutrients.ironMg) {
    microHighlights.push({ label: 'Iron', value: `${food.micronutrients.ironMg} mg` });
  }
  if (food.micronutrients.calciumMg) {
    microHighlights.push({ label: 'Calcium', value: `${food.micronutrients.calciumMg} mg` });
  }

  const dietList = food.dietTags.slice(0, 4).map((d) => d.toUpperCase());
  const allergenNote =
    food.allergens.length > 0 ? `Contains: ${food.allergens.join(', ')}` : 'Top-9 Allergen Free';

  const tipSteps = [
    {
      heading: 'Portion Baseline',
      detail: `1 standard serving (${food.servingLabel}) = ${food.calories} kcal & ${food.proteinG} g protein`,
    },
    {
      heading: 'Macro Efficiency',
      detail: `${proteinPer100Kcal} g protein per 100 kcal (${proteinCaloriesPct}% calories from protein)`,
    },
    {
      heading: 'Diet Compatibility',
      detail: `${food.dietTags.join(', ')} · ${allergenNote}`,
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
      badge: `${food.category.toUpperCase()} SPOTLIGHT`,
      kicker: 'NUTRITION LABEL CHECK',
      title: shortenText(food.name, 48),
      subtitle: `${food.servingLabel} -> ${food.proteinG}g Protein for ${food.calories} kcal`,
      heroMetric: `${food.proteinG}g`,
      heroUnit: `Protein / ${food.calories} kcal`,
      highlightPills: dietList.slice(0, 3),
      accent: 'emerald',
    },
    {
      kind: 'macro_rings',
      id: 'macros',
      durationSec: 12,
      badge: 'EXACT MACRO PROFILE',
      title: 'Full Macro & Micronutrient Split',
      subtitle: servingSubtitle,
      servingLabel: food.servingLabel,
      calories: food.calories,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatG: food.fatG,
      fiberG: food.fiberG,
      highlights: microHighlights.slice(0, 4),
      accent: 'emerald',
    },
    {
      kind: 'step_list',
      id: 'takeaways',
      durationSec: 14,
      badge: 'HOW TO USE IT',
      title: 'Smart Meal Planning Takeaways',
      subtitle: 'Built from verified cooked serving weights',
      steps: tipSteps,
      footerNote: 'Swap & scale portions automatically in FitsForge 7-Day Meal Plans',
      accent: 'sky',
    },
    {
      kind: 'stats_grid',
      id: 'efficiency',
      durationSec: 6,
      badge: 'KEY NUMBERS',
      title: 'Quick Reference Card',
      stats: [
        { label: 'Calories', value: `${food.calories} kcal`, accent: 'amber' },
        { label: 'Protein', value: `${food.proteinG} g`, accent: 'emerald' },
        { label: 'Carbs / Fiber', value: `${food.carbsG}g / ${food.fiberG}g`, accent: 'sky' },
        { label: 'Fat', value: `${food.fatG} g`, accent: 'amber' },
      ],
      footerNote: allergenNote,
      accent: 'emerald',
    },
    {
      kind: 'cta_card',
      id: 'cta',
      durationSec: 6,
      badge: 'WWW.FITSFORGE.COM',
      title: 'Turn Real Foods Into Your 7-Day Plan',
      headline: 'Upgrade to FitsForge Pro',
      subheadline: '327 foods + 7-day allergy-safe meal plans & custom workouts',
      priceTag: 'Pro $9.99/mo (~$0.33/day) · Cancel Anytime',
      valueBullets: [
        'Filter 7 diets & 9 allergens automatically',
        '1-tap meal swaps, grocery list & daily macro log',
        'Get the complete system at fitsforge.com/pricing',
      ],
      ctaUrlLabel: 'fitsforge.com/pricing',
      accent: 'emerald',
    },
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/foods/${food.id}`;
  return finalizeScript({
    id: buildScriptId(selection, food.id),
    date: selection.date,
    format: selection.topic.format,
    slug: food.id,
    topicLabel: food.name,
    coverKicker: 'MACRO SPOTLIGHT',
    coverTitle: shortenText(food.name, 42),
    coverSubtitle: `${food.calories} kcal · ${food.proteinG}g Protein · ${food.servingLabel}`,
    audioMood: 'clean',
    scenes,
    ctaUrl,
    youtubeHookTitle: `${shortenText(food.name, 52)} Macros: ${food.proteinG}g Protein`,
    summaryLine: `1 serving (${food.servingLabel}) of ${food.name} delivers ${food.calories} kcal, ${food.proteinG}g protein, ${food.carbsG}g carbs, ${food.fatG}g fat, and ${food.fiberG}g fiber.`,
    valueLines: [
      `Protein efficiency: ${proteinPer100Kcal}g per 100 kcal`,
      `Diet fit: ${food.dietTags.join(', ')}`,
      allergenNote,
    ],
    hashtags: buildHashtags(['highprotein', 'macros', 'caloriedeficit', food.category, 'mealprep']),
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
  const leftPct = Math.max(8, Math.round((leftVal / maxVal) * 100));
  const rightPct = Math.max(8, Math.round((rightVal / maxVal) * 100));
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
    throw new Error(
      `Missing foods for battle pair "${pair.slug}" (${pair.leftId}, ${pair.rightId}).`,
    );
  }

  const leftDensity = Number(((left.proteinG / Math.max(left.calories, 1)) * 100).toFixed(1));
  const rightDensity = Number(((right.proteinG / Math.max(right.calories, 1)) * 100).toFixed(1));

  const rounds: DuelRound[] = [
    buildDuelRound('Protein / Serving (Higher Wins)', left.proteinG, right.proteinG, 'g', true),
    buildDuelRound(
      'Calories / Serving (Lower for Cut)',
      left.calories,
      right.calories,
      ' kcal',
      false,
    ),
    buildDuelRound('Protein per 100 kcal', leftDensity, rightDensity, 'g', true),
    buildDuelRound('Dietary Fat', left.fatG, right.fatG, 'g', false),
  ];

  const leftShort = shortenText(left.name, 26);
  const rightShort = shortenText(right.name, 26);
  const densityWinner = leftDensity >= rightDensity ? leftShort : rightShort;
  const verdict = `${densityWinner} delivers higher protein density (${Math.max(leftDensity, rightDensity)}g per 100 kcal).`;

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: 'MACRO SHOWDOWN',
      kicker: pair.angle.toUpperCase(),
      title: `${leftShort} vs ${rightShort}`,
      subtitle: 'Which actually wins for lean protein and calories?',
      heroMetric: 'VS',
      heroUnit: 'Head-to-Head Macros',
      highlightPills: [`${left.proteinG}g vs ${right.proteinG}g Protein`, 'Real Database Numbers'],
      accent: 'amber',
    },
    {
      kind: 'duel_bars',
      id: 'duel',
      durationSec: 16,
      badge: '4-ROUND MACRO DUEL',
      title: 'Serving-by-Serving Comparison',
      subtitle: `${left.servingLabel} vs ${right.servingLabel}`,
      leftName: leftShort,
      leftSub: `${left.calories} kcal · ${left.servingLabel}`,
      rightName: rightShort,
      rightSub: `${right.calories} kcal · ${right.servingLabel}`,
      rounds,
      verdict,
      accent: 'amber',
    },
    {
      kind: 'step_list',
      id: 'when-to-pick',
      durationSec: 13,
      badge: 'HOW TO CHOOSE',
      title: 'Which One Fits Your Goal?',
      steps: [
        {
          heading: `Pick ${leftShort}`,
          detail: `${left.proteinG}g protein · ${left.calories} kcal (${left.carbsG}g C / ${left.fatG}g F) — ${leftDensity}g P per 100 kcal`,
        },
        {
          heading: `Pick ${rightShort}`,
          detail: `${right.proteinG}g protein · ${right.calories} kcal (${right.carbsG}g C / ${right.fatG}g F) — ${rightDensity}g P per 100 kcal`,
        },
        {
          heading: 'Pro Swap Advantage',
          detail:
            'FitsForge adjusts servings automatically so both hit your exact daily macro target',
        },
      ],
      accent: 'emerald',
    },
    {
      kind: 'cta_card',
      id: 'cta',
      durationSec: 6,
      badge: 'WWW.FITSFORGE.COM',
      title: 'Compare 327 Foods & Automate Your Plan',
      headline: 'Unlock FitsForge Pro',
      subheadline: 'Custom workouts + 7-day meal plans + grocery list',
      priceTag: 'Pro $9.99/mo (~$0.33/day) · 100% Ad-Free',
      valueBullets: [
        'Compare 327 foods & macro calculators free at fitsforge.com',
        'Pro generates your 7-day allergy-safe meal & workout plan',
        'Start today for $9.99/mo at fitsforge.com/pricing',
      ],
      ctaUrlLabel: 'fitsforge.com/pricing',
      accent: 'emerald',
    },
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/foods`;
  return finalizeScript({
    id: buildScriptId(selection, pair.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: pair.slug,
    topicLabel: pair.title,
    coverKicker: 'FOOD SHOWDOWN',
    coverTitle: `${leftShort} vs ${rightShort}`,
    coverSubtitle: `${left.proteinG}g vs ${right.proteinG}g Protein`,
    audioMood: 'versus',
    scenes,
    ctaUrl,
    youtubeHookTitle: `${leftShort} vs ${rightShort}: Which Wins for Protein?`,
    summaryLine: `Side-by-side macro battle: ${left.name} (${left.calories} kcal, ${left.proteinG}g protein) vs ${right.name} (${right.calories} kcal, ${right.proteinG}g protein).`,
    valueLines: [
      `${left.name}: ${left.proteinG}g protein in ${left.calories} kcal (${leftDensity}g/100 kcal)`,
      `${right.name}: ${right.proteinG}g protein in ${right.calories} kcal (${rightDensity}g/100 kcal)`,
      verdict,
    ],
    hashtags: buildHashtags([
      'foodcomparison',
      'highprotein',
      'fatloss',
      'musclebuilding',
      'macros',
    ]),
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
    heading: `Sample Anchor ${idx + 1}: ${shortenText(food.name, 36)}`,
    detail: `${food.servingLabel} -> ${food.calories} kcal · ${food.proteinG}g P · ${food.carbsG}g C · ${food.fatG}g F`,
  }));

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: `${formatGoalLabel(preset.goal).toUpperCase()} BLUEPRINT`,
      kicker: preset.dietPreference.toUpperCase(),
      title: preset.title,
      subtitle: preset.audienceLabel,
      heroMetric: `${calorieTarget}`,
      heroUnit: `kcal/day · ${macros.proteinG}g Protein`,
      highlightPills: [
        `${preset.dietPreference.toUpperCase()}`,
        `${(waterMl / 1000).toFixed(2)}L Water`,
        'Mifflin-St Jeor Math',
      ],
      accent: 'sky',
    },
    {
      kind: 'stats_grid',
      id: 'math',
      durationSec: 9,
      badge: 'EXACT CALCULATOR MATH',
      title: 'Step-by-Step Calorie Equation',
      subtitle: 'Powered by FitsForge BMR & TDEE engine',
      stats: [
        {
          label: 'Resting BMR',
          value: `${bmr} kcal`,
          numericTarget: bmr,
          unit: ' kcal',
          accent: 'sky',
        },
        {
          label: 'Maintenance TDEE',
          value: `${tdee} kcal`,
          numericTarget: tdee,
          unit: ' kcal',
          accent: 'amber',
        },
        {
          label: `Target (${formatGoalLabel(preset.goal)})`,
          value: `${calorieTarget} kcal`,
          numericTarget: calorieTarget,
          unit: ' kcal',
          accent: 'emerald',
        },
        {
          label: 'Daily Hydration',
          value: `${(waterMl / 1000).toFixed(2)} L`,
          accent: 'sky',
        },
      ],
      footerNote: `Formula: Mifflin-St Jeor (${preset.weightKg}kg, ${preset.heightCm}cm, ${preset.age}y)`,
      accent: 'sky',
    },
    {
      kind: 'macro_rings',
      id: 'macros',
      durationSec: 11,
      badge: 'DAILY MACRO TARGETS',
      title: 'Exact Macro Breakdown',
      subtitle: `${preset.dietPreference.toUpperCase()} · ${calorieTarget} kcal/day`,
      servingLabel: 'Full Day Target',
      calories: calorieTarget,
      proteinG: macros.proteinG,
      carbsG: macros.carbsG,
      fatG: macros.fatG,
      fiberG: macros.fiberG,
      highlights: [
        { label: 'Protein / kg', value: `${(macros.proteinG / preset.weightKg).toFixed(1)} g/kg` },
        { label: 'Fiber Minimum', value: `${macros.fiberG} g/day` },
        { label: 'Water Goal', value: `${waterMl} ml` },
        { label: 'Goal Type', value: formatGoalLabel(preset.goal) },
      ],
      accent: 'emerald',
    },
    {
      kind: 'step_list',
      id: 'sample-foods',
      durationSec: 12,
      badge: 'REAL FOOD ANCHORS',
      title: '3 Real Foods That Hit These Numbers',
      steps: mealSteps,
      footerNote: 'Customize your own weight, goal & allergies at fitsforge.com/calculators/macro',
      accent: 'emerald',
    },
    {
      kind: 'cta_card',
      id: 'cta',
      durationSec: 6,
      badge: 'WWW.FITSFORGE.COM',
      title: 'Calculate Targets Free · Automate With Pro',
      headline: 'Your Plan, Automated',
      subheadline: 'Free calculators -> Pro 7-day meal plans & workout splits',
      priceTag: 'Pro $9.99/mo (~$0.33/day) · Cancel Anytime',
      valueBullets: [
        'Free BMR, TDEE & Macro calculators at fitsforge.com',
        'Pro ($9.99/mo) builds 7-day menus + grocery checklists',
        'Includes custom workouts & weight forecasts (ad-free)',
      ],
      ctaUrlLabel: 'fitsforge.com/pricing',
      accent: 'emerald',
    },
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/calculators/macro`;
  return finalizeScript({
    id: buildScriptId(selection, preset.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: preset.slug,
    topicLabel: preset.title,
    coverKicker: 'MACRO BLUEPRINT',
    coverTitle: preset.title,
    coverSubtitle: `${calorieTarget} kcal · ${macros.proteinG}g P · ${macros.carbsG}g C · ${macros.fatG}g F`,
    audioMood: 'clean',
    scenes,
    ctaUrl,
    youtubeHookTitle: `${preset.title}: ${calorieTarget} kcal & ${macros.proteinG}g Protein`,
    summaryLine: `Complete Mifflin-St Jeor blueprint for ${preset.audienceLabel}: ${calorieTarget} kcal/day, ${macros.proteinG}g protein, ${macros.carbsG}g carbs, ${macros.fatG}g fat, and ${waterMl}ml water.`,
    valueLines: [
      `BMR: ${bmr} kcal -> TDEE: ${tdee} kcal -> Target: ${calorieTarget} kcal`,
      `Macros: ${macros.proteinG}g P / ${macros.carbsG}g C / ${macros.fatG}g F / ${macros.fiberG}g Fiber`,
      `Calculate your own targets free at ${ctaUrl}`,
    ],
    hashtags: buildHashtags([
      'macros',
      'tdee',
      preset.dietPreference,
      formatGoalLabel(preset.goal),
      'caloriedeficit',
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
      badge: 'FITSFORGE PLATFORM',
      kicker: promo.hookKicker,
      title: promo.hookTitle,
      subtitle: 'Custom workouts + 7-day meal plans + macro tracking in 1 ad-free place',
      heroMetric: '$9.99',
      heroUnit: 'per month (~$0.33/day)',
      highlightPills: promo.highlightPills,
      accent: 'emerald',
    },
    {
      kind: 'comparison_table',
      id: 'compare',
      durationSec: 15,
      badge: 'SIDE-BY-SIDE',
      title: promo.title,
      subtitle: 'What you get vs typical fragmented fitness apps',
      leftColumn: promo.leftColumn,
      rightColumn: promo.rightColumn,
      rows: promo.rows.map((r) => ({ ...r, highlightLeft: true })),
      callout: promo.callout,
      accent: 'emerald',
    },
    {
      kind: 'stats_grid',
      id: 'scale',
      durationSec: 9,
      badge: 'EVERYTHING INCLUDED',
      title: 'Built Into One Clean Workspace',
      stats: [
        {
          label: 'Exercise Guides',
          value: '162+',
          numericTarget: 162,
          unit: '+',
          accent: 'emerald',
        },
        { label: 'Food Profiles', value: '327+', numericTarget: 327, unit: '+', accent: 'sky' },
        { label: 'Allergen Filters', value: '9 Top Allergens', accent: 'amber' },
        { label: 'Free Tools', value: '$0 Forever', accent: 'emerald' },
      ],
      footerNote: 'Supports kg/cm & lb/ft-in · Syncs across phone, tablet & laptop',
      accent: 'emerald',
    },
    {
      kind: 'step_list',
      id: 'how-it-works',
      durationSec: 9,
      badge: '60-SECOND SETUP',
      title: 'How to Start in Under 1 Minute',
      steps: [
        {
          heading: '1. Preview Day 1 Free',
          detail: 'Run free TDEE & macro calculators or preview a sample plan at fitsforge.com',
        },
        {
          heading: '2. Unlock Pro ($9.99/mo)',
          detail: 'Pick your goal, equipment, diet (7 options) & allergies (9 exclusions)',
        },
        {
          heading: '3. Train, Eat & Track',
          detail:
            'Follow custom splits, 7-day grocery plans, weight forecasts & weekly PDF reports',
        },
      ],
      accent: 'sky',
    },
    {
      kind: 'cta_card',
      id: 'cta',
      durationSec: 6,
      badge: 'WWW.FITSFORGE.COM',
      title: promo.ctaHeadline,
      headline: 'Simple Workouts. Real Meals.',
      subheadline: 'Start with free tools ($0) or go Pro for $9.99/mo',
      priceTag: 'Pro $9.99/mo · Cancel Anytime',
      valueBullets: promo.valueBullets,
      ctaUrlLabel: 'fitsforge.com/pricing',
      accent: 'emerald',
    },
  ];

  return finalizeScript({
    id: buildScriptId(selection, promo.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: promo.slug,
    topicLabel: promo.title,
    coverKicker: promo.hookKicker,
    coverTitle: promo.title,
    coverSubtitle: '100% Ad-Free · Free Tools $0 · Pro $9.99/mo',
    audioMood: 'energetic',
    scenes,
    ctaUrl: promo.ctaUrl,
    youtubeHookTitle: promo.hookTitle,
    summaryLine: promo.callout,
    valueLines: promo.valueBullets,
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
    format?: DailySelection['topic']['format'];
    slug?: string;
    index?: number;
  } = {},
): VideoScript {
  const selection = selectDailyTopic(options);
  return buildVideoScript(selection);
}
