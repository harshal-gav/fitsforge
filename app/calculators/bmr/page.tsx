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
  title: 'Free BMR Calculator (Mifflin-St Jeor, kg/lb)',
  description:
    'Calculate your Basal Metabolic Rate (BMR) in kg/cm or lb/ft-in using the validated Mifflin-St Jeor formula, plus resting calorie benchmarks.',
  path: '/calculators/bmr',
  keywords: [
    'BMR calculator',
    'basal metabolic rate calculator',
    'Mifflin St Jeor calculator',
    'resting calorie burn calculator',
  ],
});

const FAQS = [
  {
    q: 'What is the difference between BMR and TDEE?',
    a: 'BMR measures the calories burned purely to sustain vital functions at complete rest, whereas TDEE adds calories burned through daily movement, walking, digesting food, and exercise.',
  },
  {
    q: 'Should I eat below my BMR to lose fat faster?',
    a: 'Consistently eating below BMR is rarely recommended without medical supervision because severe restriction increases muscle loss, fatigue, and nutrient deficiencies.',
  },
];

export default function BmrCalculatorPage() {
  const webAppJsonLd = buildWebApplicationJsonLd({
    name: 'FitsForge BMR Calculator',
    description:
      'Free Basal Metabolic Rate calculator using the Mifflin-St Jeor (1990) equation in metric and imperial units.',
    path: '/calculators/bmr',
    featureList: [
      'Mifflin-St Jeor (1990) resting energy calculation',
      'Instant kg/cm and lb/ft-in unit switching',
      'Bridge to maintenance TDEE and meal preview',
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
            { name: 'BMR Calculator', path: '/calculators/bmr' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">
            Free BMR Calculator (Mifflin-St Jeor Formula)
          </h1>
          <div className="mt-4 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              What Is Basal Metabolic Rate (BMR) and How Is It Calculated?
            </h2>
            <p className="mt-1">
              Basal Metabolic Rate (BMR) is the daily energy your body burns at complete rest to
              maintain breathing, circulation, and organ function. The validated Mifflin-St Jeor
              equation computes BMR as (10 × weight in kg) + (6.25 × height in cm) − (5 × age) + 5
              for males or − 161 for females.
            </p>
          </div>
        </div>

        <FitnessCalculatorClient mode="bmr" />

        <Card padding="lg" className="space-y-4 text-sm text-ink-muted">
          <h2 className="text-xl font-bold text-ink">Mifflin-St Jeor BMR Formula Comparison</h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5">Profile</th>
                  <th className="px-4 py-2.5">Mifflin-St Jeor Equation</th>
                  <th className="px-4 py-2.5">Example Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Male</td>
                  <td className="px-4 py-2.5 font-mono">10×kg + 6.25×cm − 5×age + 5</td>
                  <td className="px-4 py-2.5">80 kg, 180 cm, 30 yrs = 1,780 kcal</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Female</td>
                  <td className="px-4 py-2.5 font-mono">10×kg + 6.25×cm − 5×age − 161</td>
                  <td className="px-4 py-2.5">60 kg, 165 cm, 28 yrs = 1,330 kcal</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Once you know your resting BMR, use our{' '}
            <Link href="/calculators/tdee" className="font-semibold text-accent-600 underline">
              TDEE Calculator
            </Link>{' '}
            to estimate your total daily calorie burn. Last updated{' '}
            {BRAND_CONFIG.contentLastUpdatedLabel}.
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
