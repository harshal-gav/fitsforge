import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ShieldAlert } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Medical & Nutrition Disclaimer',
  description:
    'Important health safety notice regarding FitsForge BMR/TDEE estimates, workout splits, meal plans, food allergens, and AI Coach outputs.',
  path: '/medical-disclaimer',
});

export default function MedicalDisclaimerPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Medical Disclaimer', path: '/medical-disclaimer' },
        ])}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-ink">Medical &amp; Fitness Disclaimer</h1>
            <p className="mt-1 text-xs text-ink-muted">Last updated: December 13, 2026</p>
          </div>
        </div>

        <Card padding="lg" className="space-y-5 text-sm leading-relaxed text-ink-muted">
          <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 font-medium text-ink">
            {BRAND_CONFIG.disclaimer}
          </p>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">1. General Educational Scope</h2>
            <p>
              All calculators (Mifflin-St Jeor BMR/TDEE, macro splits, protein ranges), exercise
              guides, meal plans, weekly scorecards, and AI Coach responses on {BRAND_CONFIG.name}{' '}
              are provided strictly for general fitness and nutritional education. Nothing on this
              platform constitutes medical diagnosis, clinical dietetics, or physical therapy.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              2. Consult a Healthcare Professional First
            </h2>
            <p>
              Speak with a licensed physician or registered dietitian before modifying calorie
              intake or starting resistance training—especially if you are pregnant, breastfeeding,
              under 18, recovering from surgery or musculoskeletal injury, managing diabetes, eating
              disorders, cardiovascular conditions, or renal/hepatic disease.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              3. Food Allergies &amp; Nutrition Variance
            </h2>
            <p>
              Home-cooked recipes and restaurant portions vary in cooking oil, butter, ghee, salt,
              and ingredient brands. Our allergy tags assist with filtering bundled foods, but users
              with anaphylactic or severe food allergies must verify actual package labels and
              preparation surfaces independently. Review our{' '}
              <Link href="/editorial-policy" className="font-semibold text-accent-600 underline">
                Editorial &amp; Data Methodology
              </Link>{' '}
              or report data corrections via{' '}
              <Link href="/contact" className="font-semibold text-accent-600 underline">
                Contact
              </Link>
              .
            </p>
          </section>
        </Card>
      </main>

      <MarketingFooter />
    </div>
  );
}
