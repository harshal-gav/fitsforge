import React from 'react';
import type { Metadata } from 'next';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { BRAND_CONFIG } from '@/lib/config/brand';

export const metadata: Metadata = {
  title: 'Terms of Service',
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-ink">Terms of Service</h1>
        <p className="mt-2 text-xs text-ink-muted">
          Last updated: December 2026 · Placeholder Terms
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-ink-muted">
          <p>
            By accessing or using {BRAND_CONFIG.name}, you agree to these placeholder Terms of
            Service. You are responsible for maintaining the security of your login credentials and
            evaluating whether any workout or nutrition plan fits your personal health
            circumstances.
          </p>
          <p>
            <strong>Health Disclaimer:</strong> {BRAND_CONFIG.disclaimer} Always consult a qualified
            physician or registered dietitian before starting an intensive training or
            calorie-deficit program.
          </p>
          <p>
            Pro subscriptions renew monthly at {BRAND_CONFIG.pricing.pro.label}/month USD via Dodo
            Payments until cancelled through the customer portal.
          </p>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
