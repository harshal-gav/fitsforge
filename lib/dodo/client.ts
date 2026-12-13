import DodoPayments from 'dodopayments';
import { BRAND_CONFIG } from '@/lib/config/brand';

export function getDodoProProductId(): string | undefined {
  const val = process.env.DODO_PRO_PRODUCT_ID ?? process.env.DODO_PAYMENTS_PRODUCT_ID;
  if (!val || val.includes('your_pro_monthly_product_id')) {
    return undefined;
  }
  return val.trim();
}

export function getDodoWebhookKey(): string | undefined {
  const val =
    process.env.DODO_PAYMENTS_WEBHOOK_KEY ??
    process.env.DODO_WEBHOOK_SECRET ??
    process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
  if (!val || val.includes('your_webhook_signing_secret')) {
    return undefined;
  }
  return val.trim();
}

export function isDodoConfigured(): boolean {
  const apiKey = process.env.DODO_PAYMENTS_API_KEY;
  const productId = getDodoProProductId();
  return Boolean(apiKey && !apiKey.includes('your_api_key') && productId);
}

export function isDodoWebhookConfigured(): boolean {
  return Boolean(getDodoWebhookKey());
}

export function getDodoClient(): DodoPayments {
  const bearerToken = process.env.DODO_PAYMENTS_API_KEY;
  if (!bearerToken) {
    throw new Error('DODO_PAYMENTS_API_KEY is not configured.');
  }
  const envRaw = process.env.DODO_PAYMENTS_ENVIRONMENT;
  const environment =
    envRaw === 'live_mode'
      ? 'live_mode'
      : envRaw === 'test_mode'
        ? 'test_mode'
        : bearerToken.startsWith('dodo_live_')
          ? 'live_mode'
          : 'test_mode';

  return new DodoPayments({
    bearerToken,
    environment,
  });
}

function normalizeOrigin(origin: string): string {
  const cleaned = origin.replace(/\/$/, '');
  if (cleaned === 'https://fitsforge.com' || cleaned === 'http://fitsforge.com') {
    return BRAND_CONFIG.url;
  }
  return cleaned;
}

export function getAppBaseUrl(requestOrUrl?: Request | string): string {
  if (requestOrUrl && typeof requestOrUrl !== 'string') {
    const forwardedHost = requestOrUrl.headers.get('x-forwarded-host');
    const host = forwardedHost ?? requestOrUrl.headers.get('host');
    if (host) {
      const forwardedProto = requestOrUrl.headers.get('x-forwarded-proto');
      const protocol = forwardedProto ?? (host.includes('localhost') ? 'http' : 'https');
      return normalizeOrigin(`${protocol}://${host}`);
    }
    const parsed = new URL(requestOrUrl.url);
    return normalizeOrigin(`${parsed.protocol}//${parsed.host}`);
  }

  if (typeof requestOrUrl === 'string' && requestOrUrl.startsWith('http')) {
    const parsed = new URL(requestOrUrl);
    if (!parsed.host.includes('localhost') || !process.env.NEXT_PUBLIC_APP_URL) {
      return normalizeOrigin(`${parsed.protocol}//${parsed.host}`);
    }
  }

  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured && configured.startsWith('http')) {
    return normalizeOrigin(configured);
  }

  return 'http://localhost:3000';
}
