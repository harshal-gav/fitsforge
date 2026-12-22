import React, { Suspense } from 'react';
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
  title: 'FitsForge Pro — $9.99/mo Simple Plan',
  description:
    'Get custom weekly workouts, 7-day meal plans, daily food & water tracking, weight goal charts & weekly reports for $9.99 USD/month.',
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
        <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-14" />}>
          <PricingView />
        </Suspense>
      </main>
      <MarketingFooter />
    </div>
  );
}
