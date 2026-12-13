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
  title: 'About Cross-Device Fitness Mission',
  description:
    'Learn why FitsForge builds calorie tracking and workout splits for the US, UK, Europe, and India with private cross-device Firestore sync.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-ink">About {BRAND_CONFIG.name}</h1>

        <Card padding="lg" className="space-y-4 text-sm leading-relaxed text-ink-muted">
          <p>
            <strong className="text-ink">{BRAND_CONFIG.name}</strong> is a personal fitness and
            nutrition web platform built for users across the United States, United Kingdom, Europe,
            and India.
          </p>
          <p>
            Most fitness trackers either focus exclusively on North American packaged foods or
            monetize user health logs through intrusive ad networks. {BRAND_CONFIG.name} combines
            327+ curated regional foods (Indian, UK, European, and US dishes), 162 exercise form
            guides, rule-based training splits, and 7-day allergy-safe meal plans inside an ad-free,
            cloud-synced web architecture.
          </p>

          <h2 className="pt-2 text-lg font-bold text-ink">How Private Cross-Device Sync Works</h2>
          <p>
            Your workouts, daily food logs, measurements, and optional progress photos are stored
            privately under your authenticated account in Google Cloud Firestore—so logging in on
            another phone or laptop auto-populates your entire plan while remaining never sold or
            shared with ad servers. You can export a full JSON backup anytime from Settings.
          </p>

          <h2 className="pt-2 text-lg font-bold text-ink">Transparency &amp; Standards</h2>
          <p>
            Meet our{' '}
            <Link href="/authors" className="font-semibold text-accent-600 underline">
              Editorial &amp; Review Team
            </Link>
            , read our{' '}
            <Link href="/editorial-policy" className="font-semibold text-accent-600 underline">
              Editorial &amp; Data Methodology
            </Link>
            , review our{' '}
            <Link href="/medical-disclaimer" className="font-semibold text-accent-600 underline">
              Medical Disclaimer
            </Link>
            , or{' '}
            <Link href="/contact" className="font-semibold text-accent-600 underline">
              contact us
            </Link>{' '}
            with feedback or nutrition corrections.
          </p>
          <p className="rounded-xl border border-border bg-surface-muted/50 p-3 text-xs">
            {BRAND_CONFIG.disclaimer}
          </p>
        </Card>
      </main>

      <MarketingFooter />
    </div>
  );
}
