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
  title: 'Pricing: Free ($0) vs Pro ($9.99/mo)',
  description:
    'Compare FitsForge Free ($0 forever) and Pro ($9.99 USD/month). Unlock 7-day meal plans, adaptive splits, weekly reports & AI coach.',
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
