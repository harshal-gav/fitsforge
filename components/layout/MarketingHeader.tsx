'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Dumbbell } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { AUTH_COOKIE_NAME } from '@/lib/utils/cookies';
import { ThemeToggle } from './ThemeProvider';

export function MarketingHeader() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    setSignedIn(document.cookie.split('; ').some((c) => c === `${AUTH_COOKIE_NAME}=1`));
  }, []);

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

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 text-sm font-medium text-ink-muted md:flex"
        >
          <Link href="/calculators" className="transition hover:text-ink">
            Calculators
          </Link>
          <Link href="/foods" className="transition hover:text-ink">
            Foods
          </Link>
          <Link href="/exercises" className="transition hover:text-ink">
            Exercises
          </Link>
          <Link href="/guides" className="transition hover:text-ink">
            Guides
          </Link>
          <Link href="/pricing" className="transition hover:text-ink">
            Pricing
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {signedIn ? (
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
