import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllFoods } from '@/lib/generators/mealPlanner';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { PublicFoodDirectory } from '@/components/features/PublicFoodDirectory';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';

export const metadata: Metadata = buildPageMetadata({
  title: '327+ Indian, UK, EU & US Food Database',
  description:
    'Search calories, protein, carbs, fat, fiber, and micronutrients for 327+ Indian, UK, European, and US foods.',
  path: '/foods',
});

export default function FoodsIndexPage() {
  const foods = getAllFoods();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Food Database', path: '/foods' },
        ])}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">
            International Food Calories &amp; Macros Database
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-muted">
            Every entry below includes standardized cooked or prepared serving sizes, full
            macronutrients, dietary tags (vegetarian, vegan, eggetarian, halal, keto), allergen
            alerts, and micronutrient highlights. Last updated December 13, 2026.{' '}
            <Link href="/editorial-policy" className="underline hover:text-ink">
              View data methodology
            </Link>
            .
          </p>
        </div>

        <ProPromoBanner compact />

        <PublicFoodDirectory foods={foods} />
      </main>

      <MarketingFooter />
    </div>
  );
}
