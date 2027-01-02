import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock, FileText } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BLOG_CATEGORY_META,
  type BlogCategory,
} from '@/lib/blog/schema';
import { getBlogPostsByCategory, getTopicStats } from '@/lib/blog/loader';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { BlogProCtaCard } from '@/components/blog/BlogProCtaCard';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function generateStaticParams(): Array<{ category: string }> {
  return BLOG_CATEGORIES.map((category) => ({ category }));
}

function isBlogCategory(value: string): value is BlogCategory {
  return (BLOG_CATEGORIES as readonly string[]).includes(value);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  if (!isBlogCategory(category)) {
    return buildPageMetadata({
      title: 'Category Not Found',
      description: 'Requested blog category was not found.',
      path: `/blog/category/${category}`,
      noindex: true,
    });
  }
  const meta = BLOG_CATEGORY_META[category];
  return buildPageMetadata({
    title: meta.metaTitle,
    description: meta.metaDescription,
    path: `/blog/category/${meta.slug}`,
    keywords: [meta.name, meta.shortName, 'FitsForge blog'],
  });
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!isBlogCategory(category)) {
    notFound();
  }

  const meta = BLOG_CATEGORY_META[category];
  const posts = getBlogPostsByCategory(category);
  const topicStats = getTopicStats().byCategory[category];

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildCollectionItemListJsonLd({
            name: meta.name,
            description: meta.description,
            path: `/blog/category/${meta.slug}`,
            items: posts.map((p) => ({
              name: p.title,
              path: `/blog/${p.slug}`,
              description: p.directAnswer,
            })),
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: meta.shortName, path: `/blog/category/${meta.slug}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <div className="space-y-3">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Blog Articles
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{meta.shortName}</Badge>
            <span className="text-xs text-ink-muted">
              {posts.length} published · {topicStats.queued} upcoming in roadmap
            </span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {meta.name}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            {meta.description}
          </p>
          <Link
            href={meta.calculatorHref}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-700 underline hover:text-accent-600 dark:text-accent-400"
          >
            {meta.calculatorLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {posts.length === 0 ? (
          <Card padding="lg" className="space-y-3">
            <h2 className="text-lg font-bold text-ink">
              Deep-Dive Articles Launching Soon in {meta.shortName}
            </h2>
            <p className="text-sm text-ink-muted">
              We have {topicStats.queued} vetted, citation-backed topics queued in this hub (each
              2,500+ words). In the meantime, explore our live reference tools and guides below.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
              <Link
                href={meta.calculatorHref}
                className="rounded-xl bg-accent-600 px-4 py-2 text-white dark:bg-accent-500 dark:text-slate-950"
              >
                {meta.calculatorLabel}
              </Link>
              <Link
                href="/guides"
                className="rounded-xl border border-border bg-surface-card px-4 py-2 text-ink hover:bg-surface-muted"
              >
                Browse Core Guides
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {posts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="group">
                <Card className="flex h-full flex-col justify-between transition group-hover:border-accent-500/50">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                      <span className="font-semibold text-accent-700 dark:text-accent-300">
                        {post.cluster}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <span className="inline-flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          {post.wordCount.toLocaleString()} words
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {post.readMinutes} min
                        </span>
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-lg font-extrabold text-ink group-hover:text-accent-600 dark:group-hover:text-accent-400">
                      {post.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{post.directAnswer}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="text-ink-muted">Updated {post.updatedAt}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-accent-600 dark:text-accent-400">
                      Read article
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        <BlogProCtaCard angle={meta.defaultAngle} />
      </main>

      <MarketingFooter />
    </div>
  );
}
