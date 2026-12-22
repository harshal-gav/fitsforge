import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllFoods } from '@/lib/generators/mealPlanner';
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

export const metadata: Metadata = buildPageMetadata({
  title: '327+ Indian, UK, EU & US Food Database',
  description:
    'Search calories, protein, carbs, fat, fiber, and micronutrients for 327+ Indian, UK, European, and US foods with vegetarian, vegan, halal & keto filters.',
  path: '/foods',
  keywords: [
    'Indian food calorie database',
    'calories in paneer dal dosa roti',
    'UK food calorie lookup',
    'European nutrition database',
    'high protein vegetarian foods',
  ],
});

const FAQS = [
  {
    q: 'How are calories and macros measured in the FitsForge food database?',
    a: 'All 327+ entries use standardized cooked or ready-to-eat portion sizes cross-referenced against USDA FoodData Central, ICMR-NIN Indian Food Composition Tables (IFCT), and UK CoFID (McCance and Widdowson).',
  },
  {
    q: 'Can I filter foods for vegetarian, vegan, eggetarian, halal, or keto diets?',
    a: 'Yes. Every dish carries dietary compatibility tags and top-9 allergen flags so you can filter instantly across Indian, UK, European, and US foods.',
  },
];

export default function FoodsIndexPage() {
  const foods = getAllFoods();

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
            International Food Calories &amp; Macros Database ({foods.length}+ Dishes)
          </h1>
          <div className="mt-3 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <strong>Quick Summary:</strong> Every entry below includes standardized cooked or
            prepared serving sizes, full macronutrients, dietary tags (vegetarian, vegan,
            eggetarian, halal, keto), allergen alerts, and micronutrients (iron, calcium, potassium,
            vitamin C). Explore our{' '}
            <Link href="/guides/indian-food-calorie-tracker" className="font-semibold underline">
              Indian Food Calorie Guide
            </Link>{' '}
            or calculate your daily targets with the{' '}
            <Link href="/calculators/macro" className="font-semibold underline">
              Macro Calculator
            </Link>
            . Last updated December 22, 2026.{' '}
            <Link href="/editorial-policy" className="underline hover:text-ink">
              View data methodology
            </Link>
            .
          </div>
        </div>

        <ProPromoBanner
          compact
          headline="Log any of these 327+ foods in 1 tap with Pro"
        />

        <PublicFoodDirectory foods={foods} />

        <section className="space-y-3 pt-4">
          <h2 className="text-xl font-bold text-ink">Frequently Asked Questions</h2>
          <div className="grid gap-3 md:grid-cols-2">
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
