import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { parseBlogMarkdownFile, serializeBlogMarkdownFile } from '@/lib/blog/frontmatter';
import {
  extractTocFromMarkdown,
  isSafeHref,
  parseInline,
  parseMarkdownBlocks,
} from '@/lib/blog/markdown';
import { buildShingles, countWords, evaluateBlogQuality } from '@/lib/blog/quality';
import {
  getAllBlogSummaries,
  getAllTopics,
  getBlogPostBySlug,
  getRelatedBlogPosts,
} from '@/lib/blog/loader';

const ROOT = process.cwd();
const foods = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'foods.json'), 'utf8'),
) as Array<{ id: string }>;
const exercises = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'exercises.json'), 'utf8'),
) as Array<{ slug: string }>;
const guideSrc = fs.readFileSync(path.join(ROOT, 'lib', 'content', 'guides.ts'), 'utf8');

const validFoodIds = new Set(foods.map((f) => f.id));
const validExerciseSlugs = new Set(exercises.map((e) => e.slug));
const validGuideSlugs = new Set(
  [...guideSrc.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1] ?? ''),
);

describe('blog markdown & safety helpers', () => {
  it('blocks unsafe javascript/data links and permits safe URLs', () => {
    expect(isSafeHref('/pricing')).toBe(true);
    expect(isSafeHref('/foods/eur-skyr-plain')).toBe(true);
    expect(isSafeHref('https://pubmed.ncbi.nlm.nih.gov/28642676/')).toBe(true);
    expect(isSafeHref('#section-one')).toBe(true);
    expect(isSafeHref('javascript:alert(1)')).toBe(false);
    expect(isSafeHref('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHref('//evil.example.com/phish')).toBe(false);

    const tokens = parseInline('Read [safe](/pricing) and [bad](javascript:alert(1)).');
    const linkTokens = tokens.filter((t) => t.type === 'link');
    expect(linkTokens).toHaveLength(1);
    expect(linkTokens[0]?.type === 'link' && linkTokens[0].href).toBe('/pricing');
  });

  it('parses headings, tables, callouts, and Pro conversion markers accurately', () => {
    const sample = [
      '## First Section',
      '',
      '[[CALC_CTA:/calculators/tdee|Open TDEE]]',
      '',
      '| Food | kcal |',
      '| --- | --- |',
      '| Skyr | 108 |',
      '',
      '> [!TIP] Keep it simple',
      '> Log cooked portions consistently.',
      '',
      '[[PRO_CTA:deficit-plan]]',
      '',
      '[[COMPARISON_BOX:deficit-plan]]',
    ].join('\n');

    const blocks = parseMarkdownBlocks(sample);
    expect(blocks.map((b) => b.type)).toEqual([
      'heading',
      'calcCta',
      'table',
      'callout',
      'proCta',
      'comparisonBox',
    ]);
    expect(extractTocFromMarkdown(sample)).toEqual([
      { id: 'first-section', text: 'First Section', level: 2 },
    ]);
  });

  it('round-trips frontmatter serialization and parsing cleanly', () => {
    const post = getBlogPostBySlug('calorie-deficit-fat-loss-complete-guide');
    expect(post).not.toBeNull();
    const serialized = serializeBlogMarkdownFile(post!.frontmatter, post!.content);
    const reparsed = parseBlogMarkdownFile(serialized);
    expect(reparsed.frontmatter.slug).toBe(post!.frontmatter.slug);
    expect(reparsed.frontmatter.faqs).toEqual(post!.frontmatter.faqs);
    expect(reparsed.frontmatter.citations).toEqual(post!.frontmatter.citations);
    expect(countWords(reparsed.content)).toBe(countWords(post!.content));
  });
});

describe('blog topic map (1,000+ deduplicated SEO topics)', () => {
  it('contains more than 1,000 unique topics with valid catalog references', () => {
    const topics = getAllTopics();
    expect(topics.length).toBeGreaterThan(1000);

    const slugs = new Set<string>();
    const titles = new Set<string>();
    const keywords = new Set<string>();
    for (const t of topics) {
      expect(slugs.has(t.slug)).toBe(false);
      expect(titles.has(t.title.toLowerCase())).toBe(false);
      expect(keywords.has(t.targetKeyword.toLowerCase())).toBe(false);
      slugs.add(t.slug);
      titles.add(t.title.toLowerCase());
      keywords.add(t.targetKeyword.toLowerCase());

      for (const foodId of t.relatedFoodIds) {
        expect(validFoodIds.has(foodId)).toBe(true);
      }
      for (const exSlug of t.relatedExerciseSlugs) {
        expect(validExerciseSlugs.has(exSlug)).toBe(true);
      }
      for (const gSlug of t.relatedGuideSlugs) {
        expect(validGuideSlugs.has(gSlug)).toBe(true);
      }
    }
  });
});

describe('published blog posts QA', () => {
  it(
    'ships flagship posts that pass strict QA including low pairwise overlap, and validates all published posts',
    () => {
      const summaries = getAllBlogSummaries();
      expect(summaries.length).toBeGreaterThanOrEqual(5);

      const featuredShingles: Array<{ slug: string; shingles: ReturnType<typeof buildShingles> }> = [];
      for (const s of summaries) {
        const full = getBlogPostBySlug(s.slug);
        expect(full).not.toBeNull();
        if (full!.featured) {
          featuredShingles.push({ slug: full!.slug, shingles: buildShingles(full!.content, 5) });
        }
      }
      expect(featuredShingles.length).toBeGreaterThanOrEqual(5);

      for (const s of summaries) {
        const full = getBlogPostBySlug(s.slug)!;
        const qa = evaluateBlogQuality(full.frontmatter, full.content, {
          minWords: 2500,
          validFoodIds,
          validExerciseSlugs,
          validGuideSlugs,
          existingShingles: full.featured
            ? featuredShingles.filter((o) => o.slug !== full.slug)
            : undefined,
        });

        expect(qa.errors, `${full.slug}: ${qa.errors.join(' | ')}`).toEqual([]);
        expect(qa.pass).toBe(true);
        expect(qa.score).toBeGreaterThanOrEqual(80);
        expect(qa.metrics.totalWords).toBeGreaterThanOrEqual(2500);
        expect(qa.metrics.proCtaCount).toBeGreaterThanOrEqual(2);
        expect(qa.metrics.tableCount).toBeGreaterThanOrEqual(2);
        expect(qa.metrics.authoritativeCitationCount).toBeGreaterThanOrEqual(2);
        expect(getRelatedBlogPosts(full, 3).length).toBeGreaterThan(0);
      }
    },
    30000,
  );
});
