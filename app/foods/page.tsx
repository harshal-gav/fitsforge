import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { getAllFoods, getFoodCategoryHubs } from '@/lib/generators/mealPlanner';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildFoodDatasetJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { PublicFoodDirectory } from '@/components/features/PublicFoodDirectory';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Card } from '@/components/ui/Card';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { q } = await searchParams;
  const query = typeof q === 'string' ? q.trim() : '';
  return buildPageMetadata({
    title: query
      ? `Food Search: ${query} — Calories & Macros`
      : 'Global Food Calorie & Macro Database (327 Foods)',
    description:
      'Search standardized calories, protein, carbs, fat, fiber & micronutrients across 327 everyday and international foods with vegan, halal & keto filters.',
    path: '/foods',
    noindex: Boolean(query),
    keywords: [
      'global food calorie database',
      'food nutrition lookup',
      'calories and macros database',
      'international nutrition database',
      'high protein vegetarian foods',
    ],
  });
}

const FAQS = [
  {
    q: 'How are calories and macros measured in the FitsForge food database?',
    a: 'All 327 entries use standardized cooked or ready-to-eat portion sizes cross-referenced against established public nutrient tables including USDA FoodData Central, UK CoFID (McCance and Widdowson), and ICMR-NIN IFCT.',
  },
  {
    q: 'Can I filter foods for vegetarian, vegan, eggetarian, halal, or keto diets?',
    a: 'Yes. Every dish carries dietary compatibility tags and top-9 allergen flags so you can filter instantly across all 10 food categories.',
  },
  {
    q: 'How do I calculate my daily calorie and protein goal before logging foods?',
    a: 'Use our free Mifflin-St Jeor TDEE Calculator or ISSN Protein Calculator to get your daily targets in kg or lb, then log these foods directly inside FitsForge Pro.',
  },
];

export default async function FoodsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const initialQuery = typeof q === 'string' ? q.trim() : '';
  const foods = getAllFoods();
  const categoryHubs = getFoodCategoryHubs();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildFoodDatasetJsonLd(foods.length),
          buildFaqJsonLd(FAQS),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Food Database', path: '/foods' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">
            Global Food Calories &amp; Macros Database ({foods.length} Foods)
          </h1>
          <div className="mt-3 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              What Is Included in the FitsForge Food Database?
            </h2>
            <p className="mt-1">
              FitsForge provides standardized cooked serving sizes, calories, protein, carbs, fat,
              fiber, and key micronutrients (iron, calcium, potassium, vitamin C) across {foods.length}{' '}
              everyday and international foods. Filter by vegetarian, vegan, eggetarian, halal, or
              keto, or use the{' '}
              <Link href="/calculators/macro" className="font-semibold underline">
                Macro Calculator
              </Link>{' '}
              and{' '}
              <Link href="/guides/homestyle-food-calorie-tracker" className="font-semibold underline">
                Homestyle Food Guide
              </Link>
              . Last updated {BRAND_CONFIG.contentLastUpdatedLabel} ·{' '}
              <Link href="/editorial-policy" className="underline hover:text-ink">
                Data methodology
              </Link>
              .
            </p>
          </div>
        </div>

        <ProPromoBanner compact headline={`Log any of these ${foods.length} foods in 1 tap with Pro`} />

        <nav aria-label="Food categories" className="flex flex-wrap gap-2">
          {categoryHubs.map((hub) => (
            <Link
              key={hub.slug}
              href={`/foods/category/${hub.slug}`}
              className="inline-flex min-h-[36px] items-center rounded-pill border border-border bg-surface-card px-3 py-1.5 text-xs font-semibold text-ink-muted transition hover:border-accent-500/50 hover:text-ink"
            >
              {hub.category} ({hub.foods.length})
            </Link>
          ))}
        </nav>

        <PublicFoodDirectory foods={foods} initialQuery={initialQuery} />

        <section className="space-y-3 pt-4">
          <h2 className="text-xl font-bold text-ink">Frequently Asked Questions</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {FAQS.map((f) => (
              <Card key={f.q} padding="md">
                <h3 className="text-sm font-bold text-ink">{f.q}</h3>
                <p className="mt-1 text-sm text-ink-muted">{f.a}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
