import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, Check, Crown, ShieldCheck, X } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { CONVERSION_PLAYBOOKS, type ConversionAngle } from '@/lib/blog/schema';
import { Card } from '@/components/ui/Card';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';

export interface BlogProCtaCardProps {
  angle: ConversionAngle;
  slug?: string;
  variant?: 'inline' | 'sidebar';
}

export function BlogProCtaCard({ angle, slug, variant = 'inline' }: BlogProCtaCardProps) {
  const playbook = CONVERSION_PLAYBOOKS[angle];
  const pricingHref = slug
    ? `/pricing?from=blog&slug=${encodeURIComponent(slug)}&angle=${encodeURIComponent(angle)}`
    : `/pricing?from=blog&angle=${encodeURIComponent(angle)}`;

  if (variant === 'sidebar') {
    return (
      <Card
        padding="sm"
        className="border-2 border-accent-500/40 bg-gradient-to-b from-accent-500/10 via-surface-card to-surface-card"
      >
        <span className="inline-flex items-center gap-1 rounded-pill bg-accent-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white dark:bg-accent-500 dark:text-slate-950">
          <Crown className="h-3 w-3" />
          Pro · {BRAND_CONFIG.pricing.pro.label}/mo
        </span>
        <h3 className="mt-2.5 text-sm font-extrabold leading-snug text-ink">
          {playbook.headline}
        </h3>
        <ul className="mt-3 space-y-1.5 text-xs text-ink-muted">
          {playbook.benefits.slice(0, 3).map((item) => (
            <li key={item} className="flex items-start gap-1.5">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-600 dark:text-accent-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <Link
          href={pricingHref}
          className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-accent-600 px-3 text-xs font-bold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
        >
          Unlock Pro · {BRAND_CONFIG.pricing.pro.label}/mo
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <div className="mt-2 flex flex-col items-center gap-1 text-[11px] text-ink-muted">
          <LocalCurrencyPrice variant="pill" />
          <span>~$0.33/day · Cancel anytime</span>
        </div>
      </Card>
    );
  }

  return (
    <aside
      aria-label="FitsForge Pro upgrade"
      className="my-8 rounded-2xl border-2 border-accent-500/35 bg-gradient-to-br from-accent-500/10 via-surface-card to-teal-500/10 p-5 shadow-soft sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-pill bg-accent-600 px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-accent-500 dark:text-slate-950">
              <Crown className="h-3 w-3" />
              {playbook.badge}
              <LocalCurrencyPrice />
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
              100% ad-free · Private sync
            </span>
          </div>

          <h3 className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">
            {playbook.headline}
          </h3>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">{playbook.painPoint}</p>

          <ul className="grid gap-1.5 pt-1 text-xs text-ink sm:grid-cols-2 sm:text-sm">
            {playbook.benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-600 dark:text-accent-400" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:min-w-[230px]">
          <Link
            href={pricingHref}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-accent-600 px-5 text-sm font-bold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
          >
            {playbook.ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={playbook.secondaryHref}
            className="inline-flex h-9 items-center justify-center rounded-xl border border-border bg-surface-card px-4 text-xs font-semibold text-ink transition hover:bg-surface-muted"
          >
            {playbook.secondaryLabel}
          </Link>
          <p className="text-center text-[11px] text-ink-muted">
            ~$0.33/day · Instant unlock · Cancel anytime
          </p>
        </div>
      </div>
    </aside>
  );
}

export function BlogDiyVsProBox({ angle, slug }: { angle: ConversionAngle; slug?: string }) {
  const playbook = CONVERSION_PLAYBOOKS[angle];
  const pricingHref = slug
    ? `/pricing?from=blog-compare&slug=${encodeURIComponent(slug)}&angle=${encodeURIComponent(angle)}`
    : `/pricing?from=blog-compare&angle=${encodeURIComponent(angle)}`;

  return (
    <section
      aria-label="Manual DIY versus FitsForge Pro comparison"
      className="my-8 overflow-hidden rounded-2xl border border-border bg-surface-card shadow-soft"
    >
      <div className="flex flex-col justify-between gap-2 border-b border-border bg-surface-muted/60 px-5 py-3.5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-extrabold text-ink">
            Manual DIY vs. FitsForge Pro ({BRAND_CONFIG.pricing.pro.label}/mo)
          </h3>
          <p className="text-xs text-ink-muted">
            What actually keeps you consistent past week 3 — without paying for 3 separate apps.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1 rounded-pill bg-accent-500/15 px-2.5 py-1 text-xs font-bold text-accent-700 dark:text-accent-300">
          About $0.33 / day
        </span>
      </div>

      <div className="grid divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            {playbook.diyLabel}
          </p>
          <ul className="mt-3 space-y-2.5 text-sm text-ink-muted">
            {playbook.diyPoints.map((pt) => (
              <li key={pt} className="flex items-start gap-2">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-accent-500/[0.04] p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
            FitsForge Pro ({BRAND_CONFIG.pricing.pro.label}/mo)
          </p>
          <ul className="mt-3 space-y-2.5 text-sm text-ink">
            {playbook.proPoints.map((pt) => (
              <li key={pt} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-600 dark:text-accent-400" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-3 border-t border-border bg-surface-muted/40 px-5 py-3.5 sm:flex-row sm:items-center">
        <p className="text-xs text-ink-muted">
          Global USD pricing (<LocalCurrencyPrice />) · Major cards &amp; local methods · 1-click
          cancel
        </p>
        <Link
          href={pricingHref}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-accent-600 px-4 text-xs font-bold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
        >
          See Everything in Pro
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}

export function BlogCalcCtaStrip({ href, label }: { href: string; label: string }) {
  return (
    <div className="my-6 flex flex-col justify-between gap-3 rounded-xl border border-accent-500/30 bg-accent-500/5 px-4 py-3.5 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-600/15 text-accent-700 dark:text-accent-300">
          <Calculator className="h-4 w-4" />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
            Free Interactive Tool
          </p>
          <p className="text-sm font-bold text-ink">{label}</p>
        </div>
      </div>
      <Link
        href={href}
        className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-accent-600/40 bg-surface-card px-4 text-xs font-bold text-accent-700 transition hover:bg-accent-500/10 dark:text-accent-300"
      >
        Open Free Tool
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

export function BlogMobileStickyCta({ angle, slug }: { angle: ConversionAngle; slug: string }) {
  const pricingHref = `/pricing?from=blog-sticky&slug=${encodeURIComponent(slug)}&angle=${encodeURIComponent(angle)}`;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface-card/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-extrabold text-ink">
            FitsForge Pro · {BRAND_CONFIG.pricing.pro.label}/mo
          </p>
          <p className="truncate text-[11px] text-ink-muted">
            Workouts + 7-day meal plans · Ad-free
          </p>
        </div>
        <Link
          href={pricingHref}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-accent-600 px-3.5 text-xs font-bold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
        >
          Unlock Pro
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
