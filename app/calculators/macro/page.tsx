import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { FitnessCalculatorClient } from '@/components/features/FitnessCalculatorClient';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Free Macro & Keto Calculator (Grams & Ratios)',
  description:
    'Calculate daily protein, carbs, fat, and fiber grams for fat loss, muscle gain, maintenance, or keto (<40g carbs) in metric or imperial units.',
  path: '/calculators/macro',
  keywords: [
    'macro calculator',
    'keto macro calculator',
    'macronutrient split calculator',
    'macros for fat loss and muscle gain',
  ],
});

const FAQS = [
  {
    q: 'What is the best macro split for losing fat while keeping muscle?',
    a: 'Keeping protein around 2.0–2.1 g per kg of body weight (~30–35% of calories), fat around 25–30% of calories for hormone health, and allocating remaining calories to fiber-rich carbohydrates preserves lean tissue during a calorie deficit.',
  },
  {
    q: 'How many carbs does the Keto option allow?',
    a: 'Selecting Keto caps carbohydrate intake at 20–40 g per day (~6% of energy) while setting protein near 1.8 g/kg and filling remaining calories with dietary fat.',
  },
];

export default function MacroCalculatorPage() {
  const webAppJsonLd = buildWebApplicationJsonLd({
    name: 'FitsForge Macro Calculator',
    description:
      'Free macronutrient and keto split calculator for protein, carbs, fat, and fiber targets with Day 1 sample meal plan preview.',
    path: '/calculators/macro',
    featureList: [
      'Protein, carbohydrate, fat, and fiber gram targets',
      'Supports fat loss, muscle gain, maintenance, and keto',
      'Metric (kg/cm) and imperial (lb/ft-in) support',
    ],
  });

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          webAppJsonLd,
          buildFaqJsonLd(FAQS),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Calculators', path: '/calculators' },
            { name: 'Macro Calculator', path: '/calculators/macro' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">
            Free Macro Calculator (Protein, Carbs, Fat &amp; Keto)
          </h1>
          <div className="mt-4 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              How Should You Split Daily Macros for Fat Loss or Muscle Gain?
            </h2>
            <p className="mt-1">
              A balanced macro split anchors protein by body weight (1.7–2.1 g/kg at 4 kcal/g),
              allocates 25–28% of total calories to essential fats (9 kcal/g), and fills remaining
              calories with carbohydrates (4 kcal/g) plus at least 14 g of fiber per 1,000 kcal.
            </p>
          </div>
        </div>

        <FitnessCalculatorClient mode="macro" />

        <Card padding="lg" className="space-y-4 text-sm text-ink-muted">
          <h2 className="text-xl font-bold text-ink">
            Recommended Macro Ratios by Fitness Goal
          </h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5">Goal / Diet</th>
                  <th className="px-4 py-2.5">Calorie Target</th>
                  <th className="px-4 py-2.5">Protein</th>
                  <th className="px-4 py-2.5">Carbs &amp; Fat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Fat Loss</td>
                  <td className="px-4 py-2.5 font-mono">TDEE − 450 kcal</td>
                  <td className="px-4 py-2.5 font-mono">2.0–2.1 g/kg</td>
                  <td className="px-4 py-2.5">25–30% fat, remainder carbs</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Muscle Gain</td>
                  <td className="px-4 py-2.5 font-mono">TDEE + 250 kcal</td>
                  <td className="px-4 py-2.5 font-mono">1.8–2.0 g/kg</td>
                  <td className="px-4 py-2.5">25% fat, higher carbs for training</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Keto / Low-Carb</td>
                  <td className="px-4 py-2.5 font-mono">Goal-adjusted</td>
                  <td className="px-4 py-2.5 font-mono">1.8 g/kg</td>
                  <td className="px-4 py-2.5">&le;40 g carbs, remainder healthy fats</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Check our{' '}
            <Link href="/foods" className="font-semibold text-accent-600 underline">
              327 Global Food Profiles
            </Link>{' '}
            or read the{' '}
            <Link
              href="/guides/high-protein-vegetarian-vegan-eggetarian-meal-plan"
              className="font-semibold text-accent-600 underline"
            >
              High-Protein Vegetarian &amp; Vegan Meal Plan Guide
            </Link>
            . Last updated {BRAND_CONFIG.contentLastUpdatedLabel}.
          </p>
        </Card>

        <div className="space-y-3">
          <h2 className="text-xl font-bold text-ink">Frequently Asked Questions</h2>
          {FAQS.map((f) => (
            <Card key={f.q} padding="md">
              <h3 className="text-sm font-bold text-ink">{f.q}</h3>
              <p className="mt-1 text-sm text-ink-muted">{f.a}</p>
            </Card>
          ))}
        </div>

        <ProPromoBanner />
      </main>

      <MarketingFooter />
    </div>
  );
}
