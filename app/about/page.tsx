import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildAboutPageJsonLd, buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'About FitsForge — Ad-Free Fitness & Meals',
  description:
    'Learn how FitsForge helps anyone worldwide combine custom workouts, 7-day allergy-safe meal plans, and 327 food nutrition profiles without ads.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildAboutPageJsonLd(),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-ink">
          About {BRAND_CONFIG.name}: Ad-Free Fitness &amp; Nutrition
        </h1>

        <Card padding="lg" className="space-y-4 text-sm leading-relaxed text-ink-muted">
          <div className="rounded-xl border border-accent-500/25 bg-accent-500/5 p-4 text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              What Is FitsForge and Who Is It Built For?
            </h2>
            <p className="mt-1">
              <strong className="text-ink">{BRAND_CONFIG.name}</strong> (
              <span className="font-mono">fitsforge.com</span>) is an ad-free fitness and nutrition
              web platform built for anyone worldwide in metric (kg/cm) or imperial (lb/ft-in)
              units. It provides free calorie/macro calculators, 327 food profiles, and 162 exercise
              guides alongside a $9.99 USD/month Pro system for custom workouts, 7-day meal plans,
              daily tracking, and weekly PDF reports.
            </p>
          </div>

          <h2 className="pt-2 text-lg font-bold text-ink">
            Why Build One Ad-Free Workspace Instead of Separate Apps?
          </h2>
          <p>
            Many fitness trackers focus narrowly on single-country packaged barcodes or monetize
            user health logs through intrusive ad networks, while workout tracking and meal
            planning sit in separate subscriptions. {BRAND_CONFIG.name} unifies 327 curated everyday
            and international dishes, 162 exercise form guides, rule-based training splits, and
            7-day allergy-safe meal plans inside one distraction-free workspace.
          </p>

          <h2 className="pt-2 text-lg font-bold text-ink">Private, Ad-Free Account Experience</h2>
          <p>
            Your workouts, daily food logs, measurements, and check-in photos remain strictly
            private under your FitsForge account so your plan is ready wherever you train—never sold
            or shared with ad networks. Export a full portable JSON backup anytime from Settings.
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
