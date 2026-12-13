import { NextResponse } from 'next/server';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { getAppBaseUrl, getDodoClient, isDodoConfigured } from '@/lib/dodo/client';
import {
  isFirebaseAdminConfigured,
  UnauthorizedError,
  verifyFirebaseBearerToken,
} from '@/lib/firebase/admin';
import { checkoutRequestSchema } from '@/lib/validation/schemas';

export const runtime = 'nodejs';

export async function POST(request: Request): Promise<NextResponse> {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'Firebase Admin SDK is not configured on the server.' },
      { status: 503 },
    );
  }
  if (!isDodoConfigured()) {
    return NextResponse.json(
      { error: 'Dodo Payments credentials are not configured on the server.' },
      { status: 503 },
    );
  }

  try {
    const decoded = await verifyFirebaseBearerToken(request);

    const rawBody: unknown = await request.json().catch(() => ({}));
    const parsedBody = checkoutRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: 'Invalid checkout request payload', issues: parsedBody.error.flatten() },
        { status: 400 },
      );
    }

    const baseUrl = getAppBaseUrl(request.url);
    const returnPath = parsedBody.data.returnPath?.startsWith('/')
      ? parsedBody.data.returnPath
      : '/checkout/success';
    const cancelPath = parsedBody.data.cancelPath?.startsWith('/')
      ? parsedBody.data.cancelPath
      : '/checkout/cancel';

    const productId = process.env.DODO_PRO_PRODUCT_ID!;
    const client = getDodoClient();

    const customerEmail = decoded.email ?? `${decoded.uid}@${BRAND_CONFIG.domain}`;
    const customerName =
      typeof decoded.name === 'string' && decoded.name.trim().length > 0
        ? decoded.name
        : (customerEmail.split('@')[0] ?? `${BRAND_CONFIG.name} Member`);

    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: {
        email: customerEmail,
        name: customerName,
      },
      metadata: {
        firebaseUid: decoded.uid,
        plan: 'pro',
      },
      return_url: `${baseUrl}${returnPath}`,
      cancel_url: `${baseUrl}${cancelPath}`,
    });

    if (!session.checkout_url) {
      return NextResponse.json(
        { error: 'Dodo Payments did not return a checkout URL.' },
        { status: 502 },
      );
    }

    return NextResponse.json({
      checkoutUrl: session.checkout_url,
      sessionId: session.session_id,
    });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    const message = error instanceof Error ? error.message : 'Unable to create checkout session.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
