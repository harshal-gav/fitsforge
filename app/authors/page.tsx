import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BookOpenCheck, ShieldCheck } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildAuthorsProfilePageJsonLd, buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Authors, Editorial Review & Sourcing',
  description:
    'See how the FitsForge Editorial Team verifies calorie equations, 327 food nutrition profiles, and 162 exercise guides against primary scientific sources.',
  path: '/authors',
});

export default function AuthorsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildAuthorsProfilePageJsonLd(),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Authors & Editorial Review', path: '/authors' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Authors &amp; Editorial Review</h1>
          <p className="mt-2 text-sm text-ink-muted">
            How {BRAND_CONFIG.name} researches, verifies, and updates nutrition, resistance
            training, and energy-balance guidance.
          </p>
        </div>

        <Card padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-ink">{BRAND_CONFIG.name} Editorial Team</h2>
              <p className="text-xs text-ink-muted">
                Nutrition Data Curators &amp; Strength Program Engineers
              </p>
            </div>
            <Badge variant="accent">Primary-Source Verified</Badge>
          </div>

          <p className="text-sm leading-relaxed text-ink-muted">
            Every guide, calculator, food profile, and exercise cue published on {BRAND_CONFIG.name}{' '}
            is compiled directly from peer-reviewed sports science literature and established public
            nutrient composition tables—including USDA FoodData Central, UK CoFID, ICMR-NIN IFCT,
            ACSM resistance training guidelines, and ISSN Position Stands.
          </p>

          <div className="space-y-2 rounded-xl border border-border bg-surface-muted/30 p-4 text-sm text-ink-muted">
            <h2 className="text-base font-bold text-ink">
              How Does FitsForge Fact-Check Calculators and Food Entries?
            </h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed sm:text-sm">
              <li>
                <strong>Equation Auditing:</strong> Energy expenditure uses Mifflin-St Jeor (1990)
                and protein ranges follow ISSN (2017) 1.4–2.1 g/kg targets with automated unit tests.
              </li>
              <li>
                <strong>Food Cross-Referencing:</strong> Standardized cooked servings and
                micronutrients are checked against USDA FoodData Central, UK CoFID, and ICMR-NIN
                reference tables.
              </li>
              <li>
                <strong>Exercise Mechanics Review:</strong> All 162 movement guides are audited for
                equipment compatibility, safe setup cues, common errors, and movement swaps.
              </li>
              <li>
                <strong>Community Corrections:</strong> Readers can report any serving or typo via{' '}
                <a
                  href={`mailto:${BRAND_CONFIG.supportEmail}`}
                  className="font-semibold text-accent-600 underline"
                >
                  {BRAND_CONFIG.supportEmail}
                </a>
                .
              </li>
            </ol>
          </div>

          <div className="grid gap-3 pt-1 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4 text-xs leading-relaxed text-ink-muted">
              <p className="mb-1 flex items-center gap-1.5 font-bold text-ink">
                <BookOpenCheck className="h-4 w-4 text-accent-500" />
                Verification Standards
              </p>
              All formulas match our unit-tested calculators (Mifflin-St Jeor 1990 BMR, ISSN
              1.4–2.1 g/kg protein targets, safe minimum calorie floors).
            </div>
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4 text-xs leading-relaxed text-ink-muted">
              <p className="mb-1 flex items-center gap-1.5 font-bold text-ink">
                <ShieldCheck className="h-4 w-4 text-accent-500" />
                Zero Paid Food Placements
              </p>
              {BRAND_CONFIG.name} accepts no food-brand or supplement sponsorships, ensuring
              objective recommendations across diverse global cuisines and dietary styles.
            </div>
          </div>

          <div className="flex flex-wrap gap-4 border-t border-border pt-4 text-xs">
            <Link
              href="/editorial-policy"
              className="font-semibold text-accent-600 underline dark:text-accent-400"
            >
              Read Full Editorial &amp; Data Methodology &rarr;
            </Link>
            <Link
              href="/medical-disclaimer"
              className="font-semibold text-ink-muted underline hover:text-ink"
            >
              Medical &amp; Fitness Disclaimer
            </Link>
            <Link href="/contact" className="font-semibold text-ink-muted underline hover:text-ink">
              Submit a Correction
            </Link>
          </div>
        </Card>
      </main>

      <MarketingFooter />
    </div>
  );
}
