'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Crown, Dumbbell, Menu, X } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { AUTH_COOKIE_NAME, clearClientSessionCookies } from '@/lib/utils/cookies';
import { cn } from '@/lib/utils/cn';
import { ThemeToggle } from './ThemeProvider';

const NAV_LINKS = [
  { href: '/calculators', label: 'Calculators' },
  { href: '/foods', label: 'Foods' },
  { href: '/exercises', label: 'Exercises' },
  { href: '/blog', label: 'Blog' },
  { href: '/guides', label: 'Guides' },
  { href: '/pricing', label: 'Pricing' },
];

export function MarketingHeader() {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const hasSessionCookie = document.cookie
      .split('; ')
      .some((c) => c === `${AUTH_COOKIE_NAME}=1`);
    if (!hasSessionCookie) {
      setSignedIn(false);
      return;
    }

    setSignedIn(true);
    let cancelled = false;
    let unsub: (() => void) | undefined;

    // Lazy-load Firebase Auth only when a session cookie exists so anonymous visitors avoid SDK JS
    void Promise.all([import('firebase/auth'), import('@/lib/firebase/client')]).then(
      ([{ onAuthStateChanged }, { getFirebaseAuth }]) => {
        if (cancelled) return;
        const auth = getFirebaseAuth();
        if (!auth) return;
        unsub = onAuthStateChanged(auth, (firebaseUser) => {
          if (firebaseUser) {
            setSignedIn(true);
          } else {
            clearClientSessionCookies();
            setSignedIn(false);
          }
        });
      },
    );

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, []);

  const isActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-600 text-white shadow-soft dark:bg-accent-500 dark:text-slate-950 sm:h-9 sm:w-9">
            <Dumbbell className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <span className="truncate text-base font-extrabold tracking-tight text-ink sm:text-lg">
            {BRAND_CONFIG.name}
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 text-sm font-medium md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            const isPricing = link.href === '/pricing';
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 transition',
                  active
                    ? 'bg-accent-500/15 font-semibold text-accent-700 dark:text-accent-300'
                    : isPricing
                      ? 'font-semibold text-accent-600 hover:bg-accent-500/10 dark:text-accent-400'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
                )}
              >
                {isPricing && <Crown className="h-3.5 w-3.5" />}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          {signedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-accent-600 px-3 text-xs font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 sm:px-4 sm:text-sm"
            >
              <span>Open App</span>
              <ArrowRight className="hidden h-3.5 w-3.5 sm:inline" />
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
                className="inline-flex h-9 items-center justify-center rounded-xl bg-accent-600 px-3 text-xs font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 sm:px-4 sm:text-sm"
              >
                Sign up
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
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-xl px-3 py-2',
                    active
                      ? 'bg-accent-500/15 font-semibold text-accent-700 dark:text-accent-300'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
                  )}
                >
                  {link.href === '/pricing' && <Crown className="h-3.5 w-3.5 text-accent-500" />}
                  {link.label}
                </Link>
              );
            })}
            {signedIn ? (
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="col-span-2 rounded-xl bg-accent-500/15 px-3 py-2 text-center font-semibold text-accent-700 dark:text-accent-300"
              >
                Open App →
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl border border-border px-3 py-2 text-center font-semibold text-ink hover:bg-surface-muted"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-accent-600 px-3 py-2 text-center font-semibold text-white dark:bg-accent-500 dark:text-slate-950"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
