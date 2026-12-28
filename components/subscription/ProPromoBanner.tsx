import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Crown } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { Card } from '@/components/ui/Card';
import { LocalCurrencyPrice } from './LocalCurrencyPrice';

export interface ProPromoBannerProps {
  compact?: boolean;
  headline?: string;
  description?: string;
}

export function ProPromoBanner({
  compact = false,
  headline = 'Turn these free tools into your daily plan',
  description = 'Get custom home/gym workouts, 7-day meal plans, 1-tap food & water logging, and weight forecasts in one ad-free app.',
}: ProPromoBannerProps) {
  return (
    <Card
      padding={compact ? 'sm' : 'md'}
      className="border-2 border-accent-500/35 bg-gradient-to-r from-accent-500/10 via-surface-card to-teal-500/10"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-pill bg-accent-600 px-2.5 py-0.5 text-[11px] font-bold text-white dark:bg-accent-500 dark:text-slate-950">
              <Crown className="h-3 w-3" />
              PRO · {BRAND_CONFIG.pricing.pro.label}/mo (~$0.33/day)
              <LocalCurrencyPrice />
            </span>
            <span className="text-xs font-semibold text-ink-muted">100% ad-free</span>
          </div>
          <h2 className="text-base font-extrabold text-ink sm:text-lg">{headline}</h2>
          {!compact && <p className="max-w-2xl text-xs text-ink-muted sm:text-sm">{description}</p>}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
            {[
              'Custom weekly workouts & rest timer',
              '7-day meal plans & grocery list',
              'Daily food, protein & water log',
              'Weight trend charts & weekly PDF',
            ].map((item) => (
              <span key={item} className="inline-flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          <Link
            href="/pricing"
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-accent-600 px-5 text-sm font-semibold text-white shadow-soft transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950 sm:w-auto"
          >
            Unlock Pro · {BRAND_CONFIG.pricing.pro.label}/mo
            <ArrowRight className="h-4 w-4" />
          </Link>
          <LocalCurrencyPrice variant="pill" className="text-center text-ink-muted" />
          <span className="text-center text-[11px] text-ink-muted">
            Instant unlock · Cancel anytime
          </span>
        </div>
      </div>
    </Card>
  );
}
