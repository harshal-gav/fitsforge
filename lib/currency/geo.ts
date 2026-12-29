const GEO_COUNTRY_HEADERS = [
  'x-vercel-ip-country',
  'cf-ipcountry',
  'cloudfront-viewer-country',
  'x-appengine-country',
  'x-country-code',
  'x-geo-country',
] as const;

const INVALID_GEO_CODES = new Set(['XX', 'T1', 'ZZ', '00', 'A1', 'A2', 'O1']);

const IP_COUNTRY_CACHE_TTL_MS = 10 * 60 * 1000;
const IP_COUNTRY_CACHE_MAX = 500;
const ipCountryCache = new Map<string, { country: string | null; expiresAt: number }>();

export function normalizeGeoCountryCode(raw?: string | null): string | null {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper) || INVALID_GEO_CODES.has(upper)) {
    return null;
  }
  return upper;
}

export function extractGeoCountryFromHeaders(headers: Headers): string | null {
  for (const name of GEO_COUNTRY_HEADERS) {
    const code = normalizeGeoCountryCode(headers.get(name));
    if (code) return code;
  }
  return null;
}

function stripIpPortAndBrackets(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith('[') && cleaned.includes(']')) {
    cleaned = cleaned.slice(1, cleaned.indexOf(']'));
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(cleaned)) {
    cleaned = cleaned.slice(0, cleaned.lastIndexOf(':'));
  }
  if (cleaned.toLowerCase().startsWith('::ffff:')) {
    cleaned = cleaned.slice(7);
  }
  return cleaned;
}

export function isPublicIp(rawIp?: string | null): boolean {
  if (!rawIp) return false;
  const ip = stripIpPortAndBrackets(rawIp);
  if (!ip) return false;

  const ipv4Match = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const octets = ipv4Match.slice(1).map(Number);
    if (octets.some((n) => n < 0 || n > 255)) return false;
    const [a, b] = octets as [number, number, number, number];
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    if (a >= 224) return false;
    return true;
  }

  const lower = ip.toLowerCase();
  if (lower === '::' || lower === '::1') return false;
  if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80:')) return false;
  return lower.includes(':');
}

export function extractPublicClientIp(headers: Headers): string | null {
  const candidates: string[] = [];
  const xff = headers.get('x-forwarded-for');
  if (xff) {
    for (const part of xff.split(',')) {
      candidates.push(part);
    }
  }
  for (const name of ['cf-connecting-ip', 'true-client-ip', 'fastly-client-ip', 'x-real-ip']) {
    const val = headers.get(name);
    if (val) candidates.push(val);
  }

  for (const raw of candidates) {
    const ip = stripIpPortAndBrackets(raw);
    if (isPublicIp(ip)) return ip;
  }
  return null;
}

function isLocalDevRequest(request: Request): boolean {
  const hostHeader = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '';
  const host = stripIpPortAndBrackets(hostHeader).toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '0.0.0.0') {
    return true;
  }
  try {
    const urlHost = new URL(request.url).hostname.toLowerCase();
    return urlHost === 'localhost' || urlHost === '127.0.0.1' || urlHost === '::1';
  } catch {
    return false;
  }
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 1500): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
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

async function lookupCountryByIp(ip: string | null): Promise<string | null> {
  const primaryUrl = ip ? `https://api.country.is/${encodeURIComponent(ip)}` : 'https://api.country.is/';
  const primary = (await fetchJsonWithTimeout(primaryUrl)) as { country?: string } | null;
  const primaryCode = normalizeGeoCountryCode(primary?.country);
  if (primaryCode) return primaryCode;

  const secondaryUrl = ip
    ? `https://get.geojs.io/v1/ip/country/${encodeURIComponent(ip)}.json`
    : 'https://get.geojs.io/v1/ip/country.json';
  const secondary = (await fetchJsonWithTimeout(secondaryUrl)) as { country?: string } | null;
  return normalizeGeoCountryCode(secondary?.country);
}

/**
 * Resolves the visitor's ISO-3166 alpha-2 country code from CDN/edge headers first,
 * falling back to IP geolocation for reverse proxies or local development (VPN-aware).
 */
export async function resolveGeoCountry(request: Request): Promise<string | null> {
  const headerCountry = extractGeoCountryFromHeaders(request.headers);
  if (headerCountry) return headerCountry;

  const publicIp = extractPublicClientIp(request.headers);
  if (publicIp) {
    const cached = ipCountryCache.get(publicIp);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.country;
    }
    const detected = await lookupCountryByIp(publicIp);
    if (ipCountryCache.size >= IP_COUNTRY_CACHE_MAX) {
      ipCountryCache.clear();
    }
    ipCountryCache.set(publicIp, {
      country: detected,
      expiresAt: Date.now() + IP_COUNTRY_CACHE_TTL_MS,
    });
    return detected;
  }

  // On localhost without proxy headers, server outbound IP matches the user/VPN IP.
  if (isLocalDevRequest(request)) {
    return lookupCountryByIp(null);
  }

  return null;
}
