import { NextResponse } from 'next/server';
import { getAppBaseUrl, getDodoClient, isDodoConfigured } from '@/lib/dodo/client';
import {
  getAdminDb,
  isFirebaseAdminConfigured,
  UnauthorizedError,
  verifyFirebaseBearerToken,
} from '@/lib/firebase/admin';
import { subscriptionDocPath } from '@/lib/firebase/paths';
import type { SubscriptionState } from '@/types';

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
      { error: 'Dodo Payments is not configured on the server.' },
      { status: 503 },
    );
  }

  try {
    const decoded = await verifyFirebaseBearerToken(request);
    const db = getAdminDb();
    const subSnap = await db.doc(subscriptionDocPath(decoded.uid)).get();

    if (!subSnap.exists) {
      return NextResponse.json(
        { error: 'No active billing profile found for your account.' },
        { status: 404 },
      );
    }

    const data = subSnap.data() as Partial<SubscriptionState>;
    const customerId = data.dodoCustomerId;
    if (!customerId) {
      return NextResponse.json(
        { error: 'No Dodo customer ID linked to your subscription yet.' },
        { status: 404 },
      );
    }

    const baseUrl = getAppBaseUrl(request.url);
    const client = getDodoClient();
    const portalSession = await client.customers.customerPortal.create(customerId, {
      return_url: `${baseUrl}/settings`,
    });

    return NextResponse.json({ portalUrl: portalSession.link });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    const message =
      error instanceof Error ? error.message : 'Unable to create customer portal link.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
