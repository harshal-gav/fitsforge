'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  Crown,
  Dumbbell,
  FileText,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Settings,
  TrendingUp,
  Utensils,
  X,
} from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useUnits } from '@/hooks/useUnits';
import { useAppStore } from '@/store/useAppStore';
import { PlanBadge } from '@/components/subscription/PlanBadge';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';
import { UnitToggle } from '@/components/ui/UnitToggle';
import { ThemeToggle } from './ThemeProvider';
import { cn } from '@/lib/utils/cn';

const CORE_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/workouts', label: 'Workouts', icon: Dumbbell },
  { href: '/nutrition', label: 'Nutrition', icon: Utensils, matchPrefixes: ['/nutrition'] },
  {
    href: '/progress',
    label: 'Progress',
    icon: TrendingUp,
    matchPrefixes: ['/progress', '/reports'],
  },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const QUICK_SUB_LINKS = [
  { href: '/nutrition/meal-plan', label: '7-Day Meal Plan', icon: CalendarDays },
  { href: '/reports', label: 'Weekly Reports', icon: BarChart3 },
];

const FREE_TOOLS_NAV = [
  { href: '/calculators', label: 'Calculators', icon: Calculator },
  { href: '/foods', label: 'Food Lookup', icon: Utensils },
  { href: '/exercises', label: 'Exercise Guides', icon: BookOpen },
  { href: '/guides', label: 'Fitness Guides', icon: FileText },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { plan } = useSubscription();
  const { unitSystem, setUnitSystem } = useUnits();
  const profile = useAppStore((s) => s.bundle.profile);
  const [moreOpen, setMoreOpen] = useState(false);

  const isNavActive = (item: { href: string; matchPrefixes?: string[] }) => {
    if (item.matchPrefixes) {
      return item.matchPrefixes.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
      );
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const handleLogout = async () => {
    await signOut();
    router.replace('/login');
  };

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-border bg-surface-card lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link
            href="/"
            title="Go to Home page"
            aria-label="FitsForge Home"
            className="flex items-center gap-2.5 transition hover:opacity-85"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-600 text-white shadow-soft dark:bg-accent-500 dark:text-slate-950">
              <Flame className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-ink">
              {BRAND_CONFIG.name}
            </span>
          </Link>
          <PlanBadge />
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {/* 5 Simple Core App Areas */}
          <div className="space-y-1">
            {CORE_NAV.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                    active
                      ? 'bg-accent-500/15 font-semibold text-accent-700 dark:text-accent-300'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Direct Shortcuts to Meal Plan & Reports */}
          <div className="border-t border-border pt-4">
            <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Shortcuts
            </p>
            <div className="space-y-1">
              {QUICK_SUB_LINKS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition',
                      active
                        ? 'bg-accent-500/15 font-semibold text-accent-700 dark:text-accent-300'
                        : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Free Public Reference Tools */}
          <div className="border-t border-border pt-4">
            <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Free Tools
            </p>
            <div className="space-y-1">
              {FREE_TOOLS_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-ink-muted transition hover:bg-surface-muted hover:text-ink"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="space-y-3 border-t border-border p-4">
          {plan === 'free' && (
            <Link
              href="/pricing"
              className="block rounded-xl bg-gradient-to-r from-accent-600 to-teal-600 p-3 text-white shadow-soft transition hover:opacity-95 dark:from-accent-500 dark:to-teal-500 dark:text-slate-950"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Crown className="h-3.5 w-3.5" />
                  Unlock Pro
                </span>
                <span>{BRAND_CONFIG.pricing.pro.label}/mo</span>
              </div>
              <LocalCurrencyPrice variant="pill" className="block" />
              <p className="mt-1 text-[11px] opacity-90">
                Custom workouts, 7-day meals &amp; daily tracking
              </p>
            </Link>
          )}

          <div className="flex items-center justify-between gap-2">
            {plan === 'pro' ? (
              <UnitToggle value={unitSystem} onChange={setUnitSystem} />
            ) : (
              <Link
                href="/pricing"
                className="text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                See Free vs Pro →
              </Link>
            )}
            <ThemeToggle />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-surface-muted/70 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">
                {profile?.displayName ?? user?.displayName ?? 'Member'}
              </p>
              <p className="truncate text-[11px] text-ink-muted">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-card hover:text-ink"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-surface-card/90 px-3 backdrop-blur-md sm:px-4 lg:hidden">
          <Link
            href="/"
            title="Go to Home page"
            aria-label="FitsForge Home"
            className="flex min-w-0 items-center gap-2 transition hover:opacity-85"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950">
              <Flame className="h-4 w-4" />
            </div>
            <span className="truncate font-extrabold text-ink">{BRAND_CONFIG.name}</span>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {plan === 'free' ? (
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1 rounded-pill bg-accent-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-soft dark:bg-accent-500 dark:text-slate-950"
              >
                <Crown className="h-3 w-3" />
                Pro · $9.99
              </Link>
            ) : (
              <PlanBadge />
            )}
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-ink"
            >
              {moreOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {moreOpen && (
          <div className="no-print fixed inset-0 top-14 z-40 overflow-y-auto bg-surface p-4 pb-24 lg:hidden">
            {plan === 'free' && (
              <Link
                href="/pricing"
                onClick={() => setMoreOpen(false)}
                className="mb-4 block rounded-2xl bg-gradient-to-r from-accent-600 to-teal-600 p-4 text-white shadow-soft dark:from-accent-500 dark:to-teal-500 dark:text-slate-950"
              >
                <div className="flex items-center justify-between text-sm font-extrabold">
                  <span className="inline-flex items-center gap-1.5">
                    <Crown className="h-4 w-4" />
                    Unlock FitsForge Pro
                  </span>
                  <span>
                    {BRAND_CONFIG.pricing.pro.label}/mo
                    <LocalCurrencyPrice className="text-xs" />
                  </span>
                </div>
                <p className="mt-1 text-xs opacity-90">
                  Custom workouts, 7-day meal plans, daily food &amp; weight tracking — 100% ad-free.
                </p>
              </Link>
            )}

            <div className="space-y-1">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                App Sections
              </p>
              {[...CORE_NAV, ...QUICK_SUB_LINKS].map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium',
                      active
                        ? 'bg-accent-500/15 font-semibold text-accent-700 dark:text-accent-300'
                        : 'text-ink-muted hover:bg-surface-muted',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-5 space-y-1 border-t border-border pt-4">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Free Tools
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {FREE_TOOLS_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className="flex items-center gap-2 rounded-xl border border-border bg-surface-card px-3 py-2.5 text-xs font-semibold text-ink-muted hover:text-ink"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-accent-500" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              {plan === 'pro' && <UnitToggle value={unitSystem} onChange={setUnitSystem} />}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-sm font-semibold text-rose-600"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 sm:px-6 lg:py-8 lg:pb-10">
          {children}
          <p className="mt-12 border-t border-border pt-4 text-center text-xs text-ink-muted">
            {BRAND_CONFIG.disclaimer}
          </p>
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile navigation"
          className="no-print fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-border bg-surface-card/95 px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
        >
          {CORE_NAV.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-1 flex-col items-center gap-0.5 px-1 py-1 text-[11px] font-medium',
                  active ? 'text-accent-600 dark:text-accent-400' : 'text-ink-muted',
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className="flex flex-1 flex-col items-center gap-0.5 px-1 py-1 text-[11px] font-medium text-ink-muted"
          >
            <MoreHorizontal className="h-5 w-5" />
            <span>More</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
