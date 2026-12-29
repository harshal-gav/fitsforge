'use client';

import { useEffect } from 'react';
import { FALLBACK_USD_RATES } from '@/lib/currency/rates';
import { useCurrencyStore } from '@/store/useCurrencyStore';

export function useLocalCurrency() {
  const ready = useCurrencyStore((s) => s.ready);
  const currency = useCurrencyStore((s) => s.currency);
  const isManualOverride = useCurrencyStore((s) => s.isManualOverride);
  const rates = useCurrencyStore((s) => s.rates);
  const source = useCurrencyStore((s) => s.source);
  const updatedAt = useCurrencyStore((s) => s.updatedAt);
  const hydrate = useCurrencyStore((s) => s.hydrate);
  const setCurrency = useCurrencyStore((s) => s.setCurrency);
  const resetToAuto = useCurrencyStore((s) => s.resetToAuto);
  const convertUsd = useCurrencyStore((s) => s.convertUsd);
  const formatUsdAsLocal = useCurrencyStore((s) => s.formatUsdAsLocal);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return {
    ready,
    currency,
    isLocalNonUsd: ready && currency !== 'USD',
    isManualOverride,
    rate: rates[currency] ?? FALLBACK_USD_RATES[currency] ?? 1,
    source,
    updatedAt,
    setCurrency,
    resetToAuto,
    convertUsd,
    formatUsdAsLocal,
  };
}
