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
  title: 'Refund & Cancellation Policy',
  description:
    'Cancel FitsForge Pro anytime with zero penalty, keep access until period end, or request a 7-day billing issue review.',
  path: '/refund-policy',
});

export default function RefundPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Refund Policy', path: '/refund-policy' },
        ])}
      />
      <MarketingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Refund &amp; Cancellation Policy</h1>
          <p className="mt-2 text-xs text-ink-muted">Effective date: December 13, 2026</p>
        </div>

        <Card padding="lg" className="space-y-5 text-sm leading-relaxed text-ink-muted">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">1. Cancel Anytime Self-Serve</h2>
            <p>
              You can cancel your {BRAND_CONFIG.name} Pro subscription (
              {BRAND_CONFIG.pricing.pro.label}
              /month USD) anytime in two clicks via the Dodo Payments Customer Portal from{' '}
              <Link href="/settings" className="font-semibold text-accent-600 underline">
                Settings
              </Link>{' '}
              or{' '}
              <Link href="/pricing" className="font-semibold text-accent-600 underline">
                Pricing
              </Link>
              . You retain full Pro access through the end of your current paid billing period, and
              your local browser fitness logs remain intact when your account returns to Free.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">2. 7-Day Refund Review</h2>
            <p>
              If an accidental duplicate charge occurred or you experienced an unresolved technical
              issue within 7 days of an initial Pro payment, email{' '}
              <a
                href={`mailto:${BRAND_CONFIG.supportEmail}`}
                className="font-semibold text-accent-600 underline"
              >
                {BRAND_CONFIG.supportEmail}
              </a>{' '}
              with your account email address and Dodo Payments receipt ID for priority review.
            </p>
          </section>
        </Card>
      </main>
      <MarketingFooter />
    </div>
  );
}
