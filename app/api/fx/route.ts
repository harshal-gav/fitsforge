import { NextResponse } from 'next/server';
import { resolveGeoCountry } from '@/lib/currency/geo';
import { countryToCurrency, FALLBACK_USD_RATES } from '@/lib/currency/rates';

export const dynamic = 'force-dynamic';

interface ExchangeRatesPayload {
  base: 'USD';
  updatedAt: string;
  source: 'live' | 'fallback';
  rates: Record<string, number>;
  suggestedCurrency: string | null;
}

interface CachedRatesEntry {
  rates: Record<string, number>;
  updatedAt: string;
  expiresAt: number;
}

const RATES_CACHE_TTL_MS = 60 * 60 * 1000;
let cachedRates: CachedRatesEntry | null = null;
let inFlightRatesFetch: Promise<{ rates: Record<string, number>; updatedAt: string } | null> | null =
  null;

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = 4000,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchPrimaryRates(): Promise<{
  rates: Record<string, number>;
  updatedAt: string;
} | null> {
  const data = (await fetchJsonWithTimeout('https://open.er-api.com/v6/latest/USD')) as {
    result?: string;
    time_last_update_utc?: string;
    rates?: Record<string, number>;
  } | null;

  if (!data || data.result !== 'success' || !data.rates || typeof data.rates !== 'object') {
    return null;
  }

  return {
    rates: { ...FALLBACK_USD_RATES, ...data.rates, USD: 1 },
    updatedAt: data.time_last_update_utc
      ? new Date(data.time_last_update_utc).toISOString()
      : new Date().toISOString(),
  };
}

async function fetchSecondaryRates(): Promise<{
  rates: Record<string, number>;
  updatedAt: string;
} | null> {
  const data = (await fetchJsonWithTimeout(
    'https://api.frankfurter.dev/v1/latest?base=USD',
  )) as {
    date?: string;
    rates?: Record<string, number>;
  } | null;

  if (!data || !data.rates || typeof data.rates !== 'object') {
    return null;
  }

  return {
    rates: { ...FALLBACK_USD_RATES, ...data.rates, USD: 1 },
    updatedAt: data.date ? new Date(`${data.date}T00:00:00Z`).toISOString() : new Date().toISOString(),
  };
}

async function getLiveRates(): Promise<{
  rates: Record<string, number>;
  updatedAt: string;
} | null> {
  if (cachedRates && cachedRates.expiresAt > Date.now()) {
    return {
      rates: cachedRates.rates,
      updatedAt: cachedRates.updatedAt,
    };
  }

  if (inFlightRatesFetch) {
    return inFlightRatesFetch;
  }

  inFlightRatesFetch = (async () => {
    try {
      const live = (await fetchPrimaryRates()) ?? (await fetchSecondaryRates());
      if (live) {
        cachedRates = {
          rates: live.rates,
          updatedAt: live.updatedAt,
          expiresAt: Date.now() + RATES_CACHE_TTL_MS,
        };
      }
      return live;
    } finally {
      inFlightRatesFetch = null;
    }
  })();

  return inFlightRatesFetch;
}

export async function GET(request: Request): Promise<NextResponse<ExchangeRatesPayload>> {
  const [geoCountry, live] = await Promise.all([resolveGeoCountry(request), getLiveRates()]);
  const suggestedCurrency = countryToCurrency(geoCountry);

  const payload: ExchangeRatesPayload = live
    ? {
        base: 'USD',
        updatedAt: live.updatedAt,
        source: 'live',
        rates: live.rates,
        suggestedCurrency,
      }
    : {
        base: 'USD',
        updatedAt: new Date().toISOString(),
        source: 'fallback',
        rates: { ...FALLBACK_USD_RATES },
        suggestedCurrency,
      };

  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'private, no-store, max-age=0',
    },
  });
}
