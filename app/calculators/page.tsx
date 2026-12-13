import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Calculator } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Free TDEE, BMR, Macro & Protein Tools',
  description:
    'Evidence-based Mifflin-St Jeor TDEE, BMR, macro split, and daily protein calculators supporting kg/cm and lb/ft-in units.',
  path: '/calculators',
});

const CALCULATORS = [
  {
    href: '/calculators/tdee',
    title: 'TDEE Calculator',
    desc: 'Find your Total Daily Energy Expenditure and goal-adjusted calories for muscle gain or fat loss.',
  },
  {
    href: '/calculators/bmr',
    title: 'BMR Calculator',
    desc: 'Compute resting energy expenditure using the Mifflin-St Jeor (1990) clinical formula.',
  },
  {
    href: '/calculators/macro',
    title: 'Macro Calculator',
    desc: 'Split calories into protein, carbohydrates, fat, and fiber—including a keto option.',
  },
  {
    href: '/calculators/protein',
    title: 'Protein Intake Calculator',
    desc: 'Compare sedentary RDA baselines (0.83 g/kg) with ISSN sports nutrition targets (1.4–2.0 g/kg).',
  },
];

export default function CalculatorsHubPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Calculators', path: '/calculators' },
        ])}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <div>
          <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">
            Free Fitness &amp; Nutrition Calculators
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Instant browser-side calculators built on the Mifflin-St Jeor equation and peer-reviewed
            sports nutrition guidelines. Switch freely between metric (kg/cm) and imperial
            (lb/ft-in) units.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {CALCULATORS.map((calc) => (
            <Link key={calc.href} href={calc.href}>
              <Card className="flex h-full flex-col justify-between transition hover:border-accent-500/50">
                <div>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                    <Calculator className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-bold text-ink">{calc.title}</h2>
                  <p className="mt-1.5 text-sm text-ink-muted">{calc.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent-600 dark:text-accent-400">
                  Open Calculator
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
