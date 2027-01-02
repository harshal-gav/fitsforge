import fs from 'fs';
import path from 'path';
import { parseBlogMarkdownFile } from './frontmatter';
import { extractTocFromMarkdown } from './markdown';
import { computeFrontmatterWordCount, countWords } from './quality';
import {
  BLOG_CATEGORIES,
  BLOG_CATEGORY_META,
  BlogTopicSchema,
  type BlogCategory,
  type BlogCategoryMeta,
  type BlogPost,
  type BlogPostSummary,
  type BlogTopic,
} from './schema';

const BLOG_ROOT = path.join(process.cwd(), 'content', 'blog');
export const BLOG_POSTS_DIR = path.join(BLOG_ROOT, 'posts');
export const BLOG_TOPICS_FILE = path.join(BLOG_ROOT, 'topics.json');

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let cachedSummaries: BlogPostSummary[] | null = null;
let cachedTopics: BlogTopic[] | null = null;

function isProductionBuildCacheEnabled(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function clearBlogCache(): void {
  cachedSummaries = null;
  cachedTopics = null;
}

export function listBlogSlugs(): string[] {
  if (!fs.existsSync(BLOG_POSTS_DIR)) {
    return [];
  }
  return fs
    .readdirSync(BLOG_POSTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.slice(0, -3))
    .filter((slug) => SLUG_PATTERN.test(slug))
    .sort();
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  if (!SLUG_PATTERN.test(slug)) {
    return null;
  }
  const filePath = path.join(BLOG_POSTS_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  const { frontmatter, content } = parseBlogMarkdownFile(raw);
  const wordCount = countWords(content) + computeFrontmatterWordCount(frontmatter);
  const readMinutes = Math.max(4, Math.round(wordCount / 225));
  const toc = extractTocFromMarkdown(content);

  return {
    slug: frontmatter.slug,
    title: frontmatter.title,
    metaTitle: frontmatter.metaTitle,
    metaDescription: frontmatter.metaDescription,
    category: frontmatter.category,
    cluster: frontmatter.cluster,
    targetKeyword: frontmatter.targetKeyword,
    conversionAngle: frontmatter.conversionAngle,
    searchIntent: frontmatter.searchIntent,
    calculatorLink: frontmatter.calculatorLink,
    featured: frontmatter.featured,
    publishedAt: frontmatter.publishedAt,
    updatedAt: frontmatter.updatedAt,
    directAnswer: frontmatter.directAnswer,
    wordCount,
    readMinutes,
    frontmatter,
    content,
    toc,
  };
}

export function getAllBlogSummaries(): BlogPostSummary[] {
  if (isProductionBuildCacheEnabled() && cachedSummaries) {
    return cachedSummaries;
  }

  const summaries: BlogPostSummary[] = [];
  for (const slug of listBlogSlugs()) {
    const post = getBlogPostBySlug(slug);
    if (!post) continue;
    summaries.push({
      slug: post.slug,
      title: post.title,
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
      category: post.category,
      cluster: post.cluster,
      targetKeyword: post.targetKeyword,
      conversionAngle: post.conversionAngle,
      searchIntent: post.searchIntent,
      calculatorLink: post.calculatorLink,
      featured: post.featured,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
      directAnswer: post.directAnswer,
      wordCount: post.wordCount,
      readMinutes: post.readMinutes,
    });
  }

  summaries.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.publishedAt !== b.publishedAt) return b.publishedAt.localeCompare(a.publishedAt);
    return a.title.localeCompare(b.title);
  });

  if (isProductionBuildCacheEnabled()) {
    cachedSummaries = summaries;
  }
  return summaries;
}

export function getBlogPostsByCategory(category: BlogCategory): BlogPostSummary[] {
  return getAllBlogSummaries().filter((p) => p.category === category);
}

export function getBlogCategorySummaries(): Array<
  BlogCategoryMeta & { publishedCount: number; queuedCount: number }
> {
  const publishedCounts = new Map<BlogCategory, number>();
  for (const p of getAllBlogSummaries()) {
    publishedCounts.set(p.category, (publishedCounts.get(p.category) ?? 0) + 1);
  }

  const queuedCounts = new Map<BlogCategory, number>();
  for (const topic of getAllTopics()) {
    if (topic.status === 'queued') {
      queuedCounts.set(topic.category, (queuedCounts.get(topic.category) ?? 0) + 1);
    }
  }

  return BLOG_CATEGORIES.map((slug) => ({
    ...BLOG_CATEGORY_META[slug],
    publishedCount: publishedCounts.get(slug) ?? 0,
    queuedCount: queuedCounts.get(slug) ?? 0,
  }));
}

export function getRelatedBlogPosts(
  post: BlogPostSummary,
  limit = 4,
): BlogPostSummary[] {
  const all = getAllBlogSummaries().filter((p) => p.slug !== post.slug);
  const scored = all.map((candidate) => {
    let score = 0;
    if (candidate.category === post.category) score += 4;
    if (candidate.cluster === post.cluster) score += 5;
    if (candidate.conversionAngle === post.conversionAngle) score += 2;
    if (candidate.featured) score += 1;
    return { candidate, score };
  });
  scored.sort((a, b) => b.score - a.score || b.candidate.updatedAt.localeCompare(a.candidate.updatedAt));
  return scored.slice(0, limit).map((s) => s.candidate);
}

export function getAllTopics(): BlogTopic[] {
  if (isProductionBuildCacheEnabled() && cachedTopics) {
    return cachedTopics;
  }
  if (!fs.existsSync(BLOG_TOPICS_FILE)) {
    return [];
  }
  const raw = JSON.parse(fs.readFileSync(BLOG_TOPICS_FILE, 'utf8')) as unknown[];
  const topics = raw.map((item) => BlogTopicSchema.parse(item));
  if (isProductionBuildCacheEnabled()) {
    cachedTopics = topics;
  }
  return topics;
}

export function getTopicStats(): {
  total: number;
  published: number;
  queued: number;
  draft: number;
  byCategory: Record<BlogCategory, { total: number; published: number; queued: number; draft: number }>;
} {
  const topics = getAllTopics();
  const byCategory = Object.fromEntries(
    BLOG_CATEGORIES.map((c) => [c, { total: 0, published: 0, queued: 0, draft: 0 }]),
  ) as Record<BlogCategory, { total: number; published: number; queued: number; draft: number }>;

  let published = 0;
  let queued = 0;
  let draft = 0;
  for (const t of topics) {
    byCategory[t.category].total += 1;
    byCategory[t.category][t.status] += 1;
    if (t.status === 'published') published += 1;
    else if (t.status === 'queued') queued += 1;
    else draft += 1;
  }

  return { total: topics.length, published, queued, draft, byCategory };
}
