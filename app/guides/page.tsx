import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Clock } from 'lucide-react';
import { GUIDE_ARTICLES } from '@/lib/content/guides';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Nutrition, Meal Plan & Workout Split Guides',
  description:
    'Evidence-based guides on everyday food calorie tracking, high-protein veg/vegan/halal/keto meal plans, workout splits, and private fitness tracking.',
  path: '/guides',
  keywords: [
    'global food calorie guide',
    'high protein vegetarian meal plan',
    'halal muscle gain meal plan',
    'Upper Lower vs Push Pull Legs',
    'beginner workout split guide',
  ],
});

export default function GuidesIndexPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildCollectionItemListJsonLd({
            name: 'FitsForge Nutrition & Training Guides',
            description:
              'Evidence-informed playbooks covering global nutrition, meal plans, and workout splits.',
            path: '/guides',
            items: GUIDE_ARTICLES.map((g) => ({
              name: g.title,
              path: `/guides/${g.slug}`,
              description: g.directAnswer,
            })),
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Guides', path: '/guides' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <div>
          <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">
            Nutrition, Meal Plan &amp; Workout Guides
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Practical, citation-backed playbooks covering everyday and international foods, protein
            meal plans, and proven resistance-training splits. Pair any guide with our{' '}
            <Link href="/calculators" className="font-semibold underline hover:text-ink">
              free calculators
            </Link>
            ,{' '}
            <Link href="/foods" className="font-semibold underline hover:text-ink">
              327 food profiles
            </Link>
            , and{' '}
            <Link href="/editorial-policy" className="underline hover:text-ink">
              editorial methodology
            </Link>
            . Looking for 2,500+ word deep dives on fat loss, protein rankings, and weekly meal
            plans? Visit the{' '}
            <Link href="/blog" className="font-semibold underline hover:text-ink">
              FitsForge Blog
            </Link>
            .
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {GUIDE_ARTICLES.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`}>
              <Card className="flex h-full flex-col justify-between transition hover:border-accent-500/50">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent">{guide.category}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <Clock className="h-3.5 w-3.5" />
                      {guide.readMinutes} min read
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-ink">{guide.title}</h2>
                  <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{guide.directAnswer}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                  <span className="text-ink-muted">Updated {guide.lastUpdated}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-accent-600 dark:text-accent-400">
                    Read guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        <ProPromoBanner />
      </main>

      <MarketingFooter />
    </div>
  );
}
