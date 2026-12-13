'use client';

import React from 'react';
import Link from 'next/link';
import { Dumbbell } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { ThemeToggle } from './ThemeProvider';
import { useAuth } from '@/hooks/useAuth';

export function MarketingHeader() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-600 text-white shadow-soft dark:bg-accent-500 dark:text-slate-950">
            <Dumbbell className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-ink">
            {BRAND_CONFIG.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-ink-muted md:flex">
          <Link href="/#features" className="transition hover:text-ink">
            Features
          </Link>
          <Link href="/#how-it-works" className="transition hover:text-ink">
            How it works
          </Link>
          <Link href="/pricing" className="transition hover:text-ink">
            Pricing
          </Link>
          <Link href="/#faq" className="transition hover:text-ink">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center justify-center rounded-xl bg-accent-600 px-4 text-sm font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
            >
              Open App
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-xl px-3.5 text-sm font-semibold text-ink transition hover:bg-surface-muted"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-accent-600 px-4 text-sm font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
