import React from 'react';
import type { Metadata } from 'next';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { BRAND_CONFIG } from '@/lib/config/brand';

export const metadata: Metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <MarketingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold text-ink">Privacy Policy</h1>
        <p className="mt-2 text-xs text-ink-muted">
          Last updated: December 2026 · Placeholder Policy
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-ink-muted">
          <p>
            {BRAND_CONFIG.legalEntity} (&ldquo;{BRAND_CONFIG.name}&rdquo;) is designed with a
            local-first architecture. Your fitness profile, food diary, workout logs, body
            measurements, and progress photos are stored strictly on your own device using browser
            IndexedDB / localStorage and are never uploaded to our servers unless you explicitly
            send a summary snippet to the optional Pro AI Coach.
          </p>
          <p>
            When you create an account, Firebase Authentication processes your email address and
            unique user identifier (UID). Subscription billing status is stored in Cloud Firestore
            at <code className="font-mono">users/&#123;uid&#125;/subscription/current</code>.
          </p>
          <p>
            Payment details are collected and processed directly by Dodo Payments;{' '}
            {BRAND_CONFIG.name} never stores credit card numbers. You can export or wipe all local
            fitness data and delete your account anytime from Settings.
          </p>
          <p className="rounded-xl border border-border bg-surface-card p-3.5 text-xs">
            {BRAND_CONFIG.disclaimer}
          </p>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
