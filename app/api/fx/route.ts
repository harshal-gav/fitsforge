import { NextResponse } from 'next/server';
import { countryToCurrency, FALLBACK_USD_RATES } from '@/lib/currency/rates';

export const dynamic = 'force-dynamic';

interface ExchangeRatesPayload {
  base: 'USD';
  updatedAt: string;
  source: 'live' | 'fallback';
  rates: Record<string, number>;
  suggestedCurrency: string | null;
}

async function fetchPrimaryRates(): Promise<{
  rates: Record<string, number>;
  updatedAt: string;
} | null> {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };
    if (data.result !== 'success' || !data.rates || typeof data.rates !== 'object') {
      return null;
    }
    return {
      rates: { ...FALLBACK_USD_RATES, ...data.rates, USD: 1 },
      updatedAt: data.time_last_update_utc
        ? new Date(data.time_last_update_utc).toISOString()
        : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function fetchSecondaryRates(): Promise<{
  rates: Record<string, number>;
  updatedAt: string;
} | null> {
  try {
    const res = await fetch('https://api.frankfurter.app/latest?from=USD', {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      date?: string;
      rates?: Record<string, number>;
    };
    if (!data.rates || typeof data.rates !== 'object') {
      return null;
    }
    return {
      rates: { ...FALLBACK_USD_RATES, ...data.rates, USD: 1 },
      updatedAt: data.date ? new Date(`${data.date}T00:00:00Z`).toISOString() : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function GET(request: Request): Promise<NextResponse<ExchangeRatesPayload>> {
  const geoCountry =
    request.headers.get('x-vercel-ip-country') ??
    request.headers.get('cf-ipcountry') ??
    request.headers.get('x-country-code');
  const suggestedCurrency = countryToCurrency(geoCountry);

  const live = (await fetchPrimaryRates()) ?? (await fetchSecondaryRates());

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
      'Cache-Control': 'private, no-store',
    },
  });
}
