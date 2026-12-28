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
  title: 'Daily Protein Calculator (Muscle & Fat Loss)',
  description:
    'Find your daily protein intake target in grams using ISSN sports nutrition ranges (1.4–2.1 g/kg) and WHO baselines in kg or lb.',
  path: '/calculators/protein',
  keywords: [
    'protein intake calculator',
    'how much protein per day',
    'protein per kg body weight',
    'daily protein calculator muscle gain',
  ],
});

const FAQS = [
  {
    q: 'How much protein do I need per day to build muscle?',
    a: 'According to the International Society of Sports Nutrition (2017), 1.4 to 2.0 g of protein per kg of body weight per day (roughly 0.64 to 0.91 g/lb) maximizes muscle protein synthesis for most exercising adults.',
  },
  {
    q: 'Why is the protein target slightly higher during weight loss?',
    a: 'In a calorie deficit, raising protein toward 2.0–2.1 g/kg reduces lean muscle breakdown and increases meal satiety.',
  },
];

export default function ProteinCalculatorPage() {
  const webAppJsonLd = buildWebApplicationJsonLd({
    name: 'FitsForge Protein Intake Calculator',
    description:
      'Free daily protein intake calculator comparing WHO sedentary baselines (0.83 g/kg) against ISSN muscle-gain and fat-loss targets (1.4–2.1 g/kg).',
    path: '/calculators/protein',
    featureList: [
      'ISSN active protein target (1.4–2.1 g/kg)',
      'WHO/FAO sedentary baseline (0.83 g/kg)',
      'Metric (kg) and imperial (lb) conversion',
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
            { name: 'Protein Calculator', path: '/calculators/protein' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">
            Daily Protein Intake Calculator (g/kg &amp; g/lb)
          </h1>
          <div className="mt-4 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              How Much Protein Should You Eat Per Day?
            </h2>
            <p className="mt-1">
              Sedentary adults need at least 0.83 g of protein per kg of body weight daily (WHO/FAO
              baseline) to prevent deficiency, while active adults building muscle or cutting fat
              perform best at 1.4 to 2.1 g/kg per day (0.64–0.95 g/lb) per the ISSN Position Stand.
            </p>
          </div>
        </div>

        <FitnessCalculatorClient mode="protein" />

        <Card padding="lg" className="space-y-4 text-sm text-ink-muted">
          <h2 className="text-xl font-bold text-ink">Daily Protein Needs by Body Weight</h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5">Body Weight</th>
                  <th className="px-4 py-2.5">Minimum RDA (0.83 g/kg)</th>
                  <th className="px-4 py-2.5">Active / Muscle (1.6–2.0 g/kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                {[
                  ['55 kg (121 lb)', '46 g/day', '88 – 110 g/day'],
                  ['65 kg (143 lb)', '54 g/day', '104 – 130 g/day'],
                  ['75 kg (165 lb)', '62 g/day', '120 – 150 g/day'],
                  ['85 kg (187 lb)', '71 g/day', '136 – 170 g/day'],
                  ['95 kg (209 lb)', '79 g/day', '152 – 190 g/day'],
                ].map(([wt, rda, active]) => (
                  <tr key={wt}>
                    <td className="px-4 py-2.5 font-sans font-semibold text-ink">{wt}</td>
                    <td className="px-4 py-2.5">{rda}</td>
                    <td className="px-4 py-2.5 font-bold text-accent-600 dark:text-accent-400">
                      {active}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs">
            References: Jäger R et al. (2017),{' '}
            <em>Journal of the International Society of Sports Nutrition</em> · WHO / FAO (2007)
            Protein &amp; Amino Acid Requirements · Last updated {BRAND_CONFIG.contentLastUpdatedLabel}{' '}
            ·{' '}
            <Link href="/editorial-policy" className="underline hover:text-ink">
              Methodology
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
