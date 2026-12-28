import React from 'react';
import type { Metadata } from 'next';
import { PRICING_FAQS } from '@/lib/content/pricing';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { PricingView } from '@/components/features/PricingView';

export const metadata: Metadata = buildPageMetadata({
  title: 'Pricing: Free Tools & $9.99/mo Pro Plan',
  description:
    'Start free with calorie calculators, 327 food lookups & 162 exercise guides, or unlock FitsForge Pro ($9.99/mo) for custom workouts, meal plans & tracking.',
  path: '/pricing',
  keywords: [
    'FitsForge pricing',
    'ad-free workout and meal plan app price',
    'fitness tracker $9.99 per month',
    'MyFitnessPal alternative pricing',
  ],
});

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildSoftwareAppJsonLd(),
          buildFaqJsonLd(PRICING_FAQS),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Pricing', path: '/pricing' },
          ]),
        ]}
      />
      <MarketingHeader />
      <main className="flex-1">
        <PricingView />
      </main>
      <MarketingFooter />
    </div>
  );
}
