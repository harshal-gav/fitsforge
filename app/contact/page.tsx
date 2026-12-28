import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { CreditCard, Database, Mail, ShieldCheck } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, buildContactPageJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact FitsForge Support & Corrections',
  description:
    'Contact FitsForge support at fitsforgesupport@gmail.com for Pro subscription billing, account help, privacy inquiries, or food and exercise data corrections.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildContactPageJsonLd(),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Contact {BRAND_CONFIG.name} Support</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Get help with your account, Pro membership billing, privacy requests, or nutrition and
            exercise database accuracy.
          </p>
        </div>

        <Card padding="lg" className="space-y-6 text-sm leading-relaxed text-ink-muted">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">Direct Email Support</h2>
              <p className="mt-1">
                Email{' '}
                <a
                  href={`mailto:${BRAND_CONFIG.supportEmail}`}
                  className="font-semibold text-accent-600 underline dark:text-accent-400"
                >
                  {BRAND_CONFIG.supportEmail}
                </a>{' '}
                for account assistance, billing questions, or database corrections. When writing
                about a Pro subscription, please include your sign-in email and Dodo Payments
                receipt ID.
              </p>
            </div>
          </div>

          <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4 text-xs">
              <CreditCard className="mb-2 h-4 w-4 text-accent-500" />
              <h2 className="font-bold text-ink">Billing &amp; Cancellations</h2>
              <p className="mt-1">
                Manage or cancel recurring Pro ($9.99/mo) renewals directly on our{' '}
                <Link href="/refund-policy" className="font-semibold text-accent-600 underline">
                  Cancellation Policy
                </Link>{' '}
                page.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface-muted/40 p-4 text-xs">
              <Database className="mb-2 h-4 w-4 text-accent-500" />
              <h2 className="font-bold text-ink">Nutrition &amp; Form Corrections</h2>
              <p className="mt-1">
                Spotted a serving size, macro, or allergen discrepancy? Reference our{' '}
                <Link href="/editorial-policy" className="font-semibold text-accent-600 underline">
                  Data Methodology
                </Link>{' '}
                and email the food or exercise name.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface-muted/40 p-4 text-xs">
              <ShieldCheck className="mb-2 h-4 w-4 text-accent-500" />
              <h2 className="font-bold text-ink">Privacy &amp; Data Exports</h2>
              <p className="mt-1">
                Review how your logs stay private or request data deletion under our{' '}
                <Link href="/privacy" className="font-semibold text-accent-600 underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </Card>
      </main>

      <MarketingFooter />
    </div>
  );
}
