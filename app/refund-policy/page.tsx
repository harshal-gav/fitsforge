import React from 'react';
import type { Metadata } from 'next';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { BRAND_CONFIG } from '@/lib/config/brand';

export const metadata: Metadata = {
  title: 'Refund Policy',
};

export default function RefundPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-ink">Refund Policy</h1>
        <p className="mt-2 text-xs text-ink-muted">
          Last updated: December 2026 · Placeholder Policy
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-ink-muted">
          <p>
            You may cancel your {BRAND_CONFIG.name} Pro subscription at any time from the Settings
            or Pricing page via the Dodo Payments customer portal. Upon cancellation, you retain
            full Pro access through the end of your current billing period and will not be billed
            again.
          </p>
          <p>
            If you believe a charge occurred in error or experienced a technical issue within 7 days
            of your initial Pro payment, contact{' '}
            <span className="font-semibold text-ink">{BRAND_CONFIG.supportEmail}</span> with your
            account email and Dodo receipt ID for review.
          </p>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
