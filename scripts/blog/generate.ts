import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { parseBlogMarkdownFile, serializeBlogMarkdownFile } from '../../lib/blog/frontmatter';
import {
  buildShingles,
  evaluateBlogQuality,
  type QualityResult,
} from '../../lib/blog/quality';
import {
  BLOG_CATEGORIES,
  CONVERSION_PLAYBOOKS,
  type BlogCategory,
  type BlogFrontmatter,
  type BlogTopic,
} from '../../lib/blog/schema';
import {
  DRAFTS_DIR,
  POSTS_DIR,
  extractIsoDate,
  loadCatalogs,
  loadEnvFiles,
  parseCliArgs,
  readTopics,
  writeTopics,
} from './utils';

const DEFAULT_FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-3.6-flash',
];

const VERIFIED_CITATIONS: Record<
  'nutrition' | 'training' | 'recomp' | 'fatloss' | 'apps',
  BlogFrontmatter['citations']
> = {
  nutrition: [
    {
      label:
        'Jäger et al. (2017) International Society of Sports Nutrition Position Stand: Protein and Exercise',
      source: 'Journal of the International Society of Sports Nutrition',
      url: 'https://pubmed.ncbi.nlm.nih.gov/28642676/',
    },
    {
      label: 'USDA FoodData Central Nutrient Reference',
      source: 'U.S. Department of Agriculture',
      url: 'https://fdc.nal.usda.gov/',
    },
    {
      label: 'UK McCance and Widdowson Composition of Foods Integrated Dataset (CoFID)',
      source: 'GOV.UK / Public Health England',
      url: 'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid',
    },
    {
      label: 'WHO / FAO Protein and Amino Acid Requirements in Human Nutrition',
      source: 'World Health Organization',
      url: 'https://www.who.int/publications/i/item/9789241209359',
    },
    {
      label: 'NHS Eatwell Guide: Healthy Balanced Nutrition',
      source: 'UK National Health Service',
      url: 'https://www.nhs.uk/live-well/eat-well/',
    },
  ],
  fatloss: [
    {
      label:
        'Hall et al. (2016) Energy expenditure and body composition changes after an isocaloric ketogenic diet',
      source: 'American Journal of Clinical Nutrition',
      url: 'https://pubmed.ncbi.nlm.nih.gov/27385608/',
    },
    {
      label:
        'Jäger et al. (2017) International Society of Sports Nutrition Position Stand: Protein and Exercise',
      source: 'Journal of the International Society of Sports Nutrition',
      url: 'https://pubmed.ncbi.nlm.nih.gov/28642676/',
    },
    {
      label: 'WHO (2020) Guidelines on Physical Activity and Sedentary Behaviour',
      source: 'World Health Organization',
      url: 'https://www.who.int/publications/i/item/9789240015128',
    },
    {
      label: 'USDA FoodData Central Nutrient Reference',
      source: 'U.S. Department of Agriculture',
      url: 'https://fdc.nal.usda.gov/',
    },
    {
      label: 'NHS Eatwell Guide: Healthy Weight & Balanced Meals',
      source: 'UK National Health Service',
      url: 'https://www.nhs.uk/live-well/eat-well/',
    },
  ],
  training: [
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
    {
      label: 'ACSM (2009) Progression Models in Resistance Training for Healthy Adults',
      source: 'Medicine & Science in Sports & Exercise',
      url: 'https://pubmed.ncbi.nlm.nih.gov/19204579/',
    },
    {
      label: 'WHO (2020) Guidelines on Physical Activity and Sedentary Behaviour',
      source: 'World Health Organization',
      url: 'https://www.who.int/publications/i/item/9789240015128',
    },
  ],
  recomp: [
    {
      label:
        'Barakat et al. (2020) Body Recomposition: Can Trained Individuals Build Muscle and Lose Fat at the Same Time?',
      source: 'Strength and Conditioning Journal (LWW)',
      url: 'https://journals.lww.com/nsca-scj/fulltext/2020/10000/body_recomposition__can_trained_individuals_build.3.aspx',
    },
    {
      label:
        'Jäger et al. (2017) International Society of Sports Nutrition Position Stand: Protein and Exercise',
      source: 'Journal of the International Society of Sports Nutrition',
      url: 'https://pubmed.ncbi.nlm.nih.gov/28642676/',
    },
    {
      label:
        'Schoenfeld et al. (2017) Dose-response relationship between weekly resistance training volume and muscle mass',
      source: 'Journal of Sports Sciences',
      url: 'https://pubmed.ncbi.nlm.nih.gov/27433992/',
    },
    {
      label: 'WHO (2020) Guidelines on Physical Activity and Sedentary Behaviour',
      source: 'World Health Organization',
      url: 'https://www.who.int/publications/i/item/9789240015128',
    },
  ],
  apps: [
    {
      label: 'USDA FoodData Central Nutrient Reference',
      source: 'U.S. Department of Agriculture',
      url: 'https://fdc.nal.usda.gov/',
    },
    {
      label: 'UK McCance and Widdowson Composition of Foods Integrated Dataset (CoFID)',
      source: 'GOV.UK / Public Health England',
      url: 'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid',
    },
    {
      label: 'WHO / FAO Protein and Amino Acid Requirements in Human Nutrition',
      source: 'World Health Organization',
      url: 'https://www.who.int/publications/i/item/9789241209359',
    },
    {
      label: 'Google Cloud Firestore Security Rules Overview',
      source: 'Firebase Documentation',
      url: 'https://firebase.google.com/docs/firestore/security/get-started',
    },
  ],
};

function pickCitations(category: BlogCategory): BlogFrontmatter['citations'] {
  if (category === 'workouts') return VERIFIED_CITATIONS.training;
  if (category === 'muscle-gain') return VERIFIED_CITATIONS.recomp;
  if (category === 'fat-loss' || category === 'healthy-habits') return VERIFIED_CITATIONS.fatloss;
  if (category === 'app-comparisons') return VERIFIED_CITATIONS.apps;
  return VERIFIED_CITATIONS.nutrition;
}

function buildDeterministicRelatedLinks(
  topic: BlogTopic,
  catalogs: ReturnType<typeof loadCatalogs>,
): BlogFrontmatter['relatedLinks'] {
  const links: BlogFrontmatter['relatedLinks'] = [];
  const seen = new Set<string>();
  const add = (label: string, href: string) => {
    if (seen.has(href) || links.length >= 6) return;
    seen.add(href);
    links.push({ label, href });
  };

  const calcLabels: Record<string, string> = {
    '/calculators/tdee': 'Free TDEE & Deficit Calculator',
    '/calculators/bmr': 'Free BMR Calculator',
    '/calculators/macro': 'Free Macro Calculator',
    '/calculators/protein': 'Free Protein Calculator',
    '/foods': 'Browse All 327+ Verified Foods',
    '/exercises': 'Browse All 162 Exercise Guides',
    '/pricing': 'Compare Free vs FitsForge Pro ($9.99/mo)',
    '/compare': 'Compare Fitness Tracking Apps',
  };
  add(calcLabels[topic.calculatorLink] ?? 'Open Matching FitsForge Tool', topic.calculatorLink);

  const firstFood = topic.relatedFoodIds[0] ? catalogs.foodById.get(topic.relatedFoodIds[0]) : undefined;
  if (firstFood) {
    add(`${firstFood.name.replace(/\s*\([^)]*\)\s*/g, ' ').trim()} Nutrition`, `/foods/${firstFood.id}`);
  }
  const firstEx = topic.relatedExerciseSlugs[0]
    ? catalogs.exerciseBySlug.get(topic.relatedExerciseSlugs[0])
    : undefined;
  if (firstEx) {
    add(`${firstEx.name} Guide`, `/exercises/${firstEx.slug}`);
  }
  const firstGuide = topic.relatedGuideSlugs[0];
  if (firstGuide && catalogs.validGuideSlugs.has(firstGuide)) {
    add('Related Reference Guide', `/guides/${firstGuide}`);
  }
  add('Explore FitsForge Pro ($9.99/mo)', '/pricing');
  return links;
}

function clampString(value: string, maxLen: number): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const trimmed = clean.slice(0, maxLen - 1);
  const lastSpace = trimmed.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.6 ? trimmed.slice(0, lastSpace) : trimmed).replace(/[,:;—-]+$/, '').trim();
}

interface CliConfig {
  count: number;
  category?: BlogCategory;
  priority?: 1 | 2 | 3;
  slug?: string;
  models: string[];
  minWords: number;
  concurrency: number;
  maxRetries: number;
  requestTimeoutMs: number;
  dripPerDay?: number;
  dryRun: boolean;
  resume: boolean;
  includeDrafts: boolean;
}

class ModelPool {
  private readonly cooldownUntil = new Map<string, number>();
  private readonly deadModels = new Set<string>();
  private cursor = 0;

  constructor(private readonly models: string[]) {}

  pick(): string | null {
    const now = Date.now();
    for (let offset = 0; offset < this.models.length; offset += 1) {
      const idx = (this.cursor + offset) % this.models.length;
      const name = this.models[idx]!;
      if (this.deadModels.has(name)) continue;
      if ((this.cooldownUntil.get(name) ?? 0) <= now) {
        this.cursor = (idx + 1) % this.models.length;
        return name;
      }
    }
    return null;
  }

  soonestAvailableMs(): number | null {
    let minWait: number | null = null;
    const now = Date.now();
    for (const name of this.models) {
      if (this.deadModels.has(name)) continue;
      const until = this.cooldownUntil.get(name) ?? 0;
      const wait = Math.max(0, until - now);
      if (minWait === null || wait < minWait) {
        minWait = wait;
      }
    }
    return minWait;
  }

  markCooldown(model: string, ms: number): void {
    this.cooldownUntil.set(model, Date.now() + ms);
  }

  markDead(model: string): void {
    this.deadModels.add(model);
  }

  aliveCount(): number {
    return this.models.filter((m) => !this.deadModels.has(m)).length;
  }
}

class AllModelsExhaustedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AllModelsExhaustedError';
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Timeout after ${timeoutMs}ms (${label})`)),
      timeoutMs,
    );
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function classifyApiError(err: unknown): {
  kind: 'daily_quota' | 'rate_limit' | 'transient' | 'not_found' | 'fatal';
  retryMs?: number;
  message: string;
} {
  const status = (err as { status?: number })?.status;
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();

  if (status === 404 || lower.includes('no longer available') || lower.includes('not found')) {
    return { kind: 'not_found', message: msg };
  }
  const delayMatch = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i.exec(msg);
  const parsedRetryMs = delayMatch ? Math.ceil(Number(delayMatch[1]) * 1000) : undefined;
  if (
    status === 429 &&
    (lower.includes('perday') ||
      lower.includes('per day') ||
      lower.includes('daily') ||
      lower.includes('limit: 0') ||
      (parsedRetryMs !== undefined && parsedRetryMs > 3600000))
  ) {
    return { kind: 'daily_quota', retryMs: parsedRetryMs, message: msg };
  }
  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('rate limit')) {
    return {
      kind: 'rate_limit',
      retryMs: parsedRetryMs ? Math.min(parsedRetryMs + 2000, 90000) : 35000,
      message: msg,
    };
  }
  if (
    status === 503 ||
    status === 500 ||
    status === 504 ||
    lower.includes('timeout') ||
    lower.includes('overloaded') ||
    lower.includes('high demand') ||
    lower.includes('fetch failed')
  ) {
    return { kind: 'transient', message: msg };
  }
  if (status === 401 || status === 403) {
    return { kind: 'fatal', message: msg };
  }
  return { kind: 'transient', message: msg };
}

function buildConfig(argv: string[]): CliConfig {
  const args = parseCliArgs(argv);
  const countRaw = typeof args.count === 'string' ? Number(args.count) : 1;
  const minWordsRaw = typeof args['min-words'] === 'string' ? Number(args['min-words']) : 2500;
  const concRaw = typeof args.concurrency === 'string' ? Number(args.concurrency) : 5;
  const retryRaw = typeof args['max-retries'] === 'string' ? Number(args['max-retries']) : 1;
  const timeoutRaw = typeof args.timeout === 'string' ? Number(args.timeout) : 95000;
  const dripRaw = typeof args['drip-per-day'] === 'string' ? Number(args['drip-per-day']) : undefined;
  const categoryRaw = typeof args.category === 'string' ? args.category : undefined;
  const priorityRaw = typeof args.priority === 'string' ? Number(args.priority) : undefined;

  if (categoryRaw && !(BLOG_CATEGORIES as readonly string[]).includes(categoryRaw)) {
    throw new Error(
      `Invalid --category "${categoryRaw}". Must be one of: ${BLOG_CATEGORIES.join(', ')}`,
    );
  }
  if (priorityRaw !== undefined && ![1, 2, 3].includes(priorityRaw)) {
    throw new Error('Invalid --priority. Must be 1, 2, or 3.');
  }

  let models: string[];
  if (typeof args.models === 'string') {
    models = args.models
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);
  } else if (typeof args.model === 'string') {
    models = [args.model.trim()];
  } else if (process.env.GEMINI_MODEL) {
    models = [
      process.env.GEMINI_MODEL.trim(),
      ...DEFAULT_FALLBACK_MODELS.filter((m) => m !== process.env.GEMINI_MODEL?.trim()),
    ];
  } else {
    models = [...DEFAULT_FALLBACK_MODELS];
  }

  return {
    count: Number.isFinite(countRaw) && countRaw > 0 ? Math.floor(countRaw) : 1,
    category: categoryRaw as BlogCategory | undefined,
    priority: priorityRaw as 1 | 2 | 3 | undefined,
    slug: typeof args.slug === 'string' ? args.slug : undefined,
    models,
    minWords: Number.isFinite(minWordsRaw) && minWordsRaw >= 1000 ? Math.floor(minWordsRaw) : 2500,
    concurrency: Math.max(1, Math.min(12, Number.isFinite(concRaw) ? Math.floor(concRaw) : 5)),
    maxRetries: Math.max(0, Math.min(2, Number.isFinite(retryRaw) ? Math.floor(retryRaw) : 1)),
    requestTimeoutMs: Math.max(30000, Number.isFinite(timeoutRaw) ? Math.floor(timeoutRaw) : 95000),
    dripPerDay: dripRaw && Number.isFinite(dripRaw) && dripRaw > 0 ? Math.floor(dripRaw) : undefined,
    dryRun: Boolean(args['dry-run']),
    resume: args.resume !== 'false',
    includeDrafts: args['include-drafts'] !== 'false',
  };
}

function buildPrompt(
  topic: BlogTopic,
  catalogs: ReturnType<typeof loadCatalogs>,
): string {
  const playbook = CONVERSION_PLAYBOOKS[topic.conversionAngle];
  const foodRows = topic.relatedFoodIds
    .map((id) => catalogs.foodById.get(id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f))
    .map(
      (f) =>
        `- /foods/${f.id} | ${f.name} | ${f.servingLabel} (${f.servingGrams}g) | ${f.calories} kcal | P ${f.proteinG}g | C ${f.carbsG}g | F ${f.fatG}g | Fiber ${f.fiberG}g`,
    )
    .join('\n');

  const exerciseRows = topic.relatedExerciseSlugs
    .map((s) => catalogs.exerciseBySlug.get(s))
    .filter((e): e is NonNullable<typeof e> => Boolean(e))
    .map(
      (e) =>
        `- /exercises/${e.slug} | ${e.name} | ${e.primaryMuscle} | ${e.equipment} | ${e.defaultSets}x${e.defaultReps} (${e.defaultRestSeconds}s rest)`,
    )
    .join('\n');

  const guideLinks = topic.relatedGuideSlugs.map((s) => `- /guides/${s}`).join('\n');

  return `You are the senior nutrition & strength editor for FitsForge (https://www.fitsforge.com), an ad-free fitness & nutrition platform.
Write ONE deeply useful, unique, evidence-based, high-converting blog post specifically about:
- Title: "${topic.title}"
- Target keyword: "${topic.targetKeyword}"
- Category: "${topic.category}" | Cluster: "${topic.cluster}" | Intent: "${topic.searchIntent}"

VERIFIED FITSFORGE LINKS & NUMBERS (USE ONLY THESE REAL PATHS — DO NOT INVENT ANY OTHER /foods/ OR /exercises/ SLUGS):
Foods:
${foodRows || '- /foods (link to the directory)'}
Exercises:
${exerciseRows || '- /exercises (link to the directory)'}
Guides:
${guideLinks}
Other valid links: /calculators/tdee, /calculators/bmr, /calculators/macro, /calculators/protein, /foods, /exercises, /pricing, /signup, /compare, /use-cases, /blog

PRO CONVERSION GOAL ($9.99 USD/month ≈ $0.33/day, global checkout, 100% ad-free, 1-click cancel):
- Pro unlocks: custom weekly home/gym workouts + live rest timer + 1-tap swaps + automatic progression; 7-day allergy-safe meal plans (7 diets, 9 allergy filters) + auto grocery list; daily food/protein/fiber/vitamin/water diary across 327+ foods; 7-day smoothed weight trend + goal-date forecast + measurements + private progress photos; weekly PDF/PNG reports + JSON export + cross-device sync.
- Conversion hook headline: "${playbook.headline}"
- Pain point to bridge naturally: "${playbook.painPoint}"

OUTPUT FORMAT — FOLLOW EXACTLY:
===META_JSON===
{
  "metaTitle": "Concise SEO title <= 58 chars",
  "metaDescription": "Compelling 135-160 char meta description with keyword and practical benefit.",
  "directAnswer": "Crisp 2-3 sentence AEO answer (160-280 chars) directly answering the title with concrete numbers.",
  "keyTakeaways": [
    "Actionable takeaway 1",
    "Actionable takeaway 2",
    "Actionable takeaway 3",
    "Actionable takeaway 4",
    "Actionable takeaway 5 ($9.99/mo Pro value bridge)"
  ],
  "faqs": [
    { "q": "Question 1?", "a": "Clear evidence-based answer (25-55 words)." },
    { "q": "Question 2?", "a": "Clear answer." },
    { "q": "Question 3?", "a": "Clear answer." },
    { "q": "Question 4?", "a": "Clear answer." },
    { "q": "Question 5?", "a": "Clear answer." },
    { "q": "Is FitsForge Pro worth $9.99/month for this?", "a": "Honest conversion-focused answer contrasting free tools vs automated Pro ($0.33/day, cancel anytime)." }
  ]
}
===BODY_MD===
(Write the complete 3,600 to 4,200 word Markdown article body right here. NO H1 # title, start directly with ## Heading 1!)

BODY RULES (STRICTLY QA-CHECKED):
1. Target **3,600–4,200 words** strictly inside ===BODY_MD=== (must NEVER drop below 2,900 body words!). Write rich, concrete sections: exact arithmetic in both kg & lb, real weekly schedules, sample day menus/workouts, decision matrices, troubleshooting steps, and edge-case advice. ZERO fluff or repetition.
2. Include **at least 9 H2 headings (## ...)**, **at least 4 SEPARATE Markdown data tables** (each with header row, separator row, and 4+ rows), bulleted/numbered checklists, and **2+ callouts** (> [!TIP], > [!IMPORTANT], > [!WARNING], or > [!NOTE]).
3. Put these EXACT markers alone on their own lines:
   - \`[[CALC_CTA:${topic.calculatorLink}|Short Action Label]]\` after section 1 or 2
   - \`[[PRO_CTA:${topic.conversionAngle}]]\` around 35% through the article
   - \`[[COMPARISON_BOX:${topic.conversionAngle}]]\` around 65% through the article
   - \`[[PRO_CTA:${topic.conversionAngle}]]\` near the final action checklist
4. Include at least **8 internal Markdown links** using EXACT syntax \`[Readable Label](/path)\` — e.g. \`[TDEE Calculator](/calculators/tdee)\`, \`[Macro Calculator](/calculators/macro)\`, \`[Grilled Chicken Breast](/foods/us-chicken-breast-grilled)\`, \`[FitsForge Pro](/pricing)\`. NEVER wrap paths in backticks like \`/calculators/tdee\` — always write real Markdown \`[label](/path)\` links!
5. Naturally mention **$9.99/mo (~$0.33/day)** FitsForge Pro as the frictionless upgrade while giving genuine full value to free readers.
6. NEVER repeat sentences. NEVER use clichés ("in today's fast-paced world", "unlock your full potential", "delve into", "tapestry of", "embark on a journey", "without further ado", "revolutionize your", "a testament to"). NEVER claim FitsForge has a barcode scanner or CSV export (FitsForge offers 327+ curated everyday foods, custom recipes, JSON backup export, and weekly PDF/PNG reports).
7. Output ONLY ===META_JSON=== JSON followed by ===BODY_MD=== Markdown. Do NOT wrap in triple backticks.`;
}

interface ParsedGeneration {
  metaTitle: string;
  metaDescription: string;
  directAnswer: string;
  keyTakeaways: string[];
  faqs: Array<{ q: string; a: string }>;
  body: string;
}

function extractFirstJsonObject(raw: string): string {
  const start = raw.indexOf('{');
  if (start === -1) return raw;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < raw.length; i += 1) {
    const ch = raw[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return raw.slice(start, i + 1);
      }
    }
  }
  return raw;
}

function parseDelimitedOutput(raw: string): ParsedGeneration {
  const cleaned = raw.trim();
  const metaStart = cleaned.indexOf('===META_JSON===');
  const bodyStart = cleaned.indexOf('===BODY_MD===');
  if (metaStart === -1 || bodyStart === -1 || bodyStart <= metaStart) {
    throw new Error('Missing ===META_JSON=== or ===BODY_MD=== delimiters.');
  }
  let jsonStr = cleaned.slice(metaStart + '===META_JSON==='.length, bodyStart).trim();
  jsonStr = jsonStr.replace(/^```json\s*\n?/i, '').replace(/\n?```$/, '').trim();
  jsonStr = extractFirstJsonObject(jsonStr);
  const parsed = JSON.parse(jsonStr) as {
    metaTitle?: string;
    metaDescription?: string;
    directAnswer?: string;
    keyTakeaways?: string[];
    faqs?: Array<{ q?: string; a?: string }>;
  };

  let body = cleaned.slice(bodyStart + '===BODY_MD==='.length).trim();
  body = body.replace(/^```(?:markdown|md)?\s*\n?/i, '').replace(/\n?```$/, '').trim();
  // Strip any absolute FitsForge domain prefix inside Markdown links so links stay relative
  body = body.replace(/\]\(https?:\/\/(?:www\.)?fitsforge\.com(\/[^)\s]*)\)/gi, ']($1)');
  // Collapse accidental duplicated food region prefixes like /foods/glb-glb-tofu-firm
  body = body.replace(/\/foods\/(glb|us|eur|ind|uk)-\1-/g, '/foods/$1-');
  // Convert accidental backticked verified routes like `/calculators/tdee` into proper Markdown links
  const routeLabels: Record<string, string> = {
    '/calculators/tdee': 'TDEE Calculator',
    '/calculators/bmr': 'BMR Calculator',
    '/calculators/macro': 'Macro Calculator',
    '/calculators/protein': 'Protein Calculator',
    '/calculators': 'Free Fitness Calculators',
    '/foods': '327-Food Nutrition Database',
    '/exercises': '162 Exercise Form Guides',
    '/pricing': 'FitsForge Pro ($9.99/mo)',
    '/signup': 'Create Free Account',
    '/compare': 'Fitness App Comparisons',
    '/use-cases': 'FitsForge Use Cases',
    '/blog': 'FitsForge Blog',
    '/guides': 'Core Fitness Guides',
  };
  body = body.replace(/`(\/(?:calculators|foods|exercises|guides|pricing|signup|compare|use-cases|blog)(?:\/[a-z0-9-]+)*)`/g, (_, p: string) => {
    const label =
      routeLabels[p] ??
      (p.split('/').pop() ?? 'guide')
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    return `[${label}](${p})`;
  });
  // Ensure CTA markers sit cleanly on their own blank-line-separated lines
  body = body.replace(/([^\n])\s*(\[\[(?:PRO_CTA|COMPARISON_BOX|CALC_CTA):[^\]]+\]\])/g, '$1\n\n$2');
  body = body.replace(/(\[\[(?:PRO_CTA|COMPARISON_BOX|CALC_CTA):[^\]]+\]\])\s*([^\n])/g, '$1\n\n$2');

  const metaTitle = clampString(parsed.metaTitle ?? '', 68);
  const metaDescription = clampString(parsed.metaDescription ?? '', 172);
  const directAnswer = clampString(parsed.directAnswer ?? '', 580);
  const keyTakeaways = (parsed.keyTakeaways ?? [])
    .map((s) => String(s).trim())
    .filter((s) => s.length >= 10)
    .slice(0, 7);
  const faqs = (parsed.faqs ?? [])
    .filter((f) => typeof f?.q === 'string' && typeof f?.a === 'string')
    .map((f) => ({ q: f.q!.trim(), a: f.a!.trim() }))
    .filter((f) => f.q.length >= 5 && f.a.length >= 15)
    .slice(0, 10);

  if (metaTitle.length < 10 || metaDescription.length < 70 || directAnswer.length < 80) {
    throw new Error('META_JSON strings too short or missing.');
  }
  if (keyTakeaways.length < 3 || faqs.length < 3) {
    throw new Error('META_JSON missing required keyTakeaways (>=3) or faqs (>=3).');
  }
  return { metaTitle, metaDescription, directAnswer, keyTakeaways, faqs, body };
}

async function callModelPool(
  ai: GoogleGenAI,
  pool: ModelPool,
  prompt: string,
  temperature: number,
  timeoutMs: number,
): Promise<{ text: string; model: string }> {
  let transientHits = 0;
  while (true) {
    if (pool.aliveCount() === 0) {
      throw new AllModelsExhaustedError(
        'All configured Gemini models are exhausted or unavailable.',
      );
    }
    const model = pool.pick();
    if (!model) {
      const waitMs = pool.soonestAvailableMs();
      if (waitMs === null || waitMs > 90000) {
        throw new AllModelsExhaustedError('All Gemini models are on long quota cooldown.');
      }
      const sleepMs = Math.max(2000, Math.min(waitMs + 500, 30000));
      console.log(`    [rate-limit] All models cooling down; waiting ${Math.round(sleepMs / 1000)}s...`);
      await sleep(sleepMs);
      continue;
    }

    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            temperature,
            maxOutputTokens: 16384,
          },
        }),
        timeoutMs,
        model,
      );
      const text = response.text ?? '';
      if (!text.trim()) {
        throw new Error(`Empty response from ${model}`);
      }
      return { text, model };
    } catch (err) {
      const info = classifyApiError(err);
      if (info.kind === 'fatal') {
        throw new AllModelsExhaustedError(
          `Fatal API error (${model}): ${info.message.slice(0, 180)}`,
        );
      }
      if (info.kind === 'not_found') {
        console.warn(`    [model-skip] ${model} unavailable (404); removing from pool.`);
        pool.markDead(model);
        continue;
      }
      if (info.kind === 'daily_quota') {
        console.warn(`    [quota-dead] ${model} hit quota limit; removing from pool.`);
        pool.markDead(model);
        continue;
      }
      if (info.kind === 'rate_limit') {
        const waitMs = info.retryMs ?? 35000;
        console.warn(`    [rate-limit] ${model} returned 429; cooling down ${Math.round(waitMs / 1000)}s.`);
        pool.markCooldown(model, waitMs);
        continue;
      }
      transientHits += 1;
      console.warn(`    [transient] ${model} error (${transientHits}): ${info.message.slice(0, 110)}`);
      pool.markCooldown(model, 15000);
      if (transientHits >= 8) {
        throw new Error(`Too many transient failures: ${info.message.slice(0, 140)}`);
      }
      await sleep(1500);
    }
  }
}

async function generateForTopic(
  ai: GoogleGenAI,
  pool: ModelPool,
  config: CliConfig,
  topic: BlogTopic,
  publishDate: string,
  catalogs: ReturnType<typeof loadCatalogs>,
  existingShingles: Array<{ slug: string; shingles: Set<string> }>,
): Promise<{ status: 'published' | 'draft'; result: QualityResult; outPath: string; model: string }> {
  const basePrompt = buildPrompt(topic, catalogs);
  let rawText = '';
  let usedModel = '';
  let lastResult: QualityResult | null = null;
  let lastError: string | null = null;

  for (let attempt = 0; attempt <= config.maxRetries; attempt += 1) {
    const prompt =
      attempt === 0
        ? basePrompt
        : `${basePrompt}

REVISION ${attempt} — REPAIR & EXPAND THE PREVIOUS DRAFT BELOW (DO NOT SHRINK IT!).
Fix EVERY issue listed here while preserving exact ===META_JSON=== and ===BODY_MD=== format, ensuring at least 4 distinct Markdown tables with \`| --- |\`, BOTH [[PRO_CTA:${topic.conversionAngle}]] markers, [[COMPARISON_BOX:${topic.conversionAngle}]], and total length well above ${config.minWords + 600} words:
${lastError ? `- Format error: ${lastError}` : ''}
${lastResult ? lastResult.errors.map((e) => `- ERROR: ${e}`).join('\n') : ''}
${lastResult ? lastResult.warnings.map((w) => `- WARN: ${w}`).join('\n') : ''}

PREVIOUS DRAFT TO EXPAND & FIX:
${rawText.slice(0, 26000)}`;

    const gen = await callModelPool(
      ai,
      pool,
      prompt,
      attempt === 0 ? 0.68 : 0.45,
      config.requestTimeoutMs,
    );
    rawText = gen.text;
    usedModel = gen.model;

    try {
      const parsed = parseDelimitedOutput(rawText);
      const fm: BlogFrontmatter = {
        slug: topic.slug,
        title: topic.title,
        metaTitle: parsed.metaTitle,
        metaDescription: parsed.metaDescription,
        category: topic.category,
        cluster: topic.cluster,
        targetKeyword: topic.targetKeyword,
        secondaryKeywords: topic.secondaryKeywords.slice(0, 6),
        searchIntent: topic.searchIntent,
        conversionAngle: topic.conversionAngle,
        calculatorLink: topic.calculatorLink,
        featured: false,
        publishedAt: publishDate,
        updatedAt: publishDate,
        author: 'FitsForge Editorial Team',
        directAnswer: parsed.directAnswer,
        keyTakeaways: parsed.keyTakeaways,
        faqs: parsed.faqs,
        citations: pickCitations(topic.category),
        relatedLinks: buildDeterministicRelatedLinks(topic, catalogs),
        relatedFoodIds: topic.relatedFoodIds.filter((id) => catalogs.validFoodIds.has(id)),
        relatedExerciseSlugs: topic.relatedExerciseSlugs.filter((s) =>
          catalogs.validExerciseSlugs.has(s),
        ),
      };

      const result = evaluateBlogQuality(fm, parsed.body, {
        minWords: config.minWords,
        validFoodIds: catalogs.validFoodIds,
        validExerciseSlugs: catalogs.validExerciseSlugs,
        validGuideSlugs: catalogs.validGuideSlugs,
        existingShingles,
      });
      lastResult = result;
      lastError = null;

      if (result.pass) {
        const serialized = serializeBlogMarkdownFile(fm, parsed.body);
        fs.mkdirSync(POSTS_DIR, { recursive: true });
        const outPath = path.join(POSTS_DIR, `${topic.slug}.md`);
        fs.writeFileSync(outPath, serialized, 'utf8');
        existingShingles.push({ slug: topic.slug, shingles: buildShingles(parsed.body, 5) });
        return { status: 'published', result, outPath, model: usedModel };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  fs.mkdirSync(DRAFTS_DIR, { recursive: true });
  const draftPath = path.join(DRAFTS_DIR, `${topic.slug}.md`);
  fs.writeFileSync(draftPath, rawText, 'utf8');
  return {
    status: 'draft',
    model: usedModel,
    result:
      lastResult ?? {
        pass: false,
        score: 0,
        errors: [lastError ?? 'Failed to parse delimited output'],
        warnings: [],
        metrics: {
          bodyWords: 0,
          totalWords: 0,
          h2Count: 0,
          tableCount: 0,
          listItemCount: 0,
          proCtaCount: 0,
          comparisonBoxCount: 0,
          calcCtaCount: 0,
          internalLinkCount: 0,
          faqCount: 0,
          citationCount: 0,
          authoritativeCitationCount: 0,
          duplicateSentenceCount: 0,
          clicheHits: [],
        },
      },
    outPath: draftPath,
  };
}

async function main(): Promise<void> {
  loadEnvFiles();
  const config = buildConfig(process.argv.slice(2));
  const catalogs = loadCatalogs();
  const topics = readTopics();

  let selected = topics.filter((t) => {
    if (config.slug) return t.slug === config.slug;
    if (config.resume && t.status === 'published') return false;
    if (!config.includeDrafts && t.status === 'draft') return false;
    if (config.category && t.category !== config.category) return false;
    if (config.priority && t.priority !== config.priority) return false;
    return true;
  });

  // Round-robin across categories inside each priority tier so early batches cover all hubs evenly
  selected.sort((a, b) => a.priority - b.priority || a.id - b.id);
  const prioritized: BlogTopic[] = [];
  for (const prio of [1, 2, 3] as const) {
    const buckets = new Map<BlogCategory, BlogTopic[]>();
    for (const t of selected) {
      if (t.priority !== prio) continue;
      const arr = buckets.get(t.category) ?? [];
      arr.push(t);
      buckets.set(t.category, arr);
    }
    const keys = [...buckets.keys()];
    let added = true;
    let round = 0;
    while (added) {
      added = false;
      for (const k of keys) {
        const item = buckets.get(k)?.[round];
        if (item) {
          prioritized.push(item);
          added = true;
        }
      }
      round += 1;
    }
  }
  selected = prioritized.slice(0, config.count);

  if (selected.length === 0) {
    console.log('No matching queued topics found.');
    return;
  }

  console.log(
    `Selected ${selected.length} topic(s) | models=${config.models.join(',')} | minWords=${config.minWords} | conc=${config.concurrency} | dryRun=${config.dryRun}`,
  );

  if (config.dryRun) {
    selected.forEach((t, idx) => {
      const date = config.dripPerDay
        ? extractIsoDate(Math.floor(idx / config.dripPerDay))
        : extractIsoDate(0);
      console.log(`  [${idx + 1}] (${date}) P${t.priority} ${t.category}/${t.slug} -> "${t.title}"`);
    });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const pool = new ModelPool(config.models);

  const existingShingles: Array<{ slug: string; shingles: Set<string> }> = [];
  if (fs.existsSync(POSTS_DIR)) {
    for (const file of fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'))) {
      try {
        const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
        const { frontmatter, content } = parseBlogMarkdownFile(raw);
        existingShingles.push({ slug: frontmatter.slug, shingles: buildShingles(content, 5) });
      } catch {
        // Handled by validate.ts
      }
    }
  }

  const topicMap = new Map(topics.map((t) => [t.slug, t]));
  const startedAt = Date.now();
  let publishedCount = 0;
  let draftCount = 0;
  let failedCount = 0;
  let quotaStopped = false;
  let nextIdx = 0;

  const worker = async (): Promise<void> => {
    while (nextIdx < selected.length && !quotaStopped) {
      const i = nextIdx;
      nextIdx += 1;
      const topic = selected[i]!;
      const publishDate = config.dripPerDay
        ? extractIsoDate(Math.floor(i / config.dripPerDay))
        : extractIsoDate(0);

      console.log(`[${i + 1}/${selected.length}] Starting "${topic.slug}"...`);
      try {
        const outcome = await generateForTopic(
          ai,
          pool,
          config,
          topic,
          publishDate,
          catalogs,
          existingShingles,
        );
        const record = topicMap.get(topic.slug);
        if (record) {
          record.status = outcome.status;
          writeTopics(topics);
        }

        const elapsedMin = Math.max(0.01, (Date.now() - startedAt) / 60000);
        const done = publishedCount + draftCount + failedCount + 1;
        const ratePerMin = (done / elapsedMin).toFixed(2);
        if (outcome.status === 'published') {
          publishedCount += 1;
          console.log(
            `  PASS [${outcome.model}] (${outcome.result.score}/100, ${outcome.result.metrics.totalWords}w, ${ratePerMin}/min) -> ${topic.slug}`,
          );
        } else {
          draftCount += 1;
          console.warn(
            `  DRAFT [${outcome.model}] (${outcome.result.score}/100, ${outcome.result.metrics.totalWords}w) -> ${topic.slug}`,
          );
          outcome.result.errors.slice(0, 3).forEach((e) => console.warn(`    ERR: ${e}`));
        }
      } catch (err) {
        if (err instanceof AllModelsExhaustedError) {
          quotaStopped = true;
          console.error(`\nQUOTA_STOP: ${err.message}`);
          break;
        }
        failedCount += 1;
        console.warn(`  SKIP_ERROR "${topic.slug}": ${err instanceof Error ? err.message : err}`);
      }
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(config.concurrency, selected.length) }, () => worker()),
  );

  console.log(
    `\nSummary | published=${publishedCount} | drafts=${draftCount} | skippedErrors=${failedCount} | quotaStopped=${quotaStopped}`,
  );
  if (quotaStopped) {
    process.exit(2);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
