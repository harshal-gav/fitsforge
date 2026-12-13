import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BookOpenCheck, ShieldCheck } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Authors & Editorial Review Team',
  description:
    'Meet the FitsForge editorial standards team and see how every calorie formula, regional food entry, and workout split is verified.',
  path: '/authors',
});

export default function AuthorsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Authors & Editorial Review', path: '/authors' },
        ])}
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

        <Card padding="lg" className="space-y-4">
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
            is compiled directly from peer-reviewed sports science literature and official national
            nutrient composition tables—including USDA FoodData Central, ICMR-NIN Indian Food
            Composition Tables (IFCT), UK CoFID, and ISSN Position Stands.
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4 text-xs leading-relaxed text-ink-muted">
              <p className="mb-1 flex items-center gap-1.5 font-bold text-ink">
                <BookOpenCheck className="h-4 w-4 text-accent-500" />
                Verification Standards
              </p>
              All formulas match our open unit-tested calculators (Mifflin-St Jeor 1990 BMR, ISSN
              1.4–2.1 g/kg protein targets, safe minimum calorie floors).
            </div>
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4 text-xs leading-relaxed text-ink-muted">
              <p className="mb-1 flex items-center gap-1.5 font-bold text-ink">
                <ShieldCheck className="h-4 w-4 text-accent-500" />
                Zero Paid Food Placements
              </p>
              {BRAND_CONFIG.name} accepts no food-brand or supplement sponsorships, ensuring
              objective recommendations across Indian, UK, European, and US cuisines.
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
