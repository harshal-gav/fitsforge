import fs from 'fs';
import path from 'path';
import type { BlogTopic } from '../../lib/blog/schema';
import { BlogTopicSchema } from '../../lib/blog/schema';

export interface CatalogFood {
  id: string;
  name: string;
  region: string;
  category: string;
  servingLabel: string;
  servingGrams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  dietTags: string[];
  allergens: string[];
  micronutrients: {
    ironMg?: number;
    calciumMg?: number;
    potassiumMg?: number;
    vitaminCMg?: number;
    sodiumMg?: number;
  };
}

export interface CatalogExercise {
  slug: string;
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: string;
  difficulty: string;
  category: string;
  instructions: string[];
  mistakes: string[];
  alternatives: string[];
  defaultSets: number;
  defaultReps: string;
  defaultRestSeconds: number;
}

export const ROOT = process.cwd();
export const POSTS_DIR = path.join(ROOT, 'content', 'blog', 'posts');
export const DRAFTS_DIR = path.join(ROOT, 'content', 'blog', 'drafts');
export const TOPICS_FILE = path.join(ROOT, 'content', 'blog', 'topics.json');

export function loadEnvFiles(): void {
  for (const filename of ['.env.local', '.env']) {
    const filePath = path.join(ROOT, filename);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      if (!key || process.env[key] !== undefined) continue;
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      process.env[key] = val;
    }
  }
}

export function loadCatalogs(): {
  foods: CatalogFood[];
  exercises: CatalogExercise[];
  foodById: Map<string, CatalogFood>;
  exerciseBySlug: Map<string, CatalogExercise>;
  validFoodIds: Set<string>;
  validExerciseSlugs: Set<string>;
  validGuideSlugs: Set<string>;
} {
  const foods = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data', 'foods.json'), 'utf8'),
  ) as CatalogFood[];
  const exercises = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data', 'exercises.json'), 'utf8'),
  ) as CatalogExercise[];

  const guideSource = fs.readFileSync(
    path.join(ROOT, 'lib', 'content', 'guides.ts'),
    'utf8',
  );
  const validGuideSlugs = new Set<string>(
    [...guideSource.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1] ?? ''),
  );

  const foodById = new Map(foods.map((f) => [f.id, f]));
  const exerciseBySlug = new Map(exercises.map((e) => [e.slug, e]));

  return {
    foods,
    exercises,
    foodById,
    exerciseBySlug,
    validFoodIds: new Set(foodById.keys()),
    validExerciseSlugs: new Set(exerciseBySlug.keys()),
    validGuideSlugs,
  };
}

export function readTopics(): BlogTopic[] {
  const raw = JSON.parse(fs.readFileSync(TOPICS_FILE, 'utf8')) as unknown[];
  return raw.map((item) => BlogTopicSchema.parse(item));
}

export function writeTopics(topics: BlogTopic[]): void {
  const tmpFile = `${TOPICS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(topics, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpFile, TOPICS_FILE);
}

export function parseCliArgs(argv: string[]): Record<string, string | boolean> {
  const args: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i] ?? '';
    if (!token.startsWith('--')) continue;
    const eq = token.indexOf('=');
    if (eq !== -1) {
      args[token.slice(2, eq)] = token.slice(eq + 1);
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      args[key] = next;
      i += 1;
    } else {
      args[key] = true;
    }
  }
  return args;
}

export function extractIsoDate(offsetDays = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}
