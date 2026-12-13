'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  CreditCard,
  Crown,
  Dumbbell,
  FileText,
  Flame,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Settings,
  ShieldCheck,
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
import { UnitToggle } from '@/components/ui/UnitToggle';
import { ThemeToggle } from './ThemeProvider';
import { cn } from '@/lib/utils/cn';

const PRIMARY_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/workouts', label: 'Workouts', icon: Dumbbell },
  { href: '/nutrition', label: 'Nutrition', icon: Utensils },
  { href: '/progress', label: 'Progress', icon: TrendingUp },
];

const SECONDARY_NAV = [
  { href: '/nutrition/meal-plan', label: 'Meal Plan', icon: CalendarDays },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const WEBSITE_NAV = [
  { href: '/', label: 'Home Page', icon: Home },
  { href: '/calculators', label: 'Calculators', icon: Calculator },
  { href: '/foods', label: 'Foods DB', icon: Utensils },
  { href: '/exercises', label: 'Exercises', icon: BookOpen },
  { href: '/guides', label: 'Guides', icon: FileText },
  { href: '/pricing', label: 'Pricing', icon: CreditCard },
  { href: '/refund-policy', label: 'Cancel / Refund', icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { plan } = useSubscription();
  const { unitSystem, setUnitSystem } = useUnits();
  const profile = useAppStore((s) => s.bundle.profile);
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/' || href === '/nutrition') {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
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
          <div className="space-y-1">
            {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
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

          <div className="border-t border-border pt-4">
            <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Website &amp; Billing
            </p>
            <div className="space-y-1">
              {WEBSITE_NAV.map((item) => {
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
              className="flex items-center justify-between rounded-xl bg-accent-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
            >
              <span className="inline-flex items-center gap-1.5">
                <Crown className="h-3.5 w-3.5" />
                Upgrade to Pro
              </span>
              <span>{BRAND_CONFIG.pricing.pro.label}/mo</span>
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
                Compare Free vs Pro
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
            <Link
              href="/"
              aria-label="Go to Home page"
              title="Back to Home page"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-card text-ink-muted transition hover:bg-surface-muted hover:text-ink"
            >
              <Home className="h-4 w-4" />
            </Link>
            <PlanBadge />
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

        {/* Mobile Drawer for Workspace & Website Routes */}
        {moreOpen && (
          <div className="no-print fixed inset-0 top-14 z-40 overflow-y-auto bg-surface p-4 pb-24 lg:hidden">
            <div className="space-y-1">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                App Workspace
              </p>
              {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium',
                      isActive(item.href)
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
                Website &amp; Resources
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {WEBSITE_NAV.map((item) => {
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
              {plan === 'free' && (
                <Link
                  href="/pricing"
                  onClick={() => setMoreOpen(false)}
                  className="flex w-full items-center justify-between rounded-xl bg-accent-600 px-4 py-2.5 text-xs font-bold text-white dark:bg-accent-500 dark:text-slate-950"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Crown className="h-3.5 w-3.5" />
                    Unlock Pro Membership
                  </span>
                  <span>{BRAND_CONFIG.pricing.pro.label} USD/mo</span>
                </Link>
              )}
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
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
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
