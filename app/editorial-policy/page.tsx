import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Editorial & Nutrition Data Methodology',
  description:
    'How FitsForge calculates BMR/TDEE, macro splits, protein ranges, and sources Indian, UK, European, and US food nutrition data.',
  path: '/editorial-policy',
});

export default function EditorialPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Editorial & Data Methodology', path: '/editorial-policy' },
        ])}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-ink">
          Editorial &amp; Nutrition Data Methodology
        </h1>
        <p className="text-xs text-ink-muted">Last updated: December 13, 2026</p>

        <Card padding="lg" className="space-y-5 text-sm leading-relaxed text-ink-muted">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">1. Energy Expenditure (BMR &amp; TDEE)</h2>
            <p>
              Resting energy expenditure is calculated using the Mifflin-St Jeor equation (Mifflin
              et al., <em>American Journal of Clinical Nutrition</em>, 1990) and scaled by standard
              physical activity multipliers (1.2 sedentary to 1.9 very active). Safe minimum floors
              (1,200 kcal female / 1,500 kcal male / 1,350 kcal other) prevent unsafe automated
              calorie targets.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">2. Protein &amp; Macronutrient Targets</h2>
            <p>
              Active protein recommendations (1.7–2.1 g/kg depending on fat-loss vs muscle-gain
              goal) align with the International Society of Sports Nutrition Position Stand (Jäger
              et al., 2017), while baseline population minimums reference ICMR-NIN (2020) and WHO
              guidelines.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">3. Regional Food Database Sourcing</h2>
            <p>
              Our 327+ bundled food items cross-reference public nutrient tables including USDA
              FoodData Central, the ICMR-NIN Indian Food Composition Tables (IFCT), and UK CoFID
              (McCance and Widdowson). Cooked homestyle dishes reflect typical home-prepared
              portions; users can customize servings or log custom entries anytime.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">4. Corrections &amp; Review Process</h2>
            <p>
              Notice an inaccurate macro value or missing regional staple? Email{' '}
              <a
                href={`mailto:${BRAND_CONFIG.supportEmail}`}
                className="font-semibold text-accent-600 underline"
              >
                {BRAND_CONFIG.supportEmail}
              </a>{' '}
              or visit{' '}
              <Link href="/contact" className="font-semibold text-accent-600 underline">
                Contact
              </Link>
              . All calculators and guides are informational only—{BRAND_CONFIG.disclaimer}
            </p>
          </section>
        </Card>
      </main>

      <MarketingFooter />
    </div>
  );
}
