import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Calculator } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
  buildFaqJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Free Calorie, TDEE, BMR & Macro Calculators',
  description:
    'Calculate resting BMR, maintenance TDEE, balanced or keto macros, and daily protein in kg/cm or lb/ft-in using validated Mifflin-St Jeor and ISSN equations.',
  path: '/calculators',
  keywords: [
    'TDEE calculator',
    'BMR calculator',
    'macro calculator',
    'protein intake calculator',
    'calorie calculator kg and lb',
  ],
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

const FAQS = [
  {
    q: 'Which calorie formula do FitsForge calculators use?',
    a: 'All FitsForge calorie calculators use the Mifflin-St Jeor (1990) Resting Energy Expenditure equation multiplied by standard physical activity factors (1.2 to 1.9), paired with International Society of Sports Nutrition protein guidelines (1.4–2.1 g/kg).',
  },
  {
    q: 'Can I calculate macros in kilograms (kg) or pounds (lb)?',
    a: 'Yes. Every calculator supports instant switching between metric (kg, cm) and imperial (lb, ft/in) units.',
  },
];

export default function CalculatorsHubPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildCollectionItemListJsonLd({
            name: 'FitsForge Free Fitness & Nutrition Calculators',
            description:
              'Evidence-based TDEE, BMR, macro, and protein calculators in metric and imperial units.',
            path: '/calculators',
            items: CALCULATORS.map((c) => ({
              name: c.title,
              path: c.href,
              description: c.desc,
            })),
          }),
          buildFaqJsonLd(FAQS),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Calculators', path: '/calculators' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <div>
          <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">
            Free Calorie, Macro &amp; Protein Calculators
          </h1>
          <div className="mt-4 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              Which Formulas Do FitsForge Fitness Calculators Use?
            </h2>
            <p className="mt-1">
              Every calculator runs free in your browser with instant metric (kg/cm) and imperial
              (lb/ft-in) switching. Energy targets use the clinical Mifflin-St Jeor (1990) BMR
              equation with 1.2–1.9 activity multipliers, while protein targets follow International
              Society of Sports Nutrition (2017) benchmarks (1.4–2.1 g/kg) and include a sample Day
              1 meal preview.
            </p>
          </div>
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

        {/* AEO/GEO Reference Table */}
        <Card padding="lg" className="space-y-4">
          <h2 className="text-xl font-bold text-ink">
            Quick Calorie &amp; Protein Benchmark Reference
          </h2>
          <p className="text-sm text-ink-muted">
            Summary of clinical equations and evidence-based targets used across FitsForge tools.
          </p>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5">Metric</th>
                  <th className="px-4 py-2.5">Formula / Range</th>
                  <th className="px-4 py-2.5">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Resting BMR</td>
                  <td className="px-4 py-2.5 font-mono text-ink-muted">
                    10×kg + 6.25×cm − 5×age (+5 male / −161 female)
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted">Mifflin-St Jeor (1990)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Activity TDEE</td>
                  <td className="px-4 py-2.5 font-mono text-ink-muted">
                    BMR × 1.2 (sedentary) to 1.9 (athlete)
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted">Standard PAL Multipliers</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Active Protein</td>
                  <td className="px-4 py-2.5 font-mono text-ink-muted">
                    1.4 – 2.1 g/kg body weight (0.64 – 0.95 g/lb)
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted">ISSN Position Stand (2017)</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-ink">Dietary Fiber</td>
                  <td className="px-4 py-2.5 font-mono text-ink-muted">
                    14 g per 1,000 kcal (minimum 25 g/day)
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted">USDA / WHO Guidelines</td>
                </tr>
              </tbody>
            </table>
          </div>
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
