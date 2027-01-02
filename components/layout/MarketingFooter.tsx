'use client';

import React from 'react';
import Link from 'next/link';
import { Dumbbell } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { openConsentPreferences } from '@/lib/analytics/ga';

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-surface-card">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-5">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950">
                <Dumbbell className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-ink">{BRAND_CONFIG.name}</span>
            </div>
            <p className="mt-3 max-w-md text-sm text-ink-muted">{BRAND_CONFIG.tagline}</p>
            <p className="mt-4 rounded-xl border border-border bg-surface-muted/60 px-3.5 py-2.5 text-xs text-ink-muted">
              {BRAND_CONFIG.disclaimer}
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Tools &amp; Databases
            </p>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/calculators" className="hover:text-ink">
                  Free Calculators
                </Link>
              </li>
              <li>
                <Link href="/foods" className="hover:text-ink">
                  327 Food Profiles
                </Link>
              </li>
              <li>
                <Link href="/exercises" className="hover:text-ink">
                  162 Exercise Guides
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-ink">
                  Fitness Guides
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-ink">
                  Health &amp; Fitness Blog
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-ink">
                  App Comparisons
                </Link>
              </li>
              <li>
                <Link href="/use-cases" className="hover:text-ink">
                  Use Cases
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-ink">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Company</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/about" className="hover:text-ink">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/authors" className="hover:text-ink">
                  Editorial Team
                </Link>
              </li>
              <li>
                <Link href="/editorial-policy" className="hover:text-ink">
                  Data &amp; Methodology
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-ink">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/calculators/tdee" className="hover:text-ink">
                  TDEE Calculator
                </Link>
              </li>
              <li>
                <Link href="/calculators/macro" className="hover:text-ink">
                  Macro Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Legal</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/privacy" className="hover:text-ink">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-ink">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-ink">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/medical-disclaimer" className="hover:text-ink">
                  Medical Disclaimer
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openConsentPreferences}
                  className="text-left hover:text-ink"
                >
                  Analytics Preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {BRAND_CONFIG.legalEntity}. All rights reserved.
          </p>
          <p>Built for Everyone Worldwide · Metric &amp; Imperial Ready</p>
        </div>
      </div>
    </footer>
  );
}
