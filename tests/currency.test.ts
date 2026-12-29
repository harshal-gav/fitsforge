import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET as getFxRoute } from '@/app/api/fx/route';
import {
  extractGeoCountryFromHeaders,
  extractPublicClientIp,
  isPublicIp,
  normalizeGeoCountryCode,
  resolveGeoCountry,
} from '@/lib/currency/geo';
import {
  convertUsdToCurrency,
  COUNTRY_TO_CURRENCY,
  countryToCurrency,
  detectCurrencyFromEnvironment,
  FALLBACK_USD_RATES,
  formatLocalCurrency,
  resolvePreferredCurrency,
} from '@/lib/currency/rates';
import { resetCurrencyRuntimeForTests, useCurrencyStore } from '@/store/useCurrencyStore';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('Local currency detection & conversion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    resetCurrencyRuntimeForTests();
  });

  it('maps ISO country codes to currencies', () => {
    expect(countryToCurrency('IN')).toBe('INR');
    expect(countryToCurrency('gb')).toBe('GBP');
    expect(countryToCurrency('DE')).toBe('EUR');
    expect(countryToCurrency('FR')).toBe('EUR');
    expect(countryToCurrency('BG')).toBe('EUR');
    expect(countryToCurrency('US')).toBe('USD');
    expect(countryToCurrency('JP')).toBe('JPY');
    expect(countryToCurrency('UA')).toBe('UAH');
    expect(countryToCurrency('QA')).toBe('QAR');
    expect(countryToCurrency('ZZ')).toBeNull();
    expect(countryToCurrency(null)).toBeNull();
  });

  it('provides fallback rates and formatting for every mapped country currency', () => {
    for (const [country, currency] of Object.entries(COUNTRY_TO_CURRENCY)) {
      const converted = convertUsdToCurrency(9.99, currency, FALLBACK_USD_RATES);
      expect(converted, `Missing fallback rate for ${country} -> ${currency}`).not.toBeNull();
      expect(converted!).toBeGreaterThan(0);
      expect(formatLocalCurrency(converted!, currency).length).toBeGreaterThan(0);
    }
  });

  it('detects currency from timezone first and falls back to browser languages', () => {
    expect(
      detectCurrencyFromEnvironment({
        timeZone: 'Asia/Kolkata',
        languages: ['en-US'],
      }),
    ).toBe('INR');

    expect(
      detectCurrencyFromEnvironment({
        timeZone: 'Europe/Berlin',
        languages: ['en-US'],
      }),
    ).toBe('EUR');

    expect(
      detectCurrencyFromEnvironment({
        timeZone: 'America/Detroit',
        languages: ['en'],
      }),
    ).toBe('USD');

    expect(
      detectCurrencyFromEnvironment({
        timeZone: 'UTC',
        languages: ['en-GB', 'en'],
      }),
    ).toBe('GBP');

    expect(
      detectCurrencyFromEnvironment({
        timeZone: 'UTC',
        languages: ['en'],
      }),
    ).toBeNull();
  });

  it('prioritizes manual override, then country geo-detection over browser timezone', () => {
    expect(
      resolvePreferredCurrency({
        geoCurrency: 'USD',
        browserCurrency: 'INR',
      }),
    ).toBe('USD');

    expect(
      resolvePreferredCurrency({
        geoCurrency: 'GBP',
        browserCurrency: 'INR',
      }),
    ).toBe('GBP');

    expect(
      resolvePreferredCurrency({
        manualOverride: 'cad',
        geoCurrency: 'GBP',
        browserCurrency: 'INR',
      }),
    ).toBe('CAD');

    expect(
      resolvePreferredCurrency({
        geoCurrency: null,
        browserCurrency: 'INR',
      }),
    ).toBe('INR');

    expect(
      resolvePreferredCurrency({
        geoCurrency: null,
        browserCurrency: null,
      }),
    ).toBe('USD');
  });

  it('converts USD amounts using live or fallback rates', () => {
    const customRates = { ...FALLBACK_USD_RATES, INR: 86.2, EUR: 0.91 };
    expect(convertUsdToCurrency(9.99, 'USD', customRates)).toBe(9.99);
    expect(convertUsdToCurrency(9.99, 'INR', customRates)).toBeCloseTo(861.138, 2);
    expect(convertUsdToCurrency(9.99, 'EUR', customRates)).toBeCloseTo(9.0909, 3);
    expect(convertUsdToCurrency(9.99, 'XYZ', customRates)).toBeNull();
  });

  it('formats local currency cleanly for large, decimal, and zero-decimal currencies', () => {
    expect(formatLocalCurrency(861.14, 'INR')).toBe('₹861');
    expect(formatLocalCurrency(9.09, 'EUR')).toBe('€9.09');
    expect(formatLocalCurrency(7.89, 'GBP')).toBe('£7.89');
    expect(formatLocalCurrency(50.4, 'JPY')).toBe('¥50');
    expect(formatLocalCurrency(465.2, 'KRW')).toBe('₩465');
  });

  it('extracts valid country codes from proxy and CDN headers while rejecting sentinels', () => {
    expect(normalizeGeoCountryCode('xx')).toBeNull();
    expect(normalizeGeoCountryCode('T1')).toBeNull();
    expect(normalizeGeoCountryCode('de')).toBe('DE');

    expect(
      extractGeoCountryFromHeaders(new Headers({ 'x-vercel-ip-country': 'GB' })),
    ).toBe('GB');
    expect(
      extractGeoCountryFromHeaders(
        new Headers({ 'cf-ipcountry': 'XX', 'cloudfront-viewer-country': 'AE' }),
      ),
    ).toBe('AE');
    expect(
      extractGeoCountryFromHeaders(new Headers({ 'x-appengine-country': 'CA' })),
    ).toBe('CA');
  });

  it('identifies public IPs and resolves country via forwarded IP or localhost lookup', async () => {
    expect(isPublicIp('127.0.0.1')).toBe(false);
    expect(isPublicIp('10.0.0.5')).toBe(false);
    expect(isPublicIp('192.168.1.10')).toBe(false);
    expect(isPublicIp('172.16.5.1')).toBe(false);
    expect(isPublicIp('::1')).toBe(false);
    expect(isPublicIp('8.8.8.8')).toBe(true);

    expect(
      extractPublicClientIp(new Headers({ 'x-forwarded-for': '127.0.0.1, 8.8.8.8' })),
    ).toBe('8.8.8.8');

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ip: '8.8.8.8', country: 'US' }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const countryFromLocal = await resolveGeoCountry(new Request('http://localhost:3000/api/fx'));
    expect(countryFromLocal).toBe('US');
    expect(fetchMock).toHaveBeenCalledWith('https://api.country.is/', expect.any(Object));
  });

  it('returns per-country suggestedCurrency from /api/fx for different country headers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            result: 'success',
            time_last_update_utc: 'Tue, 29 Dec 2026 00:00:00 +0000',
            rates: { USD: 1, GBP: 0.78, EUR: 0.94, INR: 93.5, AED: 3.67 },
          }),
          { status: 200 },
        ),
      ),
    );

    const ukRes = await getFxRoute(
      new Request('https://www.fitsforge.com/api/fx', {
        headers: { 'x-vercel-ip-country': 'GB' },
      }),
    );
    const ukJson = (await ukRes.json()) as {
      suggestedCurrency: string | null;
      rates: Record<string, number>;
      source: string;
    };
    expect(ukJson.suggestedCurrency).toBe('GBP');
    expect(ukJson.source).toBe('live');

    const usRes = await getFxRoute(
      new Request('https://www.fitsforge.com/api/fx', {
        headers: { 'x-vercel-ip-country': 'US' },
      }),
    );
    const usJson = (await usRes.json()) as { suggestedCurrency: string | null };
    expect(usJson.suggestedCurrency).toBe('USD');

    const deRes = await getFxRoute(
      new Request('https://www.fitsforge.com/api/fx', {
        headers: { 'x-vercel-ip-country': 'DE' },
      }),
    );
    const deJson = (await deRes.json()) as { suggestedCurrency: string | null };
    expect(deJson.suggestedCurrency).toBe('EUR');
  });

  it('overrides Asia/Kolkata browser timezone when /api/fx detects a non-Indian country', async () => {
    const localStorage = createMemoryStorage();
    // Simulate stale cached INR state from an earlier visit
    localStorage.setItem(
      'fitsforge_fx_cache_v2',
      JSON.stringify({
        fetchedAt: Date.now(),
        updatedAt: new Date().toISOString(),
        source: 'live',
        rates: { ...FALLBACK_USD_RATES, GBP: 0.78 },
        suggestedCurrency: 'INR',
      }),
    );

    const resolvedOptionsSpy = vi
      .spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions')
      .mockReturnValue({
        locale: 'en-IN',
        calendar: 'gregory',
        numberingSystem: 'latn',
        timeZone: 'Asia/Kolkata',
      });

    vi.stubGlobal('window', { localStorage });
    vi.stubGlobal('navigator', { languages: ['en-IN'], language: 'en-IN' });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            updatedAt: '2026-12-29T00:00:00.000Z',
            source: 'live',
            rates: { ...FALLBACK_USD_RATES, GBP: 0.78, INR: 93.5 },
            suggestedCurrency: 'GBP',
          }),
          { status: 200 },
        ),
      ),
    );

    await useCurrencyStore.getState().hydrate();

    const state = useCurrencyStore.getState();
    expect(state.ready).toBe(true);
    expect(state.currency).toBe('GBP');
    expect(state.formatUsdAsLocal(9.99)).toBe('£7.79');

    // Manual override and resetToAuto should restore geo-detected GBP, not Asia/Kolkata INR
    state.setCurrency('CAD');
    expect(useCurrencyStore.getState().currency).toBe('CAD');
    useCurrencyStore.getState().resetToAuto();
    expect(useCurrencyStore.getState().currency).toBe('GBP');

    resolvedOptionsSpy.mockRestore();
  });
});
