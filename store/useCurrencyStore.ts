import { create } from 'zustand';
import {
  convertUsdToCurrency,
  detectCurrencyFromBrowser,
  FALLBACK_USD_RATES,
  formatLocalCurrency,
  resolvePreferredCurrency,
} from '@/lib/currency/rates';

const FX_CACHE_KEY = 'fitsforge_fx_cache_v2';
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
let hasSyncedServerFx = false;

export function resetCurrencyRuntimeForTests(): void {
  inFlightFetch = null;
  hasSyncedServerFx = false;
  useCurrencyStore.setState({
    ready: false,
    currency: 'USD',
    isManualOverride: false,
    rates: FALLBACK_USD_RATES,
    source: 'fallback',
    updatedAt: null,
    suggestedCurrency: null,
  });
}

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

function writeCachedFx(payload: CachedFxPayload): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FX_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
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
    const cached = readCachedFx();

    if (hasSyncedServerFx) {
      if (override && get().currency !== override) {
        set({ currency: override, isManualOverride: true, ready: true });
      } else if (!get().ready) {
        set({ ready: true });
      }
      return;
    }

    // Pre-seed cached FX rates immediately; if the user chose a manual currency, render right away.
    // Otherwise wait for /api/fx country geo-detection so local OS timezone never flashes first.
    if (cached) {
      set({
        rates: { ...FALLBACK_USD_RATES, ...cached.rates, USD: 1 },
        source: cached.source,
        updatedAt: cached.updatedAt,
        ...(override ? { currency: override, isManualOverride: true, ready: true } : {}),
      });
    } else if (override) {
      set({ currency: override, isManualOverride: true, ready: true });
    }

    if (inFlightFetch) {
      await inFlightFetch;
      return;
    }

    inFlightFetch = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);

      try {
        const res = await fetch('/api/fx', {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`FX API responded with ${res.status}`);
        }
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

        writeCachedFx({
          fetchedAt: Date.now(),
          updatedAt: nextUpdatedAt,
          source: nextSource,
          rates: mergedRates,
          suggestedCurrency: nextSuggested,
        });

        const latestOverride = readCurrencyOverride();
        const latestBrowser = detectCurrencyFromBrowser();
        const resolvedCurrency = resolvePreferredCurrency({
          manualOverride: latestOverride,
          geoCurrency: nextSuggested,
          browserCurrency: latestBrowser,
        });

        hasSyncedServerFx = true;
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
        const latestOverride = readCurrencyOverride();
        const latestBrowser = detectCurrencyFromBrowser();
        const fallbackSuggested = cached?.suggestedCurrency ?? null;
        const resolvedCurrency = resolvePreferredCurrency({
          manualOverride: latestOverride,
          geoCurrency: fallbackSuggested,
          browserCurrency: latestBrowser,
        });

        hasSyncedServerFx = true;
        set({
          ready: true,
          currency: resolvedCurrency,
          isManualOverride: Boolean(latestOverride),
          suggestedCurrency: fallbackSuggested,
        });
      } finally {
        clearTimeout(timer);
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
    const detected = resolvePreferredCurrency({
      geoCurrency: suggestedCurrency,
      browserCurrency: detectCurrencyFromBrowser(),
    });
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
