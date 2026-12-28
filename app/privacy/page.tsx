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
  title: 'Privacy Policy — Account Privacy',
  description:
    'Read how FitsForge keeps fitness logs, meal plans, and check-in photos strictly private per user account without data selling or ad trackers.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ])}
      />
      <MarketingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Privacy Policy</h1>
          <p className="mt-2 text-xs text-ink-muted">Effective date: December 13, 2026</p>
        </div>

        <Card padding="lg" className="space-y-5 text-sm leading-relaxed text-ink-muted">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              1. Private Account-Synced Health Data Storage
            </h2>
            <p>
              {BRAND_CONFIG.legalEntity} (&ldquo;{BRAND_CONFIG.name}&rdquo;) computes workout
              splits, BMR/TDEE calories, and meal plans inside your browser and stores your profile
              metrics, food diary, workout logs, body measurements, and progress photos privately
              under your Firebase user account in Google Cloud Firestore (
              <code className="font-mono text-xs">users/&#123;uid&#125;</code> and its private
              subcollections) so your data auto-populates whenever you sign in on another device.
              Health logs are never sold to data brokers or shared with advertising networks.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              2. Authentication, Security Rules &amp; Billing
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Authentication:</strong> Firebase Authentication processes your sign-in
                email and unique user identifier (UID).
              </li>
              <li>
                <strong>Strict Per-User Access:</strong> Firestore security rules restrict profile,
                fitness, nutrition, and progress records so only your signed-in UID can read or
                write them.
              </li>
              <li>
                <strong>Subscriptions:</strong> Your billing tier is stored at{' '}
                <code className="font-mono text-xs">users/&#123;uid&#125;/subscription</code>{' '}
                (written solely by verified server webhooks). Card details are processed directly by
                Dodo Payments and never touch our servers.
              </li>
              <li>
                <strong>Zero Third-Party AI or Ad Sharing:</strong> Workout sets, food entries, body
                measurements, and progress photos are never sent to external LLMs or ad servers.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              3. Privacy-Respecting Analytics &amp; Consent
            </h2>
            <p>
              {BRAND_CONFIG.name} uses cookie-less Vercel Web Analytics for aggregate page-view
              counts, first-party preferences (
              <code className="font-mono text-xs">fitsforge_theme</code>,{' '}
              <code className="font-mono text-xs">fitsforge_analytics_consent</code>), and optional
              Google Analytics (GA4 via Firebase Analytics) strictly after you opt in via our
              consent banner. Advertising personalization (
              <code className="font-mono text-xs">ad_storage</code>,{' '}
              <code className="font-mono text-xs">ad_personalization</code>) remains denied at all
              times. You may withdraw or update analytics consent anytime from the footer banner
              toggle.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">4. Global Privacy &amp; Data Rights</h2>
            <p>
              Wherever you use {BRAND_CONFIG.name} around the world—including rights under GDPR, UK
              GDPR, CCPA/CPRA, DPDP, or other local data-protection frameworks—you can export a
              portable JSON copy of all cloud data,
              clear your stored logs, or permanently delete your Firebase account and Firestore data
              anytime inside{' '}
              <Link
                href="/settings"
                rel="nofollow"
                className="font-semibold text-accent-600 underline"
              >
                Settings
              </Link>
              , or email{' '}
              <a
                href={`mailto:${BRAND_CONFIG.supportEmail}`}
                className="font-semibold text-accent-600 underline"
              >
                {BRAND_CONFIG.supportEmail}
              </a>
              .
            </p>
          </section>

          <p className="rounded-xl border border-border bg-surface-muted/50 p-3.5 text-xs">
            {BRAND_CONFIG.disclaimer} See our{' '}
            <Link href="/medical-disclaimer" className="font-semibold text-ink underline">
              full Medical Disclaimer
            </Link>
            .
          </p>
        </Card>
      </main>
      <MarketingFooter />
    </div>
  );
}
