'use client';

import React from 'react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { POPULAR_CURRENCIES } from '@/lib/currency/rates';
import { useLocalCurrency } from '@/hooks/useLocalCurrency';
import { cn } from '@/lib/utils/cn';

export interface LocalCurrencyPriceProps {
  amountUsd?: number;
  variant?: 'inline' | 'card' | 'pill';
  suffix?: string;
  showSelector?: boolean;
  className?: string;
}

export function LocalCurrencyPrice({
  amountUsd = BRAND_CONFIG.pricing.pro.priceUsd,
  variant = 'inline',
  suffix = '/mo',
  showSelector = false,
  className,
}: LocalCurrencyPriceProps) {
  const {
    ready,
    currency,
    isLocalNonUsd,
    isManualOverride,
    rate,
    source,
    setCurrency,
    resetToAuto,
    formatUsdAsLocal,
  } = useLocalCurrency();

  if (!ready) {
    if (variant === 'card' && showSelector) {
      return (
        <div
          className={cn(
            'mt-2 flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface-muted/55 px-3 py-2 text-[11px] text-ink-muted',
            className,
          )}
        >
          <span>
            Billed in USD (${amountUsd} USD{suffix}) worldwide.
          </span>
        </div>
      );
    }
    return null;
  }

  const formattedLocal = formatUsdAsLocal(amountUsd);
  const hasSelectedOption = POPULAR_CURRENCIES.some((c) => c.code === currency);

  if (variant === 'card') {
    if (!showSelector && (!isLocalNonUsd || !formattedLocal)) {
      return null;
    }
    return (
      <div
        className={cn(
          'mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface-muted/55 px-3 py-2 text-xs',
          className,
        )}
      >
        {isLocalNonUsd && formattedLocal ? (
          <div className="space-y-0.5">
            <p className="font-semibold text-ink">
              ≈ <span className="font-mono">{formattedLocal}</span> {currency} {suffix}{' '}
              <span className="font-normal text-ink-muted">(approx. local est.)</span>
            </p>
            <p className="text-[11px] text-ink-muted">
              1 USD ≈ {rate >= 100 ? Math.round(rate) : rate.toFixed(2)} {currency} ·{' '}
              {source === 'live' ? 'updated rate' : 'est. rate'} · billed as ${amountUsd} USD
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-ink-muted">
            Billed in USD (${amountUsd} USD{suffix}). Pick a local currency to preview est. total:
          </p>
        )}

        {showSelector && (
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Select local currency estimate"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="h-7 rounded-lg border border-border bg-surface-card px-2 text-[11px] font-semibold text-ink focus:border-accent-500 focus:outline-none"
            >
              {!hasSelectedOption && <option value={currency}>{currency}</option>}
              {POPULAR_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} · {c.name}
                </option>
              ))}
            </select>
            {isManualOverride && (
              <button
                type="button"
                onClick={resetToAuto}
                title="Reset to detected country currency"
                className="text-[11px] font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                Auto
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  if (!isLocalNonUsd || !formattedLocal) {
    return null;
  }

  if (variant === 'pill') {
    return (
      <span className={cn('font-mono text-[11px] opacity-90', className)}>
        ≈ {formattedLocal}
        {suffix} est.
      </span>
    );
  }

  return (
    <span className={cn('font-normal opacity-90', className)}>
      {' '}
      (≈ {formattedLocal}
      {suffix} est.)
    </span>
  );
}
