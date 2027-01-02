import type { BlogFrontmatter } from './schema';

export const BANNED_AI_CLICHES = [
  'in today\'s fast-paced world',
  'in today\'s busy world',
  'unlock your full potential',
  'delve into',
  'tapestry of',
  'a testament to',
  'embark on a journey',
  'game-changer alert',
  'without further ado',
  'it is important to remember that everyone is different',
  'buckle up',
  'revolutionize your',
] as const;

export const AUTHORITATIVE_DOMAINS = [
  'pubmed.ncbi.nlm.nih.gov',
  'pmc.ncbi.nlm.nih.gov',
  'ncbi.nlm.nih.gov',
  'who.int',
  'usda.gov',
  'fdc.nal.usda.gov',
  'nhs.uk',
  'gov.uk',
  'cdc.gov',
  'nih.gov',
  'ods.od.nih.gov',
  'health.harvard.edu',
  'hsph.harvard.edu',
  'mayoclinic.org',
  'nin.res.in',
  'efsa.europa.eu',
  'journals.lww.com',
  'springer.com',
  'nature.com',
  'bmj.com',
  'academic.oup.com',
  'sciencedirect.com',
  'jissn',
  'acsm.org',
] as const;

export interface QualityMetrics {
  bodyWords: number;
  totalWords: number;
  h2Count: number;
  tableCount: number;
  listItemCount: number;
  proCtaCount: number;
  comparisonBoxCount: number;
  calcCtaCount: number;
  internalLinkCount: number;
  faqCount: number;
  citationCount: number;
  authoritativeCitationCount: number;
  duplicateSentenceCount: number;
  clicheHits: string[];
  maxSimilarity?: number;
  mostSimilarSlug?: string;
}

export interface QualityResult {
  pass: boolean;
  score: number;
  errors: string[];
  warnings: string[];
  metrics: QualityMetrics;
}

export interface QualityContext {
  minWords?: number;
  validFoodIds?: Set<string>;
  validExerciseSlugs?: Set<string>;
  validGuideSlugs?: Set<string>;
  existingShingles?: Array<{ slug: string; shingles: Set<string> }>;
}

export function stripMarkupForWordCount(markdown: string): string {
  return markdown
    .replace(/\[\[(PRO_CTA|COMPARISON_BOX|CALC_CTA):[^\]]+\]\]/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_`~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(text: string): number {
  const cleaned = stripMarkupForWordCount(text);
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function computeFrontmatterWordCount(fm: BlogFrontmatter): number {
  const parts = [
    fm.title,
    fm.directAnswer,
    ...fm.keyTakeaways,
    ...fm.faqs.flatMap((f) => [f.q, f.a]),
  ];
  return parts.join(' ').split(/\s+/).filter(Boolean).length;
}

export function buildShingles(text: string, n = 5): Set<string> {
  const words = stripMarkupForWordCount(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  const shingles = new Set<string>();
  if (words.length < n) return shingles;
  for (let i = 0; i <= words.length - n; i += 1) {
    shingles.add(words.slice(i, i + n).join(' '));
  }
  return shingles;
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  const [smaller, larger] = a.size <= b.size ? [a, b] : [b, a];
  for (const item of smaller) {
    if (larger.has(item)) intersection += 1;
  }
  return intersection / (a.size + b.size - intersection);
}

function findDuplicateSentences(markdown: string): number {
  const sentences = stripMarkupForWordCount(markdown)
    .toLowerCase()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 10);
  const seen = new Set<string>();
  let duplicates = 0;
  for (const s of sentences) {
    if (seen.has(s)) {
      duplicates += 1;
    } else {
      seen.add(s);
    }
  }
  return duplicates;
}

export function evaluateBlogQuality(
  fm: BlogFrontmatter,
  markdown: string,
  context: QualityContext = {},
): QualityResult {
  const minWords = context.minWords ?? 2500;
  const errors: string[] = [];
  const warnings: string[] = [];
  let score = 100;

  const bodyWords = countWords(markdown);
  const totalWords = bodyWords + computeFrontmatterWordCount(fm);
  const h2Count = (markdown.match(/^##\s+.+$/gm) ?? []).length;
  const tableCount = (markdown.match(/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/gm) ?? [])
    .length;
  const listItemCount = (markdown.match(/^\s*(?:[-*+]|\d+\.)\s+.+$/gm) ?? []).length;
  const proCtaCount = (markdown.match(/\[\[PRO_CTA:[a-z-]+\]\]/g) ?? []).length;
  const comparisonBoxCount = (markdown.match(/\[\[COMPARISON_BOX:[a-z-]+\]\]/g) ?? []).length;
  const calcCtaCount = (markdown.match(/\[\[CALC_CTA:[^|\]]+\|[^\]]+\]\]/g) ?? []).length;

  const internalLinkMatches = [...markdown.matchAll(/\[[^\]]+\]\((\/[^)\s]+)\)/g)].map(
    (m) => m[1] ?? '',
  );
  const internalLinkCount = internalLinkMatches.length;

  const authoritativeCitationCount = fm.citations.filter((c) => {
    try {
      const host = new URL(c.url).hostname.toLowerCase();
      return AUTHORITATIVE_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
    } catch {
      return false;
    }
  }).length;

  const lowerBody = markdown.toLowerCase();
  const clicheHits = BANNED_AI_CLICHES.filter((phrase) => lowerBody.includes(phrase));
  const duplicateSentenceCount = findDuplicateSentences(markdown);

  // Word count gate
  if (totalWords < minWords) {
    errors.push(`Total word count (${totalWords}) is below required minimum (${minWords}).`);
    score -= 25;
  } else if (bodyWords < Math.floor(minWords * 0.85)) {
    warnings.push(`Article body alone is ${bodyWords} words; aim for 2,300+ words in the main body.`);
    score -= 5;
  }

  // Structural depth
  if (h2Count < 6) {
    errors.push(`Too few H2 sections (${h2Count}). Expected at least 6 substantive sections.`);
    score -= 12;
  }
  if (tableCount < 2) {
    errors.push(`Too few Markdown comparison/data tables (${tableCount}). Expected at least 2.`);
    score -= 10;
  }
  if (listItemCount < 10) {
    warnings.push(`Only ${listItemCount} list/checklist items found; add actionable scannable bullets.`);
    score -= 4;
  }

  // Conversion engineering
  if (proCtaCount < 2) {
    errors.push(`Found ${proCtaCount} [[PRO_CTA:...]] conversion markers; expected at least 2.`);
    score -= 12;
  }
  if (comparisonBoxCount < 1) {
    warnings.push('Missing [[COMPARISON_BOX:...]] (DIY vs FitsForge Pro $0.33/day contrast).');
    score -= 4;
  }
  if (calcCtaCount < 1) {
    warnings.push('Missing [[CALC_CTA:...]] free calculator handoff marker.');
    score -= 3;
  }
  if (!markdown.includes('9.99') && !fm.directAnswer.includes('9.99')) {
    warnings.push('Consider mentioning the $9.99/mo Pro price anchor naturally in a conversion bridge.');
    score -= 2;
  }

  // Internal linking integrity
  if (internalLinkCount < 5) {
    errors.push(`Only ${internalLinkCount} internal links in article body; expected at least 5.`);
    score -= 8;
  }

  if (context.validFoodIds) {
    for (const foodId of fm.relatedFoodIds) {
      if (!context.validFoodIds.has(foodId)) {
        errors.push(`Invalid relatedFoodIds entry: "${foodId}" not found in data/foods.json.`);
        score -= 6;
      }
    }
    for (const href of internalLinkMatches) {
      const m = /^\/foods\/([a-z0-9-]+)(?:#.*)?$/.exec(href);
      if (m && m[1] !== 'category' && !context.validFoodIds.has(m[1] ?? '')) {
        errors.push(`Broken internal food link in body: ${href}`);
        score -= 5;
      }
    }
  }

  if (context.validExerciseSlugs) {
    for (const exSlug of fm.relatedExerciseSlugs) {
      if (!context.validExerciseSlugs.has(exSlug)) {
        errors.push(
          `Invalid relatedExerciseSlugs entry: "${exSlug}" not found in data/exercises.json.`,
        );
        score -= 6;
      }
    }
    for (const href of internalLinkMatches) {
      const m = /^\/exercises\/([a-z0-9-]+)(?:#.*)?$/.exec(href);
      if (m && m[1] !== 'muscle' && !context.validExerciseSlugs.has(m[1] ?? '')) {
        errors.push(`Broken internal exercise link in body: ${href}`);
        score -= 5;
      }
    }
  }

  if (context.validGuideSlugs) {
    for (const href of internalLinkMatches) {
      const m = /^\/guides\/([a-z0-9-]+)(?:#.*)?$/.exec(href);
      if (m && !context.validGuideSlugs.has(m[1] ?? '')) {
        errors.push(`Broken internal guide link in body: ${href}`);
        score -= 5;
      }
    }
  }

  // Citations & YMYL trust
  if (fm.faqs.length < 5) {
    warnings.push(`Only ${fm.faqs.length} FAQs; target 5+ for richer FAQPage schema & objections handling.`);
    score -= 3;
  }
  if (fm.citations.length < 3) {
    errors.push(`Only ${fm.citations.length} citations; YMYL health posts require at least 3.`);
    score -= 10;
  }
  if (authoritativeCitationCount < 2) {
    errors.push(
      `Only ${authoritativeCitationCount} authoritative citations (PubMed/WHO/USDA/NHS/etc.); require at least 2.`,
    );
    score -= 10;
  }

  // Anti-slop & uniqueness
  if (clicheHits.length > 0) {
    warnings.push(`Detected generic AI clichés: ${clicheHits.join(', ')}.`);
    score -= clicheHits.length * 3;
  }
  if (duplicateSentenceCount > 0) {
    errors.push(`Detected ${duplicateSentenceCount} repeated long sentences inside the article.`);
    score -= duplicateSentenceCount * 6;
  }

  let maxSimilarity: number | undefined;
  let mostSimilarSlug: string | undefined;
  if (context.existingShingles && context.existingShingles.length > 0) {
    const ownShingles = buildShingles(markdown, 5);
    let highest = 0;
    let matchSlug: string | undefined;
    for (const other of context.existingShingles) {
      if (other.slug === fm.slug) continue;
      const sim = jaccardSimilarity(ownShingles, other.shingles);
      if (sim > highest) {
        highest = sim;
        matchSlug = other.slug;
      }
    }
    maxSimilarity = Number(highest.toFixed(4));
    mostSimilarSlug = matchSlug;
    if (highest > 0.22) {
      errors.push(
        `Excessive content overlap (${(highest * 100).toFixed(1)}% 5-gram Jaccard similarity) with "${matchSlug}".`,
      );
      score -= 25;
    } else if (highest > 0.14) {
      warnings.push(
        `Moderate content overlap (${(highest * 100).toFixed(1)}%) with "${matchSlug}"; diversify examples.`,
      );
      score -= 6;
    }
  }

  const finalScore = Math.max(0, Math.min(100, score));
  return {
    pass: errors.length === 0 && finalScore >= 80,
    score: finalScore,
    errors,
    warnings,
    metrics: {
      bodyWords,
      totalWords,
      h2Count,
      tableCount,
      listItemCount,
      proCtaCount,
      comparisonBoxCount,
      calcCtaCount,
      internalLinkCount,
      faqCount: fm.faqs.length,
      citationCount: fm.citations.length,
      authoritativeCitationCount,
      duplicateSentenceCount,
      clicheHits,
      maxSimilarity,
      mostSimilarSlug,
    },
  };
}
