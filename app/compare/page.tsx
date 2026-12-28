import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { COMPARISON_PAGES } from '@/lib/content/comparisons';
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
  title: 'Compare FitsForge vs Other Fitness Apps',
  description:
    '2026 comparisons of FitsForge ($0 free / $9.99/mo Pro) vs MyFitnessPal, Cronometer, and MacroFactor across price, ads, workouts, and meal plans.',
  path: '/compare',
  keywords: [
    'FitsForge comparison',
    'MyFitnessPal vs FitsForge',
    'Cronometer vs FitsForge',
    'MacroFactor vs FitsForge',
  ],
});

export default function CompareHubPage() {
  const allItems = [
    ...COMPARISON_PAGES.map((c) => ({
      title: c.h1,
      href: `/compare/${c.slug}`,
      summary: c.directAnswer,
      tag: c.competitorName,
    })),
    {
      title: 'Best Ad-Free MyFitnessPal Alternative (2026)',
      href: '/guides/best-ad-free-myfitnesspal-alternative',
      summary:
        'Compare FitsForge vs MyFitnessPal ($19.99/mo Premium, ads on free) on everyday international foods, custom workouts, and 7-day meal plans.',
      tag: 'MyFitnessPal',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildCollectionItemListJsonLd({
            name: 'FitsForge App Comparisons',
            description:
              'Objective 2026 feature and pricing comparisons across popular calorie, macro, and workout tracking platforms.',
            path: '/compare',
            items: allItems.map((i) => ({
              name: i.title,
              path: i.href,
              description: i.summary,
            })),
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Compare', path: '/compare' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <div>
          <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">
            Compare FitsForge vs Popular Fitness &amp; Macro Apps
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Detailed, transparent 2026 comparisons based on published US list pricing, free tiers,
            ad policies, custom workout support, and automated meal planning.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {allItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Card className="flex h-full flex-col justify-between transition hover:border-accent-500/50">
                <div>
                  <Badge variant="accent">vs {item.tag}</Badge>
                  <h2 className="mt-3 text-lg font-bold text-ink">{item.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {item.summary}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent-600 dark:text-accent-400">
                  Read Comparison
                  <ArrowRight className="h-4 w-4" />
                </span>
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
