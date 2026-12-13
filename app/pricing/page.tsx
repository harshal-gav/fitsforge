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
  title: 'Pro Membership ($9.99 USD/mo) vs Free',
  description:
    'Free login, BMR/TDEE calculators and food/exercise guides, or get Pro ($9.99 USD/mo) to save workouts, meal plans and reports in Cloud Firestore.',
  path: '/pricing',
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
