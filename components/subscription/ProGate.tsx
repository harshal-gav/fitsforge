'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Crown, Lock } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { canUse, FEATURE_DESCRIPTIONS, type GatedFeature } from '@/lib/config/features';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { LocalCurrencyPrice } from './LocalCurrencyPrice';
import { UpgradeButton } from './UpgradeButton';

export interface ProGateProps {
  feature: GatedFeature;
  children: React.ReactNode;
  blurPreview?: boolean;
  compact?: boolean;
}

export function ProGate({ feature, children, blurPreview = false, compact = false }: ProGateProps) {
  const { plan, loading } = useSubscription();
  const meta = FEATURE_DESCRIPTIONS[feature];

  if (loading) {
    return <Skeleton className={compact ? 'h-24 w-full' : 'h-56 w-full'} />;
  }

  if (canUse(plan, feature)) {
    return <>{children}</>;
  }

  if (blurPreview) {
    return (
      <div className="relative min-h-[340px] overflow-hidden rounded-card">
        <div className="pointer-events-none select-none opacity-55 blur-[3px]" aria-hidden="true">
          {children}
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-surface/65 p-4 backdrop-blur-[2px]">
          <Card className="w-full max-w-md border-2 border-accent-500/40 text-center shadow-elevated" padding="md">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
              <Crown className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 rounded-pill bg-accent-500/15 px-2.5 py-0.5 text-[11px] font-bold text-accent-700 dark:text-accent-300">
              PRO · {BRAND_CONFIG.pricing.pro.label}/mo
              <LocalCurrencyPrice />
            </span>
            <h3 className="mt-2 text-lg font-bold text-ink">{meta.title}</h3>
            <p className="mt-1.5 text-sm text-ink-muted">{meta.summary}</p>
            <div className="mt-4 rounded-xl border border-border bg-surface-muted/60 p-3 text-left text-xs">
              <p className="text-ink-muted">
                <strong className="text-ink">Free:</strong> {meta.freeLimit}
              </p>
              <p className="mt-1 flex items-start gap-1.5 font-semibold text-accent-700 dark:text-accent-300">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>Pro unlocks: {meta.proBenefit}</span>
              </p>
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <UpgradeButton size="md" />
              <Link
                href="/pricing"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
              >
                Compare plans
              </Link>
            </div>
            <p className="mt-2.5 text-[11px] text-ink-muted">
              Instant access · Zero ads · Syncs across phone &amp; laptop
            </p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <Card className={compact ? 'border-accent-500/30 p-4' : 'border-accent-500/35 p-6'}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
            <Lock className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-ink">{meta.title}</h3>
              <span className="rounded-pill bg-accent-500/15 px-2 py-0.5 text-[11px] font-bold text-accent-700 dark:text-accent-300">
                PRO · {BRAND_CONFIG.pricing.pro.label}/mo
                <LocalCurrencyPrice />
              </span>
            </div>
            <p className="text-sm text-ink-muted">{meta.summary}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
              <span className="text-ink-muted">
                Free: <strong className="font-medium text-ink">{meta.freeLimit}</strong>
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-accent-700 dark:text-accent-300">
                <Check className="h-3.5 w-3.5 shrink-0" />
                {meta.proBenefit}
              </span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5 sm:items-end">
          <UpgradeButton size="sm" />
          <Link
            href="/pricing"
            className="text-center text-[11px] font-semibold text-accent-600 hover:underline dark:text-accent-400"
          >
            See all Pro features →
          </Link>
        </div>
      </div>
    </Card>
  );
}
