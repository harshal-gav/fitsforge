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
  title: 'Free TDEE & Maintenance Calorie Calculator',
  description:
    'Calculate your Total Daily Energy Expenditure (TDEE) in kg or lb using the Mifflin-St Jeor formula, with fat-loss, maintenance & muscle-gain targets.',
  path: '/calculators/tdee',
  keywords: [
    'TDEE calculator',
    'total daily energy expenditure calculator',
    'maintenance calories calculator',
    'calorie deficit calculator kg lb',
  ],
});

const FAQS = [
  {
    q: 'What is TDEE and how is it calculated?',
    a: 'Total Daily Energy Expenditure (TDEE) is the total number of calories your body burns in 24 hours. It is calculated by multiplying your Basal Metabolic Rate (Mifflin-St Jeor) by an activity factor between 1.2 (sedentary) and 1.9 (very active).',
  },
  {
    q: 'How many calories below TDEE should I eat to lose weight?',
    a: 'A sustainable deficit of 300 to 500 kcal below TDEE supports roughly 0.3 to 0.5 kg (0.7 to 1.0 lb) of weekly fat loss while preserving muscle mass when protein intake stays high.',
  },
  {
    q: 'How many calories above TDEE do I need to build muscle?',
    a: 'A lean surplus of 200 to 300 kcal above TDEE supports steady strength and muscle gains while minimizing unwanted fat accumulation.',
  },
];

export default function TdeeCalculatorPage() {
  const webAppJsonLd = buildWebApplicationJsonLd({
    name: 'FitsForge TDEE Calculator',
    description:
      'Free Total Daily Energy Expenditure (TDEE) calculator using Mifflin-St Jeor in kg/cm and lb/ft-in with fat-loss and muscle-gain calorie targets.',
    path: '/calculators/tdee',
    featureList: [
      'Mifflin-St Jeor BMR calculation',
      '5 physical activity level multipliers (1.2x to 1.9x)',
      'Metric (kg/cm) and imperial (lb/ft-in) toggle',
      'Goal calorie targets and Day 1 meal preview',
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
            { name: 'TDEE Calculator', path: '/calculators/tdee' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">
            Free TDEE Calculator (Total Daily Calories)
          </h1>
          <div className="mt-4 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              What Is TDEE and How Do You Calculate Maintenance Calories?
            </h2>
            <p className="mt-1">
              Total Daily Energy Expenditure (TDEE) is the total calories you burn each day, found
              by multiplying your Mifflin-St Jeor BMR by an activity factor from 1.2 (sedentary) to
              1.9 (athlete). Eating at TDEE maintains weight, subtracting 450 kcal drives fat loss,
              and adding 250 kcal supports muscle growth.
            </p>
          </div>
        </div>

        <FitnessCalculatorClient mode="tdee" />

        <Card padding="lg" className="space-y-4 text-sm leading-relaxed text-ink-muted">
          <h2 className="text-xl font-bold text-ink">How to Use Your TDEE Result in 3 Steps</h2>
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>
              Select metric (<span className="font-mono">kg/cm</span>) or imperial (
              <span className="font-mono">lb/ft-in</span>) and enter your sex, age, height, and
              weight.
            </li>
            <li>
              Pick the activity multiplier that best matches both your weekly workouts and daily
              step count.
            </li>
            <li>
              Track your weight 3–7 mornings per week for 14 days and adjust daily intake by ±150
              kcal if your 7-day trend stalls.
            </li>
          </ol>

          <h2 className="pt-2 text-xl font-bold text-ink">TDEE Activity Multipliers Explained</h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5">Activity Level</th>
                  <th className="px-4 py-2.5">Multiplier</th>
                  <th className="px-4 py-2.5">Typical Weekly Routine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Sedentary</td>
                  <td className="px-4 py-2.5 font-mono text-ink">1.2×</td>
                  <td className="px-4 py-2.5">Desk job, under 4,000 steps/day</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Lightly Active</td>
                  <td className="px-4 py-2.5 font-mono text-ink">1.375×</td>
                  <td className="px-4 py-2.5">1–3 workouts/week or 5,000–7,000 steps</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Moderately Active</td>
                  <td className="px-4 py-2.5 font-mono text-ink">1.55×</td>
                  <td className="px-4 py-2.5">3–5 workouts/week + 7,000–9,000 steps</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Very Active</td>
                  <td className="px-4 py-2.5 font-mono text-ink">1.725×</td>
                  <td className="px-4 py-2.5">6–7 training days/week or physical job</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Athlete</td>
                  <td className="px-4 py-2.5 font-mono text-ink">1.9×</td>
                  <td className="px-4 py-2.5">2× daily sessions or endurance athletics</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            A 2005 systematic review in the Journal of the American Dietetic Association found the
            Mifflin-St Jeor equation (1990) predicted resting energy expenditure within 10% of
            indirect calorimetry more reliably than older Harris-Benedict formulas across modern
            populations.
          </p>
          <p className="text-xs">
            Source: Mifflin MD et al. (1990), <em>American Journal of Clinical Nutrition</em> · Last
            updated {BRAND_CONFIG.contentLastUpdatedLabel} ·{' '}
            <Link href="/editorial-policy" className="underline hover:text-ink">
              Editorial Methodology
            </Link>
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
