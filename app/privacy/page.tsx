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
  title: 'Privacy Policy — Local-First Storage',
  description:
    'Read how FitsForge keeps fitness logs, nutrition diaries, and progress photos local in browser IndexedDB without selling your health data.',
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
            <h2 className="text-lg font-bold text-ink">1. Local-First Health Data Storage</h2>
            <p>
              {BRAND_CONFIG.legalEntity} (&ldquo;{BRAND_CONFIG.name}&rdquo;) runs core workout,
              calorie, meal-plan, and body-tracking logic directly inside your web browser. Your
              profile metrics, food diary, workout logs, body measurements, and progress photos are
              stored locally in browser IndexedDB / localStorage and are never uploaded to
              advertising brokers or sold to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              2. Account, Subscription &amp; Optional AI Processing
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Authentication:</strong> Firebase Authentication processes your sign-in
                email and unique user identifier (UID).
              </li>
              <li>
                <strong>Subscriptions:</strong> Cloud Firestore stores only your subscription status
                at <code className="font-mono text-xs">users/&#123;uid&#125;/subscription</code>.
                Card details are processed directly by Dodo Payments and never touch our servers.
              </li>
              <li>
                <strong>Optional Pro AI Coach:</strong> Only when you actively send a prompt does
                your browser transmit that prompt and a short summary of your calorie/macro targets
                to <code className="font-mono text-xs">/api/assistant</code>. Progress photos are
                never uploaded.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              3. Privacy-Respecting Analytics &amp; Consent
            </h2>
            <p>
              {BRAND_CONFIG.name} uses first-party preferences (
              <code className="font-mono text-xs">fitsforge_theme</code>,{' '}
              <code className="font-mono text-xs">fitsforge_analytics_consent</code>) and optional
              Google Analytics (GA4 via Firebase Analytics) strictly after you opt in via our
              consent banner. Advertising personalization (
              <code className="font-mono text-xs">ad_storage</code>,{' '}
              <code className="font-mono text-xs">ad_personalization</code>) remains denied at all
              times. You may withdraw or update analytics consent anytime from the footer banner
              toggle.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              4. Regional Rights (US, UK, EU &amp; India)
            </h2>
            <p>
              Regardless of whether you use {BRAND_CONFIG.name} under GDPR / UK GDPR, CCPA/CPRA, or
              India&apos;s DPDP framework, you can export a portable JSON copy of all local data,
              wipe browser logs, or permanently delete your account anytime inside{' '}
              <Link href="/settings" className="font-semibold text-accent-600 underline">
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
