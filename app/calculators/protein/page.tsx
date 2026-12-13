import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { FitnessCalculatorClient } from '@/components/features/FitnessCalculatorClient';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Daily Protein Intake Calculator',
  description:
    'Find your optimal daily protein intake in grams based on body weight, activity, and muscle-gain or fat-loss goals.',
  path: '/calculators/protein',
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
  const webAppJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'FitsForge Protein Intake Calculator',
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Web',
    url: `${BRAND_CONFIG.url}/calculators/protein`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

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
          <h1 className="text-3xl font-extrabold text-ink">Daily Protein Intake Calculator</h1>
          <div className="mt-4 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <strong>Direct Answer:</strong> Sedentary adults need at least 0.83 g/kg of protein per
            day (ICMR-NIN / WHO baseline), whereas active adults building muscle or losing fat
            perform best at 1.4 to 2.1 g/kg per day (ISSN Position Stand).
          </div>
        </div>

        <FitnessCalculatorClient mode="protein" />

        <Card padding="lg" className="space-y-2 text-xs text-ink-muted">
          <p>
            References: Jäger R et al. (2017),{' '}
            <em>Journal of the International Society of Sports Nutrition</em> · ICMR-NIN (2020)
            Recommended Dietary Allowances · Last updated December 13, 2026 ·{' '}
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
