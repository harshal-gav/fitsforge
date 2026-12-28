import { create } from 'zustand';
import {
  convertUsdToCurrency,
  detectCurrencyFromBrowser,
  FALLBACK_USD_RATES,
  formatLocalCurrency,
} from '@/lib/currency/rates';

const FX_CACHE_KEY = 'fitsforge_fx_cache_v1';
const CURRENCY_OVERRIDE_KEY = 'fitsforge_currency_override';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

interface CachedFxPayload {
  fetchedAt: number;
  updatedAt: string;
  source: 'live' | 'fallback';
  rates: Record<string, number>;
  suggestedCurrency: string | null;
}

interface CurrencyState {
  ready: boolean;
  currency: string;
  isManualOverride: boolean;
  rates: Record<string, number>;
  source: 'live' | 'fallback';
  updatedAt: string | null;
  suggestedCurrency: string | null;
  hydrate: () => Promise<void>;
  setCurrency: (currency: string) => void;
  resetToAuto: () => void;
  formatUsdAsLocal: (amountUsd: number) => string | null;
  convertUsd: (amountUsd: number) => number | null;
}

let inFlightFetch: Promise<void> | null = null;

function readCachedFx(): CachedFxPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(FX_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedFxPayload;
    if (
      !parsed ||
      typeof parsed.fetchedAt !== 'number' ||
      !parsed.rates ||
      Date.now() - parsed.fetchedAt > CACHE_TTL_MS
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function readCurrencyOverride(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(CURRENCY_OVERRIDE_KEY);
    return val ? val.trim().toUpperCase() : null;
  } catch {
    return null;
  }
}

export const useCurrencyStore = create<CurrencyState>((set, get) => ({
  ready: false,
  currency: 'USD',
  isManualOverride: false,
  rates: FALLBACK_USD_RATES,
  source: 'fallback',
  updatedAt: null,
  suggestedCurrency: null,

  hydrate: async () => {
    if (typeof window === 'undefined') return;

    const override = readCurrencyOverride();
    const browserCurrency = detectCurrencyFromBrowser();
    const cached = readCachedFx();

    const initialCurrency = override ?? browserCurrency ?? cached?.suggestedCurrency ?? 'USD';

    set({
      ready: true,
      currency: initialCurrency,
      isManualOverride: Boolean(override),
      ...(cached
        ? {
            rates: { ...FALLBACK_USD_RATES, ...cached.rates, USD: 1 },
            source: cached.source,
            updatedAt: cached.updatedAt,
            suggestedCurrency: cached.suggestedCurrency,
          }
        : {}),
    });

    if (cached && cached.source === 'live') {
      return;
    }

    if (inFlightFetch) {
      await inFlightFetch;
      return;
    }

    inFlightFetch = (async () => {
      try {
        const res = await fetch('/api/fx');
        if (!res.ok) return;
        const data = (await res.json()) as {
          updatedAt?: string;
          source?: 'live' | 'fallback';
          rates?: Record<string, number>;
          suggestedCurrency?: string | null;
        };

        const mergedRates = {
          ...FALLBACK_USD_RATES,
          ...(data.rates ?? {}),
          USD: 1,
        };
        const nextSuggested = data.suggestedCurrency ?? null;
        const nextSource = data.source ?? 'fallback';
        const nextUpdatedAt = data.updatedAt ?? new Date().toISOString();

        try {
          window.localStorage.setItem(
            FX_CACHE_KEY,
            JSON.stringify({
              fetchedAt: Date.now(),
              updatedAt: nextUpdatedAt,
              source: nextSource,
              rates: mergedRates,
              suggestedCurrency: nextSuggested,
            } satisfies CachedFxPayload),
          );
        } catch {
          // Ignore storage quota errors
        }

        const currentState = get();
        const latestOverride = readCurrencyOverride();
        const latestBrowser = detectCurrencyFromBrowser();
        const resolvedCurrency =
          latestOverride ??
          latestBrowser ??
          nextSuggested ??
          currentState.currency ??
          'USD';

        set({
          ready: true,
          currency: resolvedCurrency,
          isManualOverride: Boolean(latestOverride),
          rates: mergedRates,
          source: nextSource,
          updatedAt: nextUpdatedAt,
          suggestedCurrency: nextSuggested,
        });
      } catch {
        // Keep fallback rates cleanly when offline
      } finally {
        inFlightFetch = null;
      }
    })();

    await inFlightFetch;
  },

  setCurrency: (nextCurrency) => {
    const upper = nextCurrency.trim().toUpperCase();
    if (!upper) return;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(CURRENCY_OVERRIDE_KEY, upper);
      } catch {
        // Ignore storage errors
      }
    }
    set({ currency: upper, isManualOverride: true, ready: true });
  },

  resetToAuto: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(CURRENCY_OVERRIDE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    const { suggestedCurrency } = get();
    const detected = detectCurrencyFromBrowser() ?? suggestedCurrency ?? 'USD';
    set({ currency: detected, isManualOverride: false, ready: true });
  },

  convertUsd: (amountUsd) => {
    const { currency, rates } = get();
    return convertUsdToCurrency(amountUsd, currency, rates);
  },

  formatUsdAsLocal: (amountUsd) => {
    const { currency, rates } = get();
    if (currency === 'USD') return null;
    const converted = convertUsdToCurrency(amountUsd, currency, rates);
    if (converted === null) return null;
    return formatLocalCurrency(converted, currency);
  },
}));
