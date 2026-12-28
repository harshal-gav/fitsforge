import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { USE_CASE_PAGES } from '@/lib/content/useCases';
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
  title: 'Fitness & Meal Planning Use Cases | FitsForge',
  description:
    'Explore how FitsForge builds home workouts without gym equipment and allergy-safe 7-day meal plans across 7 diets and 9 common allergens.',
  path: '/use-cases',
  keywords: [
    'home workout and meal plan app',
    'allergy safe meal planner',
    'ad-free workout and calorie app',
  ],
});

export default function UseCasesHubPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildCollectionItemListJsonLd({
            name: 'FitsForge Training & Nutrition Use Cases',
            description:
              'Dedicated workflows for home training, minimal equipment splits, and allergy-safe 7-day meal plans.',
            path: '/use-cases',
            items: USE_CASE_PAGES.map((u) => ({
              name: u.h1,
              path: `/use-cases/${u.slug}`,
              description: u.directAnswer,
            })),
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Use Cases', path: '/use-cases' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <div>
          <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">
            FitsForge Training &amp; Nutrition Use Cases
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            See how FitsForge adapts custom weekly workouts, macro targets, and 7-day meal plans to
            real equipment constraints and dietary exclusions.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {USE_CASE_PAGES.map((item) => (
            <Link key={item.slug} href={`/use-cases/${item.slug}`}>
              <Card className="flex h-full flex-col justify-between transition hover:border-accent-500/50">
                <div>
                  <Badge variant="accent">{item.badge}</Badge>
                  <h2 className="mt-3 text-lg font-bold text-ink">{item.h1}</h2>
                  <p className="mt-2 text-sm text-ink-muted">{item.directAnswer}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent-600 dark:text-accent-400">
                  Explore Workflow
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
