import DodoPayments from 'dodopayments';

export function isDodoConfigured(): boolean {
  const apiKey = process.env.DODO_PAYMENTS_API_KEY;
  const productId = process.env.DODO_PRO_PRODUCT_ID;
  return Boolean(
    apiKey &&
    !apiKey.includes('your_api_key') &&
    productId &&
    !productId.includes('your_pro_monthly_product_id'),
  );
}

export function isDodoWebhookConfigured(): boolean {
  const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY;
  return Boolean(webhookKey && !webhookKey.includes('your_webhook_signing_secret'));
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

export function getAppBaseUrl(requestUrl?: string): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured && configured.startsWith('http')) {
    return configured.replace(/\/$/, '');
  }
  if (requestUrl) {
    const parsed = new URL(requestUrl);
    return `${parsed.protocol}//${parsed.host}`;
  }
  return 'http://localhost:3000';
}
