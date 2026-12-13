import { NextResponse } from 'next/server';
import type { UnwrapWebhookEvent } from 'dodopayments/resources/webhooks/webhooks';
import { getDodoClient, getDodoWebhookKey, isDodoWebhookConfigured } from '@/lib/dodo/client';
import { processDodoWebhookEvent } from '@/lib/dodo/webhook';
import { getAdminAuth, getAdminDb, isFirebaseAdminConfigured } from '@/lib/firebase/admin';

export const runtime = 'nodejs';

export async function POST(request: Request): Promise<NextResponse> {
  const webhookKey = getDodoWebhookKey();
  if (!isFirebaseAdminConfigured() || !isDodoWebhookConfigured() || !webhookKey) {
    return NextResponse.json(
      { error: 'Webhook verification or Firebase Admin is not configured.' },
      { status: 503 },
    );
  }

  const webhookId = request.headers.get('webhook-id') ?? request.headers.get('svix-id') ?? '';
  const webhookSignature =
    request.headers.get('webhook-signature') ?? request.headers.get('svix-signature') ?? '';
  const webhookTimestamp =
    request.headers.get('webhook-timestamp') ?? request.headers.get('svix-timestamp') ?? '';

  if (!webhookId || !webhookSignature || !webhookTimestamp) {
    return NextResponse.json({ error: 'Missing required webhook headers.' }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: UnwrapWebhookEvent;

  try {
    const client = getDodoClient();
    event = client.webhooks.unwrap(rawBody, {
      headers: {
        'webhook-id': webhookId,
        'webhook-signature': webhookSignature,
        'webhook-timestamp': webhookTimestamp,
      },
      key: webhookKey,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid Dodo webhook signature.' }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    const adminAuth = getAdminAuth();
    const outcome = await processDodoWebhookEvent(event, webhookId, {
      db,
      getUserByEmail: async (email) => {
        const record = await adminAuth.getUserByEmail(email);
        return { uid: record.uid };
      },
    });

    return NextResponse.json({ received: true, ...outcome });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to process Dodo webhook.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
