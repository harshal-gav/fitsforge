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
  { code: 'QAR', name: 'Qatari Riyal' },
  { code: 'KWD', name: 'Kuwaiti Dinar' },
  { code: 'ZAR', name: 'South African Rand' },
  { code: 'KRW', name: 'South Korean Won' },
  { code: 'NZD', name: 'New Zealand Dollar' },
  { code: 'SEK', name: 'Swedish Krona' },
  { code: 'NOK', name: 'Norwegian Krone' },
  { code: 'DKK', name: 'Danish Krone' },
  { code: 'PLN', name: 'Polish Zloty' },
  { code: 'CZK', name: 'Czech Koruna' },
  { code: 'HUF', name: 'Hungarian Forint' },
  { code: 'RON', name: 'Romanian Leu' },
  { code: 'TRY', name: 'Turkish Lira' },
  { code: 'PHP', name: 'Philippine Peso' },
  { code: 'IDR', name: 'Indonesian Rupiah' },
  { code: 'MYR', name: 'Malaysian Ringgit' },
  { code: 'THB', name: 'Thai Baht' },
  { code: 'VND', name: 'Vietnamese Dong' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'NGN', name: 'Nigerian Naira' },
  { code: 'KES', name: 'Kenyan Shilling' },
  { code: 'EGP', name: 'Egyptian Pound' },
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
  EUR: 0.94,
  GBP: 0.78,
  INR: 93.5,
  CAD: 1.44,
  AUD: 1.54,
  JPY: 162.5,
  SGD: 1.3,
  AED: 3.67,
  CHF: 0.87,
  BRL: 5.68,
  MXN: 20.0,
  SAR: 3.75,
  QAR: 3.64,
  KWD: 0.31,
  BHD: 0.38,
  OMR: 0.38,
  ZAR: 18.2,
  KRW: 1340,
  NZD: 1.72,
  SEK: 10.7,
  NOK: 11.1,
  DKK: 7.0,
  PLN: 4.02,
  TRY: 34.8,
  PHP: 58.2,
  IDR: 16200,
  MYR: 4.17,
  THB: 34.2,
  NGN: 1620,
  PKR: 278,
  BDT: 119.5,
  HKD: 7.8,
  TWD: 32.4,
  CNY: 6.7,
  ILS: 3.33,
  CZK: 23.0,
  HUF: 343,
  RON: 4.65,
  COP: 4320,
  CLP: 970,
  PEN: 3.75,
  ARS: 1010,
  KES: 129,
  EGP: 49.5,
  MAD: 10.25,
  LKR: 292,
  NPR: 149.6,
  VND: 25350,
  UAH: 45.0,
  RUB: 96.0,
  ISK: 127,
  RSD: 110,
  JOD: 0.71,
  LBP: 89500,
  IQD: 1310,
  GHS: 15.5,
  TZS: 2650,
  UGX: 3680,
  ETB: 125,
  DZD: 134,
  TND: 3.1,
  MUR: 46.5,
  DOP: 60.5,
  CRC: 510,
  UYU: 42.5,
  PYG: 7800,
  BOB: 6.9,
  GTQ: 7.7,
  HNL: 25.3,
  NIO: 36.8,
  JMD: 157,
  TTD: 6.78,
  BSD: 1,
  BBD: 2,
  KZT: 510,
  UZS: 12900,
  GEL: 2.75,
  AMD: 390,
  AZN: 1.7,
  ALL: 84,
  BAM: 1.83,
  MKD: 57.5,
  MDL: 18.0,
  BGN: 1.83,
  KHR: 4050,
  LAK: 21900,
  MMK: 2100,
  BND: 1.3,
  MOP: 8.03,
  MNT: 3420,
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
  // North & Central America / Caribbean
  US: 'USD',
  PR: 'USD',
  GU: 'USD',
  VI: 'USD',
  AS: 'USD',
  MP: 'USD',
  UM: 'USD',
  CA: 'CAD',
  MX: 'MXN',
  CR: 'CRC',
  DO: 'DOP',
  SV: 'USD',
  GT: 'GTQ',
  HN: 'HNL',
  JM: 'JMD',
  NI: 'NIO',
  PA: 'USD',
  TT: 'TTD',
  BS: 'BSD',
  BB: 'BBD',
  // South America
  AR: 'ARS',
  BO: 'BOB',
  BR: 'BRL',
  CL: 'CLP',
  CO: 'COP',
  EC: 'USD',
  PE: 'PEN',
  PY: 'PYG',
  UY: 'UYU',
  // UK & Non-Euro Europe
  GB: 'GBP',
  UK: 'GBP',
  CH: 'CHF',
  LI: 'CHF',
  SE: 'SEK',
  NO: 'NOK',
  DK: 'DKK',
  IS: 'ISK',
  PL: 'PLN',
  CZ: 'CZK',
  HU: 'HUF',
  RO: 'RON',
  RS: 'RSD',
  BA: 'BAM',
  MK: 'MKD',
  AL: 'ALL',
  MD: 'MDL',
  UA: 'UAH',
  RU: 'RUB',
  TR: 'TRY',
  // Eurozone & EUR territories
  AD: 'EUR',
  AT: 'EUR',
  BE: 'EUR',
  BG: 'EUR',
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
  MC: 'EUR',
  ME: 'EUR',
  MT: 'EUR',
  NL: 'EUR',
  PT: 'EUR',
  SK: 'EUR',
  SI: 'EUR',
  SM: 'EUR',
  ES: 'EUR',
  VA: 'EUR',
  XK: 'EUR',
  // Middle East & Africa
  AE: 'AED',
  SA: 'SAR',
  QA: 'QAR',
  KW: 'KWD',
  BH: 'BHD',
  OM: 'OMR',
  JO: 'JOD',
  LB: 'LBP',
  IQ: 'IQD',
  IL: 'ILS',
  EG: 'EGP',
  MA: 'MAD',
  DZ: 'DZD',
  TN: 'TND',
  ZA: 'ZAR',
  NG: 'NGN',
  GH: 'GHS',
  KE: 'KES',
  TZ: 'TZS',
  UG: 'UGX',
  ET: 'ETB',
  MU: 'MUR',
  // Asia & Oceania
  IN: 'INR',
  PK: 'PKR',
  BD: 'BDT',
  LK: 'LKR',
  NP: 'NPR',
  SG: 'SGD',
  MY: 'MYR',
  ID: 'IDR',
  TH: 'THB',
  PH: 'PHP',
  VN: 'VND',
  KH: 'KHR',
  LA: 'LAK',
  MM: 'MMK',
  BN: 'BND',
  JP: 'JPY',
  KR: 'KRW',
  HK: 'HKD',
  MO: 'MOP',
  TW: 'TWD',
  CN: 'CNY',
  MN: 'MNT',
  KZ: 'KZT',
  UZ: 'UZS',
  GE: 'GEL',
  AM: 'AMD',
  AZ: 'AZN',
  AU: 'AUD',
  NZ: 'NZD',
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
  'Europe/Sofia': 'EUR',
  'Europe/Malta': 'EUR',
  'Europe/Nicosia': 'EUR',
  'Europe/Zurich': 'CHF',
  'Europe/Stockholm': 'SEK',
  'Europe/Oslo': 'NOK',
  'Europe/Copenhagen': 'DKK',
  'Atlantic/Reykjavik': 'ISK',
  'Europe/Warsaw': 'PLN',
  'Europe/Prague': 'CZK',
  'Europe/Budapest': 'HUF',
  'Europe/Bucharest': 'RON',
  'Europe/Belgrade': 'RSD',
  'Europe/Kyiv': 'UAH',
  'Europe/Kiev': 'UAH',
  'Europe/Moscow': 'RUB',
  'Europe/Istanbul': 'TRY',
  'Asia/Istanbul': 'TRY',
  'America/Toronto': 'CAD',
  'America/Vancouver': 'CAD',
  'America/Montreal': 'CAD',
  'America/Edmonton': 'CAD',
  'America/Winnipeg': 'CAD',
  'America/Halifax': 'CAD',
  'America/St_Johns': 'CAD',
  'America/Regina': 'CAD',
  'America/New_York': 'USD',
  'America/Chicago': 'USD',
  'America/Denver': 'USD',
  'America/Los_Angeles': 'USD',
  'America/Detroit': 'USD',
  'America/Indiana/Indianapolis': 'USD',
  'America/Kentucky/Louisville': 'USD',
  'America/Boise': 'USD',
  'America/Phoenix': 'USD',
  'America/Anchorage': 'USD',
  'Pacific/Honolulu': 'USD',
  'US/Eastern': 'USD',
  'US/Central': 'USD',
  'US/Mountain': 'USD',
  'US/Pacific': 'USD',
  'America/Sao_Paulo': 'BRL',
  'America/Fortaleza': 'BRL',
  'America/Recife': 'BRL',
  'America/Manaus': 'BRL',
  'America/Mexico_City': 'MXN',
  'America/Monterrey': 'MXN',
  'America/Argentina/Buenos_Aires': 'ARS',
  'America/Bogota': 'COP',
  'America/Santiago': 'CLP',
  'America/Lima': 'PEN',
  'America/Costa_Rica': 'CRC',
  'America/Montevideo': 'UYU',
  'America/Santo_Domingo': 'DOP',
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
  'Asia/Bahrain': 'BHD',
  'Asia/Muscat': 'OMR',
  'Asia/Amman': 'JOD',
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
  'Asia/Tbilisi': 'GEL',
  'Asia/Almaty': 'KZT',
  'Africa/Johannesburg': 'ZAR',
  'Africa/Lagos': 'NGN',
  'Africa/Nairobi': 'KES',
  'Africa/Cairo': 'EGP',
  'Africa/Casablanca': 'MAD',
  'Africa/Accra': 'GHS',
};

export function normalizeCurrencyCode(code?: string | null): string | null {
  if (!code) return null;
  const upper = code.trim().toUpperCase();
  return /^[A-Z]{3}$/.test(upper) ? upper : null;
}

export function countryToCurrency(countryCode?: string | null): string | null {
  if (!countryCode) return null;
  const upper = countryCode.trim().toUpperCase();
  return COUNTRY_TO_CURRENCY[upper] ?? null;
}

/**
 * Resolves the active display currency with country geo-detection taking priority over
 * local OS timezone/language so VPNs, travelers, and remote tests reflect the country IP.
 */
export function resolvePreferredCurrency(input: {
  manualOverride?: string | null;
  geoCurrency?: string | null;
  browserCurrency?: string | null;
}): string {
  return (
    normalizeCurrencyCode(input.manualOverride) ??
    normalizeCurrencyCode(input.geoCurrency) ??
    normalizeCurrencyCode(input.browserCurrency) ??
    'USD'
  );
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
