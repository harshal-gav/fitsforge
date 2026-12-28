export interface CurrencyOption {
  code: string;
  name: string;
}

export const POPULAR_CURRENCIES: CurrencyOption[] = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'BRL', name: 'Brazilian Real' },
  { code: 'MXN', name: 'Mexican Peso' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'ZAR', name: 'South African Rand' },
  { code: 'KRW', name: 'South Korean Won' },
  { code: 'NZD', name: 'New Zealand Dollar' },
  { code: 'SEK', name: 'Swedish Krona' },
  { code: 'NOK', name: 'Norwegian Krone' },
  { code: 'DKK', name: 'Danish Krone' },
  { code: 'PLN', name: 'Polish Zloty' },
  { code: 'TRY', name: 'Turkish Lira' },
  { code: 'PHP', name: 'Philippine Peso' },
  { code: 'IDR', name: 'Indonesian Rupiah' },
  { code: 'MYR', name: 'Malaysian Ringgit' },
  { code: 'THB', name: 'Thai Baht' },
  { code: 'NGN', name: 'Nigerian Naira' },
  { code: 'PKR', name: 'Pakistani Rupee' },
  { code: 'BDT', name: 'Bangladeshi Taka' },
  { code: 'HKD', name: 'Hong Kong Dollar' },
  { code: 'TWD', name: 'Taiwan Dollar' },
  { code: 'ILS', name: 'Israeli Shekel' },
];

/**
 * Fallback USD exchange rates used only if live FX providers are temporarily unreachable.
 */
export const FALLBACK_USD_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 85.5,
  CAD: 1.4,
  AUD: 1.56,
  JPY: 152,
  SGD: 1.34,
  AED: 3.67,
  CHF: 0.88,
  BRL: 5.8,
  MXN: 20.1,
  SAR: 3.75,
  ZAR: 18.2,
  KRW: 1410,
  NZD: 1.71,
  SEK: 10.7,
  NOK: 11.1,
  DKK: 6.88,
  PLN: 4.02,
  TRY: 34.8,
  PHP: 58.2,
  IDR: 15900,
  MYR: 4.45,
  THB: 34.2,
  NGN: 1620,
  PKR: 278,
  BDT: 119.5,
  HKD: 7.78,
  TWD: 32.4,
  ILS: 3.65,
  CZK: 23.2,
  HUF: 382,
  RON: 4.59,
  COP: 4320,
  CLP: 970,
  PEN: 3.75,
  ARS: 1010,
  KES: 129,
  EGP: 49.5,
  LKR: 292,
  NPR: 136.8,
  VND: 25350,
};

const ZERO_DECIMAL_CURRENCIES = new Set([
  'BIF',
  'CLP',
  'DJF',
  'GNF',
  'HUF',
  'IDR',
  'ISK',
  'JPY',
  'KMF',
  'KRW',
  'PYG',
  'RWF',
  'TWD',
  'UGX',
  'VND',
  'VUV',
  'XAF',
  'XOF',
  'XPF',
]);

export const COUNTRY_TO_CURRENCY: Record<string, string> = {
  US: 'USD',
  PR: 'USD',
  GU: 'USD',
  VI: 'USD',
  IN: 'INR',
  GB: 'GBP',
  UK: 'GBP',
  CA: 'CAD',
  AU: 'AUD',
  NZ: 'NZD',
  JP: 'JPY',
  SG: 'SGD',
  AE: 'AED',
  SA: 'SAR',
  QA: 'QAR',
  KW: 'KWD',
  BH: 'BHD',
  OM: 'OMR',
  CH: 'CHF',
  LI: 'CHF',
  SE: 'SEK',
  NO: 'NOK',
  DK: 'DKK',
  PL: 'PLN',
  CZ: 'CZK',
  HU: 'HUF',
  RO: 'RON',
  TR: 'TRY',
  BR: 'BRL',
  MX: 'MXN',
  AR: 'ARS',
  CO: 'COP',
  CL: 'CLP',
  PE: 'PEN',
  ZA: 'ZAR',
  NG: 'NGN',
  KE: 'KES',
  EG: 'EGP',
  MA: 'MAD',
  KR: 'KRW',
  HK: 'HKD',
  TW: 'TWD',
  CN: 'CNY',
  TH: 'THB',
  ID: 'IDR',
  PH: 'PHP',
  MY: 'MYR',
  VN: 'VND',
  PK: 'PKR',
  BD: 'BDT',
  LK: 'LKR',
  NP: 'NPR',
  IL: 'ILS',
  // Eurozone
  AT: 'EUR',
  BE: 'EUR',
  HR: 'EUR',
  CY: 'EUR',
  EE: 'EUR',
  FI: 'EUR',
  FR: 'EUR',
  DE: 'EUR',
  GR: 'EUR',
  IE: 'EUR',
  IT: 'EUR',
  LV: 'EUR',
  LT: 'EUR',
  LU: 'EUR',
  MT: 'EUR',
  NL: 'EUR',
  PT: 'EUR',
  SK: 'EUR',
  SI: 'EUR',
  ES: 'EUR',
};

export const TIMEZONE_TO_CURRENCY: Record<string, string> = {
  'Asia/Kolkata': 'INR',
  'Asia/Calcutta': 'INR',
  'Europe/London': 'GBP',
  'Europe/Belfast': 'GBP',
  'Europe/Paris': 'EUR',
  'Europe/Berlin': 'EUR',
  'Europe/Madrid': 'EUR',
  'Europe/Rome': 'EUR',
  'Europe/Amsterdam': 'EUR',
  'Europe/Brussels': 'EUR',
  'Europe/Vienna': 'EUR',
  'Europe/Dublin': 'EUR',
  'Europe/Lisbon': 'EUR',
  'Europe/Athens': 'EUR',
  'Europe/Helsinki': 'EUR',
  'Europe/Luxembourg': 'EUR',
  'Europe/Tallinn': 'EUR',
  'Europe/Riga': 'EUR',
  'Europe/Vilnius': 'EUR',
  'Europe/Bratislava': 'EUR',
  'Europe/Ljubljana': 'EUR',
  'Europe/Zagreb': 'EUR',
  'Europe/Malta': 'EUR',
  'Europe/Nicosia': 'EUR',
  'Europe/Zurich': 'CHF',
  'Europe/Stockholm': 'SEK',
  'Europe/Oslo': 'NOK',
  'Europe/Copenhagen': 'DKK',
  'Europe/Warsaw': 'PLN',
  'Europe/Prague': 'CZK',
  'Europe/Budapest': 'HUF',
  'Europe/Bucharest': 'RON',
  'Europe/Istanbul': 'TRY',
  'Asia/Istanbul': 'TRY',
  'America/Toronto': 'CAD',
  'America/Vancouver': 'CAD',
  'America/Montreal': 'CAD',
  'America/Edmonton': 'CAD',
  'America/Winnipeg': 'CAD',
  'America/Halifax': 'CAD',
  'America/New_York': 'USD',
  'America/Chicago': 'USD',
  'America/Denver': 'USD',
  'America/Los_Angeles': 'USD',
  'America/Phoenix': 'USD',
  'America/Anchorage': 'USD',
  'Pacific/Honolulu': 'USD',
  'America/Sao_Paulo': 'BRL',
  'America/Mexico_City': 'MXN',
  'America/Monterrey': 'MXN',
  'America/Argentina/Buenos_Aires': 'ARS',
  'America/Bogota': 'COP',
  'America/Santiago': 'CLP',
  'America/Lima': 'PEN',
  'Australia/Sydney': 'AUD',
  'Australia/Melbourne': 'AUD',
  'Australia/Brisbane': 'AUD',
  'Australia/Perth': 'AUD',
  'Australia/Adelaide': 'AUD',
  'Pacific/Auckland': 'NZD',
  'Asia/Tokyo': 'JPY',
  'Asia/Seoul': 'KRW',
  'Asia/Singapore': 'SGD',
  'Asia/Dubai': 'AED',
  'Asia/Riyadh': 'SAR',
  'Asia/Qatar': 'QAR',
  'Asia/Kuwait': 'KWD',
  'Asia/Hong_Kong': 'HKD',
  'Asia/Taipei': 'TWD',
  'Asia/Shanghai': 'CNY',
  'Asia/Bangkok': 'THB',
  'Asia/Jakarta': 'IDR',
  'Asia/Manila': 'PHP',
  'Asia/Kuala_Lumpur': 'MYR',
  'Asia/Ho_Chi_Minh': 'VND',
  'Asia/Saigon': 'VND',
  'Asia/Karachi': 'PKR',
  'Asia/Dhaka': 'BDT',
  'Asia/Colombo': 'LKR',
  'Asia/Kathmandu': 'NPR',
  'Asia/Jerusalem': 'ILS',
  'Africa/Johannesburg': 'ZAR',
  'Africa/Lagos': 'NGN',
  'Africa/Nairobi': 'KES',
  'Africa/Cairo': 'EGP',
  'Africa/Casablanca': 'MAD',
};

export function countryToCurrency(countryCode?: string | null): string | null {
  if (!countryCode) return null;
  const upper = countryCode.trim().toUpperCase();
  return COUNTRY_TO_CURRENCY[upper] ?? null;
}

export function extractCountryFromLocale(locale: string): string | null {
  if (!locale) return null;
  try {
    if (typeof Intl !== 'undefined' && 'Locale' in Intl) {
      const parsed = new Intl.Locale(locale);
      if (parsed.region) return parsed.region.toUpperCase();
    }
  } catch {
    // Fallback to regex parsing below
  }
  const match = locale.match(/[-_]([A-Za-z]{2})(?:[-_]|$)/);
  return match?.[1] ? match[1].toUpperCase() : null;
}

export function detectCurrencyFromEnvironment(input: {
  timeZone?: string | null;
  languages?: readonly string[];
}): string | null {
  const tz = input.timeZone?.trim();
  if (tz && TIMEZONE_TO_CURRENCY[tz]) {
    return TIMEZONE_TO_CURRENCY[tz]!;
  }
  if (tz?.startsWith('Australia/')) return 'AUD';

  if (input.languages && input.languages.length > 0) {
    for (const lang of input.languages) {
      const country = extractCountryFromLocale(lang);
      const curr = countryToCurrency(country);
      if (curr) return curr;
    }
  }

  return null;
}

export function detectCurrencyFromBrowser(): string | null {
  if (typeof window === 'undefined') return null;
  let timeZone: string | undefined;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timeZone = undefined;
  }
  const languages =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : [];
  return detectCurrencyFromEnvironment({ timeZone, languages });
}

export function convertUsdToCurrency(
  amountUsd: number,
  currency: string,
  rates: Record<string, number>,
): number | null {
  const upper = currency.toUpperCase();
  if (upper === 'USD') return amountUsd;
  const rate = rates[upper] ?? FALLBACK_USD_RATES[upper];
  if (!rate || !Number.isFinite(rate) || rate <= 0) {
    return null;
  }
  return amountUsd * rate;
}

export function formatLocalCurrency(amount: number, currency: string): string {
  const upper = currency.toUpperCase();
  const useZeroDecimals = ZERO_DECIMAL_CURRENCIES.has(upper) || amount >= 100;
  const fractionDigits = useZeroDecimals ? 0 : 2;
  const rounded = useZeroDecimals ? Math.round(amount) : Number(amount.toFixed(2));

  try {
    return new Intl.NumberFormat('en', {
      style: 'currency',
      currency: upper,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(rounded);
  } catch {
    return `${upper} ${rounded.toFixed(fractionDigits)}`;
  }
}
