import { BRAND_CONFIG } from '@/lib/config/brand';
import { computeBmr, computeCalorieTarget, computeTdee } from '@/lib/calculators/bmr';
import { computeMacroTargets, computeWaterTargetMl } from '@/lib/calculators/macros';
import type { Exercise, FoodItem } from '@/types';
import { pickCompatibleAlbumTrack } from '../audio/album';
import { inferPresenterFromVoiceId, KOKORO_VOICES } from '../audio/voice';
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

function formatGoalSpoken(goal: string): string {
  switch (goal) {
    case 'lose_weight':
      return 'fat loss';
    case 'build_muscle':
      return 'lean muscle';
    case 'maintain':
      return 'stay lean';
    default:
      return 'get fit';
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

/**
 * Extracts a complete, natural clause/sentence within maxChars without cutting mid-thought with "...".
 */
function cleanClause(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) {
    return clean.replace(/[,;:\s]+$/, '');
  }
  // Prefer stopping at a natural comma/semicolon/period boundary
  const head = clean.slice(0, maxChars);
  const punctIdx = Math.max(head.lastIndexOf('. '), head.lastIndexOf(', '), head.lastIndexOf('; '));
  if (punctIdx >= Math.floor(maxChars * 0.42)) {
    return head.slice(0, punctIdx).trim().replace(/[,;:\s]+$/, '');
  }
  const lastSpace = head.lastIndexOf(' ');
  let cut = (lastSpace > maxChars * 0.45 ? head.slice(0, lastSpace) : head).trim();
  // Strip dangling prepositions/articles/conjunctions at the end
  cut = cut
    .replace(
      /\b(and|or|with|to|of|on|in|for|from|the|a|an|that|while|instead|placing|over|under|into|above|below|near|roughly|your|their|its)$/i,
      '',
    )
    .trim();
  return cut.replace(/[,;:\s]+$/, '');
}

function cleanFoodTitle(raw: string): string {
  return raw.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

function lowerFirst(raw: string): string {
  const trimmed = raw.trim().replace(/\.$/, '');
  if (!trimmed) {
    return trimmed;
  }
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function normalizeTag(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizePhraseTag(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[#<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds multi-word long-tail YouTube search tags staying strictly within YouTube's 500-char limit.
 */
function buildYouTubeTags(phrases: string[]): string[] {
  const base = [
    'fitness tips',
    'workout shorts',
    'nutrition tips',
    'fat loss tips',
    'muscle building',
    'fitsforge',
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  let charBudget = 0;

  for (const raw of [...phrases, ...base]) {
    const clean = normalizePhraseTag(raw);
    if (clean.length < 2 || clean === 'reels' || clean === 'igreels') {
      continue;
    }
    if (seen.has(clean)) {
      continue;
    }
    // YouTube counts characters + commas (~2 chars overhead per tag) toward the 500-char limit
    const projected = charBudget + clean.length + (out.length > 0 ? 2 : 0);
    if (projected > 475 || out.length >= 22) {
      continue;
    }
    seen.add(clean);
    out.push(clean);
    charBudget = projected;
  }
  return out;
}

function buildPlatformHashtags(
  specific: string[],
  platform: 'youtube' | 'instagram' | 'facebook',
): string[] {
  const blocked =
    platform === 'youtube' ? new Set(['reels', 'igreels']) : new Set(['shorts', 'ytshorts']);
  const defaults =
    platform === 'youtube'
      ? ['shorts', 'fitnesstips', 'fitsforge']
      : platform === 'instagram'
        ? ['fitnesstips', 'workout', 'nutrition', 'fitsforge']
        : ['fitnesstips', 'healthyhabits', 'workout', 'fitsforge'];

  const merged = [...specific, ...defaults]
    .map(normalizeTag)
    .filter((t) => t.length >= 2 && !blocked.has(t));

  const deduped = Array.from(new Set(merged));
  if (platform === 'youtube') {
    const rest = deduped.filter((t) => t !== 'shorts').slice(0, 4);
    return [...rest, 'shorts'];
  }
  return deduped.slice(0, 5);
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

function buildStandardProCtaScene(options: {
  title: string;
  headline?: string;
  voiceText: string;
}): VideoScene {
  return {
    kind: 'cta_card',
    id: 'cta',
    durationSec: 5,
    badge: 'FITSFORGE · FREE & $9.99/MO PRO',
    title: options.title,
    headline: options.headline ?? 'Build Your Plan in Seconds',
    subheadline: 'Free calculators · $9.99/mo full Pro (0 ads)',
    priceTag: '$9.99/month (~$0.33/day)',
    valueBullets: [
      'Custom home & gym workout plans',
      '7-day meal plans + grocery list',
      'Calorie, protein & weight tracker',
    ],
    ctaUrlLabel: 'Start free at fitsforge.com',
    accent: 'emerald',
    presenterLayout: 'split',
    presenterPose: 'gesture',
    voiceText: options.voiceText,
  };
}

function finalizeScript(
  selection: DailySelection,
  partial: Omit<
    VideoScript,
    | 'totalDurationSec'
    | 'youtubeTitle'
    | 'youtubeDescription'
    | 'youtubeTags'
    | 'instagramCaption'
    | 'instagramHashtags'
    | 'facebookTitle'
    | 'facebookDescription'
    | 'facebookHashtags'
    | 'hashtags'
    | 'audioVariant'
    | 'albumTrackId'
    | 'albumTrackTitle'
    | 'themeId'
    | 'presenterId'
  > & {
    youtubeHookTitle: string;
    facebookHookTitle?: string;
    summaryLine: string;
    valueLines: string[];
    commentPrompt: string;
    seoKeywords: string[];
    nicheHashtags: string[];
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

  const youtubeHashtags = buildPlatformHashtags(partial.nicheHashtags, 'youtube');
  const instagramHashtags = buildPlatformHashtags(partial.nicheHashtags, 'instagram');
  const facebookHashtags = buildPlatformHashtags(partial.nicheHashtags, 'facebook');
  const youtubeTags = buildYouTubeTags(partial.seoKeywords);

  const safeHookTitle = sanitizeYt(partial.youtubeHookTitle);
  const rawYtTitle = `${safeHookTitle} #Shorts`;
  const youtubeTitle =
    rawYtTitle.length <= 100 ? rawYtTitle : `${shortenText(safeHookTitle, 91)} #Shorts`;

  const facebookTitle = shortenText(partial.facebookHookTitle ?? safeHookTitle, 100);

  const ytHashLine = youtubeHashtags.map((h) => `#${h}`).join(' ');
  const igHashLine = instagramHashtags.map((h) => `#${h}`).join(' ');
  const fbHashLine = facebookHashtags.map((h) => `#${h}`).join(' ');

  const youtubeDescription = [
    sanitizeYt(partial.summaryLine),
    '',
    'Key Takeaways:',
    ...partial.valueLines.map((line) => `- ${sanitizeYt(line)}`),
    '',
    sanitizeYt(partial.commentPrompt),
    '',
    `Try our free BMR, macro, and workout tools at ${partial.ctaUrl}`,
    `Unlock custom weekly workout splits, 7-day allergy-safe meal plans & tracking for $9.99/mo (100% ad-free): ${BRAND_CONFIG.url}/pricing`,
    '',
    `Disclaimer: ${sanitizeYt(BRAND_CONFIG.disclaimer)}`,
    '',
    ytHashLine,
  ].join('\n');

  const instagramCaption = [
    partial.commentPrompt,
    '',
    partial.summaryLine,
    '',
    ...partial.valueLines.map((line) => `• ${line}`),
    '',
    `Free calculators & guides at fitsforge.com (link in bio).`,
    `Full custom workouts + 7-day meal plans: $9.99/month (zero ads) at fitsforge.com/pricing`,
    '',
    igHashLine,
  ]
    .join('\n')
    .slice(0, 2200);

  const facebookDescription = [
    partial.commentPrompt,
    '',
    `${partial.facebookHookTitle ?? partial.youtubeHookTitle}`,
    partial.summaryLine,
    '',
    ...partial.valueLines.map((line) => `• ${line}`),
    '',
    `Explore free tools at ${partial.ctaUrl} or unlock full custom workouts & 7-day meal plans for $9.99/mo at ${BRAND_CONFIG.url}/pricing`,
    '',
    fbHashLine,
  ]
    .join('\n')
    .slice(0, 2200);

  const themeId = THEME_ORDER[Math.abs(selection.dayIndex) % THEME_ORDER.length]!;
  const albumTrack = pickCompatibleAlbumTrack(partial.audioMood, selection.dayIndex);
  const defaultVoice = KOKORO_VOICES[Math.abs(selection.dayIndex) % KOKORO_VOICES.length]!;
  const presenterId = inferPresenterFromVoiceId(defaultVoice, selection.dayIndex);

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
    presenterId,
    themeId,
    scenes: partial.scenes,
    ctaUrl: partial.ctaUrl,
    youtubeTitle,
    youtubeDescription,
    youtubeTags,
    instagramCaption,
    instagramHashtags,
    facebookTitle,
    facebookDescription,
    facebookHashtags,
    hashtags: youtubeHashtags,
  };
}

function buildExerciseScript(selection: DailySelection, exercise: Exercise): VideoScript {
  const shortEx = shortenText(exercise.name, 34);
  const muscle = exercise.primaryMuscle;
  const muscleLower = muscle.toLowerCase();
  const equipmentLabel = formatEquipmentLabel(exercise.equipment);

  const c1 = cleanClause(exercise.instructions[0] ?? 'Set your stance and brace your core.', 115);
  const c2 = cleanClause(
    exercise.instructions[1] ?? 'Control the lowering phase with steady tension.',
    115,
  );
  const c3 = cleanClause(
    exercise.instructions[2] ?? 'Drive smoothly through the full range of motion.',
    115,
  );

  const mistake1 = cleanClause(
    exercise.mistakes[0] ?? 'Using momentum instead of muscle control',
    84,
  );
  const mistake2 = cleanClause(
    exercise.mistakes[1] ?? 'Cutting the range of motion short',
    80,
  );

  const hookVariants = [
    `STOP Doing ${shortEx} Wrong`,
    `Fix Your ${shortEx} in 30 Seconds`,
    `Why Your ${shortEx} Feels Off`,
  ];
  const hookTitle = hookVariants[Math.abs(selection.dayIndex) % hookVariants.length]!;

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: `${muscle.toUpperCase()} FORM FIX`,
      kicker: 'STOP DOING THIS WRONG',
      title: shortEx,
      subtitle: `Fix your ${muscleLower} form in 3 quick cues`,
      heroMetric: `${exercise.defaultSets}x${exercise.defaultReps}`,
      heroUnit: `${muscle} · ${exercise.defaultRestSeconds}s rest`,
      highlightPills: [equipmentLabel, '3 Form Fixes'],
      accent: 'emerald',
      presenterLayout: 'hero',
      presenterPose: 'gesture',
      voiceText: `Stop wasting ${muscleLower} gains on ${exercise.name}. Fix these mistakes right now!`,
    },
    {
      kind: 'mistake_cards',
      id: 'mistakes',
      durationSec: 5.5,
      badge: 'AVOID THESE MISTAKES',
      title: 'Fix This Immediately',
      mistakes: [
        { mistake: mistake1, fixHint: 'Slow down and keep tension tight on every rep' },
        { mistake: mistake2, fixHint: `Lock shoulder blades and focus on ${muscleLower}` },
      ],
      accent: 'rose',
      presenterLayout: 'split',
      presenterPose: 'neutral',
      voiceText: `Mistake one: ${lowerFirst(mistake1)}. Slow down and stay tight!`,
    },
    {
      kind: 'tip_spotlight',
      id: 'step-1',
      durationSec: 4.5,
      badge: 'FORM CUE 1 OF 3',
      title: 'Nail Your Setup',
      stepLabel: 'STEP 1 · SETUP',
      headline: 'Lock Your Starting Position',
      detail: c1,
      visualTag: 'exercise',
      muscleGroup: muscle,
      tempoLabel: 'Brace Core · Set Grip',
      progressCurrent: 1,
      progressTotal: 3,
      accent: 'emerald',
      presenterLayout: 'split',
      presenterPose: 'neutral',
      voiceText: `Step one: ${lowerFirst(c1)}.`,
    },
    {
      kind: 'tip_spotlight',
      id: 'step-2',
      durationSec: 4.5,
      badge: 'FORM CUE 2 OF 3',
      title: 'Control the Rep',
      stepLabel: 'STEP 2 · EXECUTION',
      headline: `Feel Your ${muscle} Work`,
      detail: c2,
      visualTag: 'exercise',
      muscleGroup: muscle,
      tempoLabel: '2s Lower · Zero Bounce',
      progressCurrent: 2,
      progressTotal: 3,
      accent: 'sky',
      presenterLayout: 'split',
      presenterPose: 'gesture',
      voiceText: `Step two: ${lowerFirst(c2)}.`,
    },
    {
      kind: 'tip_spotlight',
      id: 'step-3',
      durationSec: 5,
      badge: 'FORM CUE 3 OF 3',
      title: 'Finish Strong',
      stepLabel: 'STEP 3 · LOCKOUT',
      headline: 'Drive Without Momentum',
      detail: c3,
      metricValue: `Avoid: ${cleanClause(mistake2, 40)}`,
      metricLabel: 'KEY REMINDER',
      visualTag: 'exercise',
      muscleGroup: muscle,
      tempoLabel: 'Full Range · Smooth Drive',
      progressCurrent: 3,
      progressTotal: 3,
      accent: 'emerald',
      presenterLayout: 'split',
      presenterPose: 'neutral',
      voiceText: `Step three: ${lowerFirst(c3)}. And avoid ${lowerFirst(mistake2)}.`,
    },
    {
      kind: 'stats_grid',
      id: 'specs',
      durationSec: 4.5,
      badge: 'SAVE THIS CHEAT SHEET',
      title: 'Your Exact Workout Numbers',
      stats: [
        { label: 'Target Muscle', value: muscle, accent: 'emerald' },
        {
          label: 'Sets x Reps',
          value: `${exercise.defaultSets} x ${exercise.defaultReps}`,
          accent: 'sky',
        },
        { label: 'Rest Timer', value: `${exercise.defaultRestSeconds} sec`, accent: 'amber' },
        { label: 'Equipment', value: equipmentLabel, accent: 'emerald' },
      ],
      accent: 'emerald',
      presenterLayout: 'pip',
      presenterPose: 'neutral',
      voiceText: `Run ${exercise.defaultSets} sets of ${exercise.defaultReps} reps with ${exercise.defaultRestSeconds} seconds rest.`,
    },
    buildStandardProCtaScene({
      title: 'Save This For Workout Day',
      headline: 'Want Workouts Built For You?',
      voiceText: `Save this for your next ${muscleLower} workout! Get custom splits and 7-day meal plans for $9.99 a month at fitsforge.com.`,
    }),
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/exercises/${exercise.slug}`;
  return finalizeScript(selection, {
    id: buildScriptId(selection, exercise.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: exercise.slug,
    topicLabel: exercise.name,
    coverKicker: `${muscle.toUpperCase()} FORM FIX`,
    coverTitle: shortEx,
    coverSubtitle: `${exercise.defaultSets}x${exercise.defaultReps} · Stop These Mistakes`,
    audioMood: 'energetic',
    scenes,
    ctaUrl,
    youtubeHookTitle: hookTitle,
    facebookHookTitle: `${hookTitle} (${muscle} Guide)`,
    summaryLine: `How to perform ${exercise.name} with proper ${muscleLower} form: ${exercise.defaultSets} sets of ${exercise.defaultReps} reps (${exercise.defaultRestSeconds}s rest) and common mistakes to avoid.`,
    valueLines: [
      `Cue 1: ${c1}`,
      `Cue 2: ${c2}`,
      `Cue 3: ${c3}`,
      `Avoid: ${mistake1}`,
    ],
    commentPrompt: `Save this before your next ${muscleLower} day! Which mistake did you catch—1 or 2? Comment below 👇`,
    seoKeywords: [
      exercise.name,
      `${exercise.name} form`,
      `how to do ${exercise.name}`,
      `${exercise.name} mistakes`,
      `${muscle} workout`,
      `${muscle} exercises`,
      `${equipmentLabel} workout`,
      'proper lifting form',
      'gym form tips',
      'beginner gym tips',
    ],
    nicheHashtags: [
      exercise.name.split(' ')[0] ?? muscleLower,
      `${muscleLower}workout`,
      'exerciseform',
      'gymtips',
    ],
  });
}

function buildFoodSpotlightScript(selection: DailySelection, food: FoodItem): VideoScript {
  const cleanName = cleanFoodTitle(food.name);
  const shortFood = shortenText(cleanName, 32);
  const proteinPer100Kcal =
    food.calories > 0 ? Number(((food.proteinG / food.calories) * 100).toFixed(1)) : 0;

  const proteinGrade =
    proteinPer100Kcal >= 12
      ? 'S-TIER LEAN PROTEIN'
      : proteinPer100Kcal >= 8
        ? 'GREAT PROTEIN PICK'
        : 'BALANCED FUEL';

  const dietSlice = food.dietTags.slice(0, 3).join(', ');
  const allergenNote =
    food.allergens.length > 0 ? `Contains ${food.allergens.join(', ')}` : 'Top-9 Allergen Free';
  const allergenSpoken =
    food.allergens.length > 0
      ? `watch out if you avoid ${food.allergens.join(' or ')}`
      : 'and it is free of top nine allergens';

  const microStats = [
    { label: 'Protein Score', value: `${proteinPer100Kcal}g / 100cal`, accent: 'emerald' as const },
    { label: 'Dietary Fiber', value: `${food.fiberG} g`, accent: 'sky' as const },
    {
      label: 'Potassium',
      value: `${food.micronutrients.potassiumMg} mg`,
      accent: 'amber' as const,
    },
    {
      label: 'Iron / Calcium',
      value: `${food.micronutrients.ironMg}mg / ${food.micronutrients.calciumMg}mg`,
      accent: 'emerald' as const,
    },
  ];

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: 'MACRO REALITY CHECK',
      kicker: 'IS IT WORTH EATING?',
      title: shortFood,
      subtitle: `${food.servingLabel} · Real macro breakdown`,
      heroMetric: `${food.proteinG}g`,
      heroUnit: `Protein in ${food.calories} kcal`,
      highlightPills: [proteinGrade, ...food.dietTags.slice(0, 2).map((d) => d.toUpperCase())].slice(
        0,
        3,
      ),
      accent: 'emerald',
      presenterLayout: 'hero',
      presenterPose: 'gesture',
      voiceText: `Want ${food.proteinG} grams of protein for just ${food.calories} calories? Let's break down ${cleanName}!`,
    },
    {
      kind: 'macro_rings',
      id: 'macros',
      durationSec: 6.5,
      badge: 'INSIDE 1 SERVING',
      title: 'Calories & Macros',
      subtitle: food.servingLabel,
      servingLabel: food.servingLabel,
      calories: food.calories,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatG: food.fatG,
      fiberG: food.fiberG,
      highlights: [
        { label: 'Protein Density', value: `${proteinPer100Kcal}g / 100 kcal` },
        { label: 'Tier Rating', value: proteinGrade },
      ],
      accent: 'emerald',
      presenterLayout: 'pip',
      presenterPose: 'neutral',
      voiceText: `One serving gives ${food.calories} calories, ${food.proteinG} grams protein, ${food.carbsG} carbs, and ${food.fatG} grams fat.`,
    },
    {
      kind: 'stats_grid',
      id: 'micros',
      durationSec: 5.5,
      badge: 'BEYOND MACROS',
      title: 'Protein Score & Minerals',
      stats: microStats,
      accent: 'sky',
      presenterLayout: 'pip',
      presenterPose: 'neutral',
      voiceText: `That is ${proteinPer100Kcal} grams of protein per hundred calories, plus ${food.fiberG} grams of fiber and ${food.micronutrients.potassiumMg} milligrams potassium.`,
    },
    {
      kind: 'tip_spotlight',
      id: 'diet-fit',
      durationSec: 5.5,
      badge: 'DIET & ALLERGY FIT',
      title: 'Should You Eat It?',
      stepLabel: proteinGrade,
      headline: `Fits ${food.dietTags.slice(0, 2).join(' & ')} plans`,
      detail: `${allergenNote}. Compatible with ${dietSlice} goals for clean daily fat loss or muscle gain.`,
      metricValue: `${food.proteinG}g Protein · ${food.calories} kcal`,
      metricLabel: food.servingLabel.toUpperCase(),
      visualTag: 'food',
      accent: 'emerald',
      presenterLayout: 'split',
      presenterPose: 'gesture',
      voiceText: `It fits ${dietSlice} plans cleanly, ${allergenSpoken}, making daily protein goals simple.`,
    },
    {
      kind: 'step_list',
      id: 'usage',
      durationSec: 5.5,
      badge: 'HOW TO USE IT',
      title: 'Smart Coach Takeaways',
      steps: [
        {
          heading: 'Pair For Full Satiety',
          detail: `Combine with high-fiber veggies or slow carbs to stay full longer on a cut.`,
        },
        {
          heading: 'Easy Macro Swap',
          detail: `Hits ${food.proteinG}g protein reliably in ${food.servingLabel}.`,
        },
      ],
      accent: 'sky',
      presenterLayout: 'split',
      presenterPose: 'neutral',
      voiceText: `Pair it with fibrous veggies to crush cravings while keeping calories super low.`,
    },
    buildStandardProCtaScene({
      title: 'Build Meals Around Foods You Love',
      headline: 'Auto-Build Your 7-Day Plan',
      voiceText: `Save this food check! Build 7-day allergy-safe meal plans and custom workouts for $9.99 a month at fitsforge.com.`,
    }),
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/foods/${food.id}`;
  return finalizeScript(selection, {
    id: buildScriptId(selection, food.id),
    date: selection.date,
    format: selection.topic.format,
    slug: food.id,
    topicLabel: food.name,
    coverKicker: proteinGrade,
    coverTitle: shortFood,
    coverSubtitle: `${food.proteinG}g Protein · ${food.calories} kcal`,
    audioMood: 'clean',
    scenes,
    ctaUrl,
    youtubeHookTitle: `${food.proteinG}g Protein for ${food.calories} Cal?! ${shortFood}`,
    facebookHookTitle: `${shortFood}: ${food.proteinG}g Protein in ${food.calories} Calories (Worth Eating?)`,
    summaryLine: `${cleanName} (${food.servingLabel}) packs ${food.proteinG}g protein, ${food.calories} kcal, ${food.carbsG}g carbs, ${food.fatG}g fat, and ${food.fiberG}g fiber (${proteinPer100Kcal}g protein per 100 kcal).`,
    valueLines: [
      `Rating: ${proteinGrade} (${proteinPer100Kcal}g protein per 100 calories)`,
      `Diet fit: ${food.dietTags.join(', ')} (${allergenNote})`,
      `Micronutrients: ${food.micronutrients.potassiumMg}mg potassium, ${food.micronutrients.ironMg}mg iron`,
    ],
    commentPrompt: `Would you add ${shortFood} to your daily rotation? Save this macro check and comment YES or NO 👇`,
    seoKeywords: [
      `${cleanName} macros`,
      `${cleanName} protein`,
      `${cleanName} calories`,
      'high protein foods',
      'high protein low calorie foods',
      'fat loss foods',
      'protein per calorie',
      'healthy meal prep',
      ...food.dietTags.slice(0, 3).map((d) => `${d} high protein`),
    ],
    nicheHashtags: ['highprotein', 'macros', 'fatloss', 'healthyfood'],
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
  const leftPct = Math.max(12, Math.round((leftVal / maxVal) * 100));
  const rightPct = Math.max(12, Math.round((rightVal / maxVal) * 100));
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

  const leftShort = shortenText(cleanFoodTitle(left.name), 22);
  const rightShort = shortenText(cleanFoodTitle(right.name), 22);
  const leftWins = leftDensity >= rightDensity;
  const winnerName = leftWins ? leftShort : rightShort;
  const winnerDensity = leftWins ? leftDensity : rightDensity;
  const winnerItem = leftWins ? left : right;
  const runnerUpName = leftWins ? rightShort : leftShort;
  const runnerUpItem = leftWins ? right : left;
  const verdict = `${winnerName} wins lean protein density (${winnerDensity}g / 100 kcal).`;

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: 'FAT LOSS FOOD BATTLE',
      kicker: 'WHICH ONE WINS?',
      title: `${leftShort} vs ${rightShort}`,
      subtitle: 'Let the real macros settle the debate',
      heroMetric: 'VS',
      heroUnit: `${left.proteinG}g vs ${right.proteinG}g Protein`,
      highlightPills: [pair.angle, 'Real Food Data'],
      accent: 'amber',
      presenterLayout: 'hero',
      presenterPose: 'gesture',
      voiceText: `${leftShort} versus ${rightShort}. Which one actually wins for fat loss? Let's settle this right now!`,
    },
    {
      kind: 'duel_bars',
      id: 'duel',
      durationSec: 9.5,
      badge: '3-ROUND SHOWDOWN',
      title: 'Head-to-Head Macros',
      leftName: leftShort,
      leftSub: left.servingLabel,
      rightName: rightShort,
      rightSub: right.servingLabel,
      rounds,
      verdict,
      accent: 'amber',
      presenterLayout: 'pip',
      presenterPose: 'neutral',
      voiceText: `Protein: ${left.proteinG} grams versus ${right.proteinG}. Calories: ${left.calories} versus ${right.calories}. And protein per 100 calories goes to ${winnerName}!`,
    },
    {
      kind: 'tip_spotlight',
      id: 'winner',
      durationSec: 5.5,
      badge: 'OFFICIAL WINNER',
      title: `${winnerName} Takes the Crown`,
      stepLabel: 'MOST PROTEIN PER CALORIE',
      headline: `${winnerName} Wins`,
      detail: `Delivers ${winnerItem.proteinG}g protein for just ${winnerItem.calories} calories (${winnerDensity}g per 100 kcal).`,
      metricValue: `${winnerDensity}g / 100 kcal`,
      metricLabel: 'PROTEIN EFFICIENCY',
      visualTag: 'winner',
      accent: 'emerald',
      presenterLayout: 'split',
      presenterPose: 'gesture',
      voiceText: `The winner for cutting is ${winnerName}, packing ${winnerDensity} grams of protein per hundred calories!`,
    },
    {
      kind: 'step_list',
      id: 'when-to-pick',
      durationSec: 7.5,
      badge: 'HOW TO CHOOSE',
      title: 'Which Should You Eat?',
      steps: [
        {
          heading: `Choose ${winnerName} To Cut`,
          detail: `${winnerItem.proteinG}g protein in ${winnerItem.calories} kcal keeps calories tight.`,
        },
        {
          heading: `Choose ${runnerUpName} For Energy`,
          detail: `${runnerUpItem.proteinG}g protein · ${runnerUpItem.calories} kcal when you need extra fuel.`,
        },
      ],
      accent: 'emerald',
      presenterLayout: 'split',
      presenterPose: 'neutral',
      voiceText: `Pick ${winnerName} when cutting fat, and pick ${runnerUpName} when you have extra calories to spare.`,
    },
    buildStandardProCtaScene({
      title: 'Comment Your Winner Below',
      headline: 'Get Daily Meal Swaps Automatically',
      voiceText: `Which team are you on? Drop it in the comments, and build your 7-day meal plan for $9.99 a month at fitsforge.com!`,
    }),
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
    youtubeHookTitle: `${leftShort} vs ${rightShort}: Which Wins for Fat Loss?`,
    facebookHookTitle: `${leftShort} vs ${rightShort} — Surprising Protein Winner!`,
    summaryLine: `Macro battle between ${left.name} (${left.calories} kcal, ${left.proteinG}g protein) and ${right.name} (${right.calories} kcal, ${right.proteinG}g protein). Winner for lean protein density: ${winnerName} (${winnerDensity}g per 100 kcal).`,
    valueLines: [
      `${left.name}: ${left.proteinG}g protein, ${left.calories} kcal (${leftDensity}g / 100 kcal)`,
      `${right.name}: ${right.proteinG}g protein, ${right.calories} kcal (${rightDensity}g / 100 kcal)`,
      verdict,
    ],
    commentPrompt: `Team ${leftShort} or Team ${rightShort}? Drop your pick in the comments 👇`,
    seoKeywords: [
      `${leftShort} vs ${rightShort}`,
      `${rightShort} vs ${leftShort}`,
      `${leftShort} protein`,
      `${rightShort} protein`,
      'high protein food comparison',
      'best protein for fat loss',
      'protein per calorie',
      'macro comparison',
      'meal prep protein',
    ],
    nicheHashtags: ['foodcomparison', 'highprotein', 'fatloss', 'macros'],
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
  const goalLabel = formatGoalLabel(preset.goal);
  const goalSpoken = formatGoalSpoken(preset.goal);

  const sampleMeals = preset.sampleFoodIds
    .map((id) => allFoods.find((f) => f.id === id))
    .filter((f): f is FoodItem => Boolean(f));

  const mealScenes: VideoScene[] = sampleMeals.slice(0, 3).map((food, idx) => {
    const foodClean = cleanFoodTitle(food.name);
    const shortFood = shortenText(foodClean, 28);
    return {
      kind: 'tip_spotlight',
      id: `meal-${idx + 1}`,
      durationSec: 5,
      badge: `EASY MEAL IDEA ${idx + 1} OF 3`,
      title: 'Hit Your Protein Fast',
      stepLabel: `MEAL ${idx + 1} · ${food.servingLabel.toUpperCase()}`,
      headline: shortFood,
      detail: `Locks in ${food.proteinG}g protein with just ${food.calories} calories (${food.carbsG}g carbs · ${food.fatG}g fat).`,
      metricValue: `${food.proteinG}g Protein`,
      metricLabel: `${food.calories} KCAL PER SERVING`,
      visualTag: 'food',
      progressCurrent: idx + 1,
      progressTotal: 3,
      accent: idx === 1 ? 'sky' : 'emerald',
      presenterLayout: 'split',
      presenterPose: idx === 1 ? 'gesture' : 'neutral',
      voiceText:
        idx === 2
          ? `Number three: ${foodClean} adds ${food.proteinG} grams protein at ${food.calories} calories. Plus aim for ${(waterMl / 1000).toFixed(1)} liters of water!`
          : `Meal ${idx + 1}: ${foodClean} gives ${food.proteinG} grams of protein for ${food.calories} calories.`,
    };
  });

  const scenes: VideoScene[] = [
    {
      kind: 'hook',
      id: 'hook',
      durationSec: 4,
      badge: `${goalLabel.toUpperCase()} BLUEPRINT`,
      kicker: `${preset.weightKg} KG · ${preset.dietPreference.toUpperCase()}`,
      title: `${preset.weightKg}kg ${goalLabel} Plan`,
      subtitle: 'Stop guessing — hit these exact daily numbers',
      heroMetric: `${calorieTarget}`,
      heroUnit: `Calories / Day · ${macros.proteinG}g Protein`,
      highlightPills: [`${(waterMl / 1000).toFixed(1)}L Water`, `${preset.dietPreference} Meals`],
      accent: 'sky',
      presenterLayout: 'hero',
      presenterPose: 'gesture',
      voiceText: `If you weigh ${preset.weightKg} kilos and want ${goalSpoken}, stop guessing calories. Here is your exact blueprint!`,
    },
    {
      kind: 'macro_rings',
      id: 'macros',
      durationSec: 6.5,
      badge: 'DAILY MACRO TARGETS',
      title: 'Hit These Every Day',
      subtitle: `${preset.weightKg} kg ${preset.dietPreference} targets`,
      servingLabel: 'Full Day Target',
      calories: calorieTarget,
      proteinG: macros.proteinG,
      carbsG: macros.carbsG,
      fatG: macros.fatG,
      fiberG: macros.fiberG,
      highlights: [
        { label: 'Daily Water', value: `${(waterMl / 1000).toFixed(1)} Liters` },
        { label: 'Daily Burn (TDEE)', value: `${tdee} kcal` },
      ],
      accent: 'emerald',
      presenterLayout: 'pip',
      presenterPose: 'neutral',
      voiceText: `Aim for ${calorieTarget} calories daily: ${macros.proteinG} grams protein, ${macros.carbsG} carbs, and ${macros.fatG} grams fat.`,
    },
    ...mealScenes,
    buildStandardProCtaScene({
      title: 'Get Your Exact Custom Numbers',
      headline: 'Free Macro Calculator + 7-Day Plans',
      voiceText: `Save this blueprint! Calculate your exact numbers free, or unlock full meal plans and workouts for $9.99 a month at fitsforge.com.`,
    }),
  ];

  const ctaUrl = `${BRAND_CONFIG.url}/calculators/macro`;
  return finalizeScript(selection, {
    id: buildScriptId(selection, preset.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: preset.slug,
    topicLabel: preset.title,
    coverKicker: `${preset.weightKg}KG BLUEPRINT`,
    coverTitle: `${preset.weightKg}kg ${goalLabel}`,
    coverSubtitle: `${calorieTarget} kcal · ${macros.proteinG}g Protein`,
    audioMood: 'clean',
    scenes,
    ctaUrl,
    youtubeHookTitle: `${preset.weightKg}kg ${goalLabel}? Eat ${calorieTarget} Cal Like This`,
    facebookHookTitle: `Exact ${preset.dietPreference} Macro Blueprint for ${preset.weightKg}kg ${goalLabel} (${calorieTarget} kcal)`,
    summaryLine: `Complete ${preset.weightKg} kg ${preset.dietPreference} ${goalSpoken} targets: ${calorieTarget} calories/day (TDEE ${tdee} kcal), ${macros.proteinG}g protein, ${macros.carbsG}g carbs, ${macros.fatG}g fat, and ${(waterMl / 1000).toFixed(1)}L water.`,
    valueLines: [
      `Daily Target: ${calorieTarget} kcal | Maintenance Burn: ${tdee} kcal`,
      `Macros: ${macros.proteinG}g Protein · ${macros.carbsG}g Carbs · ${macros.fatG}g Fat`,
      ...sampleMeals.map(
        (m) => `Sample Food: ${cleanFoodTitle(m.name)} (${m.proteinG}g protein, ${m.calories} kcal)`,
      ),
    ],
    commentPrompt: `Save this macro blueprint! Want a custom calculation for your body weight? Comment your goal below 👇`,
    seoKeywords: [
      `${preset.weightKg}kg ${goalLabel.toLowerCase()} diet`,
      `${goalLabel.toLowerCase()} meal plan`,
      `${preset.dietPreference} high protein meal plan`,
      'calorie deficit macros',
      'daily protein target',
      'how much protein per day',
      'macro calculator',
      'tdee calculator',
    ],
    nicheHashtags: ['caloriedeficit', 'macros', preset.dietPreference, 'fatloss'],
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
      badge: '100% AD-FREE FITNESS',
      kicker: 'STOP OVERPAYING',
      title: shortenText(promo.hookTitle, 40),
      subtitle: 'Workouts + 7-Day Meal Plans + Macro Tracker',
      heroMetric: '$9.99',
      heroUnit: 'per month (~$0.33/day) · Zero Ads',
      highlightPills: ['Free Tools Forever', '7 Diets · 9 Allergens'],
      accent: 'emerald',
      presenterLayout: 'hero',
      presenterPose: 'gesture',
      voiceText: `Stop paying for three separate fitness apps! Here is how to run your entire training and diet in one clean place.`,
    },
    {
      kind: 'tip_spotlight',
      id: 'feat-workouts',
      durationSec: 5,
      badge: 'FEATURE 1 OF 3',
      title: 'Custom Weekly Workouts',
      stepLabel: 'HOME OR GYM · LIVE REST TIMER',
      headline: 'Built Around Your Gear',
      detail:
        'Pick bodyweight, dumbbells, or full gym splits across 162 guided exercises with built-in rest timers.',
      metricValue: '162 Exercises',
      metricLabel: 'HOME & GYM SPLITS',
      visualTag: 'app',
      progressCurrent: 1,
      progressTotal: 3,
      accent: 'emerald',
      presenterLayout: 'split',
      presenterPose: 'neutral',
      voiceText: `First, custom home and gym workouts matched strictly to your equipment, with a live rest timer.`,
    },
    {
      kind: 'tip_spotlight',
      id: 'feat-meals',
      durationSec: 5,
      badge: 'FEATURE 2 OF 3',
      title: 'Auto 7-Day Meal Plans',
      stepLabel: '7 DIETS · 9 ALLERGY FILTERS',
      headline: 'Meals + Grocery List In 10s',
      detail:
        'Every meal hits your exact calories and protein across 327 clean cooked foods with one-tap swaps.',
      metricValue: '327 Real Foods',
      metricLabel: 'ZERO BARCODE JUNK',
      visualTag: 'app',
      progressCurrent: 2,
      progressTotal: 3,
      accent: 'sky',
      presenterLayout: 'split',
      presenterPose: 'gesture',
      voiceText: `Second, automatic 7-day allergy-safe meal plans with a ready-to-shop grocery checklist.`,
    },
    {
      kind: 'comparison_table',
      id: 'compare',
      durationSec: 7.5,
      badge: 'SIDE BY SIDE',
      title: 'FitsForge vs Other Apps',
      leftColumn: promo.leftColumn,
      rightColumn: promo.rightColumn,
      rows: promo.rows.slice(0, 3).map((r) => ({ ...r, highlightLeft: true })),
      callout: 'Free calculators forever · Upgrade anytime for $9.99/mo.',
      accent: 'emerald',
      presenterLayout: 'pip',
      presenterPose: 'neutral',
      voiceText: `Zero banner ads, permanent free calculators, and full workouts plus meals together for $9.99 a month.`,
    },
    {
      kind: 'step_list',
      id: 'track',
      durationSec: 5,
      badge: 'FEATURE 3 OF 3',
      title: 'Stay Consistent Effortlessly',
      steps: [
        {
          heading: 'Daily Calorie & Protein Log',
          detail: 'Log meals, water, and body weight trends in under 30 seconds.',
        },
        {
          heading: 'Weekly Progress Forecasts',
          detail: 'Clear weight trend charts & PDF reports without tracking clutter.',
        },
      ],
      accent: 'emerald',
      presenterLayout: 'split',
      presenterPose: 'neutral',
      voiceText: `Track your calories, protein, water, and weight trends in one zero-clutter dashboard.`,
    },
    buildStandardProCtaScene({
      title: 'Try Free Tools First',
      headline: 'Preview Day 1 Free In 10 Seconds',
      voiceText: `Test our macro calculator free right now at fitsforge.com, and unlock full Pro anytime for $9.99 a month!`,
    }),
  ];

  return finalizeScript(selection, {
    id: buildScriptId(selection, promo.slug),
    date: selection.date,
    format: selection.topic.format,
    slug: promo.slug,
    topicLabel: promo.title,
    coverKicker: 'ALL-IN-ONE FITNESS',
    coverTitle: shortenText(promo.title, 34),
    coverSubtitle: 'Workouts + 7-Day Meals · $9.99/mo',
    audioMood: 'energetic',
    scenes,
    ctaUrl: promo.ctaUrl,
    youtubeHookTitle: shortenText(promo.hookTitle, 80),
    facebookHookTitle: `${promo.title} — Workouts, 7-Day Meal Plans & Tracking ($9.99/mo)`,
    summaryLine: promo.callout,
    valueLines: [
      'Custom home & gym workout plans + live rest timer (162 exercises)',
      '7-day meal plans across 7 diets & 9 allergy filters + grocery list',
      '100% ad-free daily macro, water & weight trend tracker for $9.99/mo',
    ],
    commentPrompt: `Would you rather use 1 clean app or juggle 3 separate trackers? Comment below 👇`,
    seoKeywords: [
      promo.title,
      'ad free calorie tracker',
      'workout and meal plan app',
      'best fitness app',
      '7 day meal planner',
      'macro tracker app',
      'home workout planner',
      'fitsforge',
    ],
    nicheHashtags: promo.hashtags,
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
