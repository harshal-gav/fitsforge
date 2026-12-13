import React from 'react';
import Link from 'next/link';
import { Dumbbell } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-surface-card">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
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
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">Product</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>
                <Link href="/pricing" className="hover:text-ink">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-ink">
                  Start Free
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-ink">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">Legal</h4>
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
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {BRAND_CONFIG.legalEntity}. All rights reserved.
          </p>
          <p>Built for US, UK, Europe & India · Metric & Imperial Ready</p>
        </div>
      </div>
    </footer>
  );
}
