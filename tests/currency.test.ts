import { describe, expect, it } from 'vitest';
import {
  convertUsdToCurrency,
  countryToCurrency,
  detectCurrencyFromEnvironment,
  FALLBACK_USD_RATES,
  formatLocalCurrency,
} from '@/lib/currency/rates';

describe('Local currency detection & conversion', () => {
  it('maps ISO country codes to currencies', () => {
    expect(countryToCurrency('IN')).toBe('INR');
    expect(countryToCurrency('gb')).toBe('GBP');
    expect(countryToCurrency('DE')).toBe('EUR');
    expect(countryToCurrency('FR')).toBe('EUR');
    expect(countryToCurrency('US')).toBe('USD');
    expect(countryToCurrency('JP')).toBe('JPY');
    expect(countryToCurrency('ZZ')).toBeNull();
    expect(countryToCurrency(null)).toBeNull();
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
});
