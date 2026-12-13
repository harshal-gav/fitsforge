import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Mail } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact Support & Data Corrections',
  description:
    'Get in touch with FitsForge support for billing questions, food database corrections, or account assistance.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ])}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-ink">Contact {BRAND_CONFIG.name}</h1>

        <Card padding="lg" className="space-y-5 text-sm leading-relaxed text-ink-muted">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">Email Support</h2>
              <p className="mt-1">
                Reach us directly at{' '}
                <a
                  href={`mailto:${BRAND_CONFIG.supportEmail}`}
                  className="font-semibold text-accent-600 underline dark:text-accent-400"
                >
                  {BRAND_CONFIG.supportEmail}
                </a>{' '}
                for account help, billing inquiries, or nutrition data feedback.
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h2 className="text-base font-bold text-ink">Manage Billing Self-Serve</h2>
            <p className="mt-1">
              Pro subscribers can update payment methods or download invoices via the billing portal
              in{' '}
              <Link href="/settings" className="font-semibold text-accent-600 underline">
                Settings
              </Link>
              , or cancel recurring renewals anytime on our{' '}
              <Link href="/refund-policy" className="font-semibold text-accent-600 underline">
                Refund &amp; Cancellation Policy
              </Link>{' '}
              page.
            </p>
          </div>
        </Card>
      </main>

      <MarketingFooter />
    </div>
  );
}
