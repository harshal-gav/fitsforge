'use client';

import React from 'react';
import Link from 'next/link';
import { Crown, Lock } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { canUse, FEATURE_DESCRIPTIONS, type GatedFeature } from '@/lib/config/features';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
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
        <div className="pointer-events-none select-none blur-md opacity-45" aria-hidden="true">
          {children}
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-surface/65 p-4 backdrop-blur-[2px]">
          <Card className="w-full max-w-md text-center shadow-elevated" padding="sm">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
              <Crown className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-ink">{meta.title}</h3>
            <p className="mt-1.5 text-sm text-ink-muted">{meta.summary}</p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <UpgradeButton size="md" />
              <Link
                href="/pricing"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
              >
                Compare plans
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <Card className={compact ? 'p-4' : 'p-6'}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-ink">{meta.title}</h3>
              <span className="rounded-pill bg-accent-500/15 px-2 py-0.5 text-[11px] font-bold text-accent-700 dark:text-accent-300">
                PRO
              </span>
            </div>
            <p className="mt-1 text-sm text-ink-muted">{meta.summary}</p>
          </div>
        </div>
        <UpgradeButton size="sm" className="shrink-0" />
      </div>
    </Card>
  );
}
