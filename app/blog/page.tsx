import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BookOpen, Calculator, Dumbbell, Utensils } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import {
  getAllBlogSummaries,
  getBlogCategorySummaries,
  getTopicStats,
} from '@/lib/blog/loader';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { BlogIndexClient } from '@/components/blog/BlogIndexClient';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Health, Fitness, Nutrition & Meal Plan Blog',
  description:
    'Evidence-based long-form articles on fat loss, calorie deficits, high-protein foods, 7-day meal plans, workout splits, and body recomposition.',
  path: '/blog',
  keywords: [
    'fitness blog',
    'calorie deficit guide',
    'high protein meal plans',
    'workout split guide',
    'body recomposition',
    'nutrition blog',
  ],
});

export default function BlogIndexPage() {
  const posts = getAllBlogSummaries();
  const categories = getBlogCategorySummaries();
  const topicStats = getTopicStats();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildCollectionItemListJsonLd({
            name: `${BRAND_CONFIG.name} Health, Fitness & Nutrition Blog`,
            description:
              'Deep, citation-backed playbooks on fat loss, muscle gain, high-protein nutrition, meal plans, and workout splits.',
            path: '/blog',
            items: posts.map((p) => ({
              name: p.title,
              path: `/blog/${p.slug}`,
              description: p.directAnswer,
            })),
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 py-10 sm:px-6 sm:py-14">
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-accent-700 dark:text-accent-300">
            <span className="rounded-pill bg-accent-500/15 px-3 py-1">
              {posts.length} Flagship Deep Dives Live
            </span>
            <span className="rounded-pill bg-surface-muted px-3 py-1 text-ink-muted">
              {topicStats.total.toLocaleString()}+ Topic Roadmap · 2,500+ Words Each
            </span>
          </div>

          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Health, Fitness &amp; Nutrition Blog Built for Real Results
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Every article combines verified cooked food macros from our{' '}
            <Link href="/foods" className="font-semibold text-ink underline">
              327-food database
            </Link>
            , movement programming from our{' '}
            <Link href="/exercises" className="font-semibold text-ink underline">
              162 exercise guides
            </Link>
            , peer-reviewed citations, and practical weekly plans you can run today—or automate
            inside FitsForge Pro ({BRAND_CONFIG.pricing.pro.label}/mo).
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1 text-xs font-semibold">
            <Link
              href="/calculators"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-card px-3.5 py-2 text-ink transition hover:border-accent-500/40"
            >
              <Calculator className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
              Free Calculators
            </Link>
            <Link
              href="/foods"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-card px-3.5 py-2 text-ink transition hover:border-accent-500/40"
            >
              <Utensils className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
              327 Food Profiles
            </Link>
            <Link
              href="/exercises"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-card px-3.5 py-2 text-ink transition hover:border-accent-500/40"
            >
              <Dumbbell className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
              162 Exercises
            </Link>
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-card px-3.5 py-2 text-ink transition hover:border-accent-500/40"
            >
              <BookOpen className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
              Core Reference Guides
            </Link>
          </div>
        </section>

        <ProPromoBanner
          headline="Turn what you read into an automated daily plan"
          description="Stop copying meal lists and workout tables into spreadsheets. FitsForge Pro ($9.99/mo, ~$0.33/day) builds custom workouts, 7-day allergy-safe meal plans, daily food & water logs, weight trend charts, and weekly PDF reports in one ad-free app."
        />

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-ink sm:text-2xl">Explore Articles</h2>
              <p className="text-xs text-ink-muted sm:text-sm">
                Filter by goal or search any food, workout split, macro, or diet topic.
              </p>
            </div>
          </div>
          <BlogIndexClient posts={posts} />
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-ink sm:text-2xl">Browse by Topic Hub</h2>
            <p className="text-xs text-ink-muted sm:text-sm">
              Structured clusters organized so you can go deep on one goal at a time.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link key={cat.slug} href={`/blog/category/${cat.slug}`} className="group">
                <Card
                  padding="sm"
                  className="flex h-full flex-col justify-between transition group-hover:border-accent-500/50"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-ink group-hover:text-accent-600 dark:group-hover:text-accent-400">
                        {cat.shortName}
                      </span>
                      <span className="rounded-pill bg-surface-muted px-2 py-0.5 text-[10px] font-bold text-ink-muted">
                        {cat.publishedCount} live
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-[11px] font-semibold">
                    <span className="text-ink-muted">{cat.queuedCount} planned</span>
                    <span className="inline-flex items-center gap-0.5 text-accent-600 dark:text-accent-400">
                      View hub
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <ProPromoBanner compact />
      </main>

      <MarketingFooter />
    </div>
  );
}
