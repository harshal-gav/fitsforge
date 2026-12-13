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
  title: 'Terms of Service',
  description:
    'Terms governing the use of FitsForge fitness calculators, food databases, workout plans, and Pro subscriptions.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Terms of Service', path: '/terms' },
        ])}
      />
      <MarketingHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-12 sm:px-6">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Terms of Service</h1>
          <p className="mt-2 text-xs text-ink-muted">Effective date: December 13, 2026</p>
        </div>

        <Card padding="lg" className="space-y-5 text-sm leading-relaxed text-ink-muted">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">1. Acceptance &amp; Eligibility</h2>
            <p>
              By accessing or creating an account on {BRAND_CONFIG.name} ({BRAND_CONFIG.url}), you
              agree to these Terms of Service and our{' '}
              <Link href="/privacy" className="font-semibold text-accent-600 underline">
                Privacy Policy
              </Link>
              . You are responsible for safeguarding your login credentials and for backing up any
              local browser logs via Settings &rarr; Export Data (JSON).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">
              2. Informational Fitness &amp; Nutrition Content
            </h2>
            <p>
              {BRAND_CONFIG.disclaimer} Automated BMR/TDEE targets, workout splits, meal
              suggestions, and AI Coach responses are general educational tools and do not diagnose,
              treat, or prevent medical conditions. Always verify ingredient labels when managing
              severe food allergies or medical diets. Read our{' '}
              <Link href="/medical-disclaimer" className="font-semibold text-accent-600 underline">
                Medical Disclaimer
              </Link>{' '}
              for full details.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">3. Subscriptions &amp; Billing</h2>
            <p>
              {BRAND_CONFIG.name} offers a permanent Free tier ({BRAND_CONFIG.pricing.free.label})
              and an optional Pro Monthly subscription ({BRAND_CONFIG.pricing.pro.label} USD/month)
              processed via Dodo Payments. Subscriptions renew monthly until cancelled in the Dodo
              customer portal, subject to our{' '}
              <Link href="/refund-policy" className="font-semibold text-accent-600 underline">
                Refund Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-ink">4. Acceptable Use &amp; Support</h2>
            <p>
              You agree not to abuse API routes, attempt unauthorized access to other accounts, or
              scrape and redistribute datasets in bad faith. Questions about these terms can be
              directed to{' '}
              <a
                href={`mailto:${BRAND_CONFIG.supportEmail}`}
                className="font-semibold text-accent-600 underline"
              >
                {BRAND_CONFIG.supportEmail}
              </a>
              .
            </p>
          </section>
        </Card>
      </main>
      <MarketingFooter />
    </div>
  );
}
