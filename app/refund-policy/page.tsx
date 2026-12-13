import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { CancelSubscriptionSection } from '@/components/subscription/CancelSubscriptionSection';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: 'Refund & Cancellation Policy',
  description:
    'Cancel your FitsForge Pro subscription anytime with zero cancellation fees and keep Pro access through the end of your current paid cycle.',
  path: '/refund-policy',
});

export default function RefundPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Refund & Cancellation Policy', path: '/refund-policy' },
        ])}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-10 sm:px-6 sm:py-12">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="mt-2 text-xs text-ink-muted">Effective date: December 13, 2026</p>
        </div>

        {/* Dedicated Subscription Cancellation Module */}
        <CancelSubscriptionSection />

        <Card padding="lg" className="space-y-5 text-sm leading-relaxed text-ink-muted">
          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-ink">1. Subscription Cancellation Terms</h2>
            <ul className="space-y-2 text-sm text-ink-muted">
              {[
                `Cancel your ${BRAND_CONFIG.name} Pro (${BRAND_CONFIG.pricing.pro.label}/month USD) subscription anytime above with immediate confirmation and zero penalties.`,
                'When cancelled, automatic renewal stops immediately while all Pro workout, macro, meal plan, progress chart, and weekly report features remain unlocked through the end of your paid billing period.',
                'Once your paid cycle ends, your account reverts to Free cleanly while your local workouts, food logs, meal plans, and body progress stay intact in your browser.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-2 border-t border-border pt-4">
            <h2 className="text-lg font-bold text-ink">2. Billing Policy &amp; Support</h2>
            <p>
              Subscription charges already processed for a started billing period are final and
              non-refundable. To avoid being billed for the next cycle, cancel before your renewal
              date using the cancellation module above.
            </p>
            <p>
              If you notice a duplicate charge or unexpected billing discrepancy, email{' '}
              <a
                href={`mailto:${BRAND_CONFIG.supportEmail}`}
                className="font-semibold text-accent-600 underline dark:text-accent-400"
              >
                {BRAND_CONFIG.supportEmail}
              </a>{' '}
              with your account email address and Dodo Payments receipt ID for review.
            </p>
          </section>
        </Card>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/pricing"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface-card px-4 text-sm font-semibold text-ink transition hover:bg-surface-muted"
          >
            View Pricing
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent-600 px-4 text-sm font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
          >
            Open App
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center px-3 text-sm font-medium text-ink-muted hover:text-ink"
          >
            Back to Home
          </Link>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
