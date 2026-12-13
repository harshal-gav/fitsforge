'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Dumbbell, Menu, X } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { AUTH_COOKIE_NAME } from '@/lib/utils/cookies';
import { ThemeToggle } from './ThemeProvider';

const NAV_LINKS = [
  { href: '/calculators', label: 'Calculators' },
  { href: '/foods', label: 'Foods' },
  { href: '/exercises', label: 'Exercises' },
  { href: '/guides', label: 'Guides' },
  { href: '/pricing', label: 'Pricing' },
];

export function MarketingHeader() {
  const [signedIn, setSignedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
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
                className="hidden h-9 items-center justify-center rounded-xl px-3.5 text-sm font-semibold text-ink transition hover:bg-surface-muted sm:inline-flex"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-accent-600 px-3.5 text-sm font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 sm:px-4"
              >
                Get Started
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-card text-ink-muted transition hover:bg-surface-muted hover:text-ink md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-4 py-3 md:hidden"
        >
          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            {!signedIn && (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                Log in
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
