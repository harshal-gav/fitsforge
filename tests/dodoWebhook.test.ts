import { describe, expect, it } from 'vitest';
import type { firestore } from 'firebase-admin';
import type { UnwrapWebhookEvent } from 'dodopayments/resources/webhooks/webhooks';
import { processDodoWebhookEvent } from '@/lib/dodo/webhook';

class InMemoryFirestore {
  private docs = new Map<string, Record<string, unknown>>();

  seed(path: string, data: Record<string, unknown>) {
    this.docs.set(path, { ...data });
  }

  getDocData(path: string): Record<string, unknown> | undefined {
    return this.docs.get(path);
  }

  doc(path: string) {
    return {
      path,
      get: async () => {
        const val = this.docs.get(path);
        return {
          exists: val !== undefined,
          data: () => (val ? { ...val } : undefined),
        };
      },
    };
  }

  async runTransaction<T>(
    fn: (tx: {
      get: (ref: { path: string }) => Promise<{
        exists: boolean;
        data: () => Record<string, unknown> | undefined;
      }>;
      set: (
        ref: { path: string },
        data: Record<string, unknown>,
        opts?: { merge?: boolean },
      ) => void;
    }) => Promise<T>,
  ): Promise<T> {
    return fn({
      get: async (ref) => {
        const val = this.docs.get(ref.path);
        return {
          exists: val !== undefined,
          data: () => (val ? { ...val } : undefined),
        };
      },
      set: (ref, data, opts) => {
        const prev = opts?.merge ? (this.docs.get(ref.path) ?? {}) : {};
        this.docs.set(ref.path, { ...prev, ...data });
      },
    });
  }
}

function makeEvent(type: string, data: Record<string, unknown>): UnwrapWebhookEvent {
  return {
    business_id: 'bus_test',
    type,
    timestamp: '2026-12-13T10:00:00.000Z',
    data,
  } as unknown as UnwrapWebhookEvent;
}

describe('Dodo Payments webhook processing', () => {
  it('activates Pro on payment.succeeded & subscription.active via metadata UID and preserves idempotency', async () => {
    const db = new InMemoryFirestore();
    const now = new Date('2026-12-13T10:00:00.000Z');

    const first = await processDodoWebhookEvent(
      makeEvent('payment.succeeded', {
        payment_id: 'pay_1',
        status: 'succeeded',
        subscription_ids: ['sub_1'],
        service_periods: [{ ends_at: '2027-01-13T10:00:00.000Z' }],
        customer: { customer_id: 'cus_1', email: 'googleuser@gmail.com' },
        metadata: { firebaseUid: 'uid_google_1' },
      }),
      'wh_1',
      { db: db as unknown as firestore.Firestore, now: () => now },
    );

    expect(first).toEqual({
      duplicate: false,
      updated: true,
      uid: 'uid_google_1',
      eventType: 'payment.succeeded',
    });

    const sub = db.getDocData('users/uid_google_1/subscription/current');
    expect(sub?.plan).toBe('pro');
    expect(sub?.status).toBe('active');
    expect(sub?.renewsAt).toBe('2027-01-13T10:00:00.000Z');
    expect(sub?.dodoCustomerId).toBe('cus_1');
    expect(sub?.dodoSubscriptionId).toBe('sub_1');

    const userDoc = db.getDocData('users/uid_google_1');
    expect(userDoc?.plan).toBe('pro');
    expect(userDoc?.isPro).toBe(true);
    expect(userDoc?.subscriptionStatus).toBe('active');
    expect(userDoc?.dodoSubscriptionId).toBe('sub_1');

    // Duplicate webhook ID is a no-op
    const dup = await processDodoWebhookEvent(
      makeEvent('payment.failed', {
        payment_id: 'pay_1',
        subscription_ids: ['sub_1'],
        customer: { customer_id: 'cus_1' },
        metadata: { firebaseUid: 'uid_google_1' },
      }),
      'wh_1',
      { db: db as unknown as firestore.Firestore, now: () => now },
    );
    expect(dup.duplicate).toBe(true);
    expect(dup.updated).toBe(false);
    expect(db.getDocData('users/uid_google_1/subscription/current')?.plan).toBe('pro');
  });

  it('resolves user via Firebase Auth email lookup when metadata is missing (Google/Email parity)', async () => {
    const db = new InMemoryFirestore();
    const now = new Date('2026-12-13T10:00:00.000Z');

    const outcome = await processDodoWebhookEvent(
      makeEvent('subscription.active', {
        subscription_id: 'sub_email_2',
        status: 'active',
        next_billing_date: '2027-01-13T10:00:00.000Z',
        cancel_at_next_billing_date: false,
        customer: { customer_id: 'cus_2', email: 'athlete@example.com' },
        metadata: {},
      }),
      'wh_2',
      {
        db: db as unknown as firestore.Firestore,
        now: () => now,
        getUserByEmail: async (email) =>
          email === 'athlete@example.com' ? { uid: 'uid_email_2' } : null,
      },
    );

    expect(outcome.updated).toBe(true);
    expect(outcome.uid).toBe('uid_email_2');
    expect(db.getDocData('users/uid_email_2/subscription/current')?.plan).toBe('pro');
  });

  it('does not grant Pro on subscription.updated(active) alone to an unpaid user', async () => {
    const db = new InMemoryFirestore();
    const now = new Date('2026-12-13T10:00:00.000Z');

    const outcome = await processDodoWebhookEvent(
      makeEvent('subscription.updated', {
        subscription_id: 'sub_unpaid',
        status: 'active',
        next_billing_date: '2027-01-13T10:00:00.000Z',
        customer: { customer_id: 'cus_3' },
        metadata: { firebaseUid: 'uid_unpaid' },
      }),
      'wh_3',
      { db: db as unknown as firestore.Firestore, now: () => now },
    );

    expect(outcome.updated).toBe(false);
    expect(db.getDocData('users/uid_unpaid/subscription/current')).toBeUndefined();
  });

  it('handles cancellation at period end via subscription.updated or subscription.cancelled while keeping Pro until renewsAt', async () => {
    const db = new InMemoryFirestore();
    const now = new Date('2026-12-13T10:00:00.000Z');
    db.seed('users/uid_cancel/subscription/current', {
      plan: 'pro',
      status: 'active',
      renewsAt: '2027-01-13T10:00:00.000Z',
      cancelAtPeriodEnd: false,
      dodoCustomerId: 'cus_cancel',
      dodoSubscriptionId: 'sub_cancel',
    });

    await processDodoWebhookEvent(
      makeEvent('subscription.updated', {
        subscription_id: 'sub_cancel',
        status: 'active',
        cancel_at_next_billing_date: true,
        next_billing_date: '2027-01-13T10:00:00.000Z',
        customer: { customer_id: 'cus_cancel' },
        metadata: { firebaseUid: 'uid_cancel' },
      }),
      'wh_cancel_update',
      { db: db as unknown as firestore.Firestore, now: () => now },
    );

    const subAfterUpdate = db.getDocData('users/uid_cancel/subscription/current');
    expect(subAfterUpdate?.plan).toBe('pro');
    expect(subAfterUpdate?.status).toBe('cancelled');
    expect(subAfterUpdate?.cancelAtPeriodEnd).toBe(true);
    expect(subAfterUpdate?.renewsAt).toBe('2027-01-13T10:00:00.000Z');

    // Also verify subscription.expired immediately revokes to free
    await processDodoWebhookEvent(
      makeEvent('subscription.expired', {
        subscription_id: 'sub_cancel',
        status: 'expired',
        customer: { customer_id: 'cus_cancel' },
        metadata: { firebaseUid: 'uid_cancel' },
      }),
      'wh_cancel_expire',
      { db: db as unknown as firestore.Firestore, now: () => now },
    );

    const subAfterExpire = db.getDocData('users/uid_cancel/subscription/current');
    expect(subAfterExpire?.plan).toBe('free');
    expect(subAfterExpire?.status).toBe('expired');
    expect(subAfterExpire?.cancelAtPeriodEnd).toBe(false);

    const userAfterExpire = db.getDocData('users/uid_cancel');
    expect(userAfterExpire?.plan).toBe('free');
    expect(userAfterExpire?.isPro).toBe(false);
    expect(userAfterExpire?.subscriptionStatus).toBe('expired');
  });

  it('ignores failure/cancellation webhooks from a stale non-active subscriptionId', async () => {
    const db = new InMemoryFirestore();
    const now = new Date('2026-12-13T10:00:00.000Z');
    db.seed('users/uid_stale/subscription/current', {
      plan: 'pro',
      status: 'active',
      renewsAt: '2027-01-13T10:00:00.000Z',
      cancelAtPeriodEnd: false,
      dodoCustomerId: 'cus_stale',
      dodoSubscriptionId: 'sub_current',
    });

    const outcome = await processDodoWebhookEvent(
      makeEvent('payment.failed', {
        payment_id: 'pay_old_fail',
        subscription_ids: ['sub_old_abandoned'],
        customer: { customer_id: 'cus_stale' },
        metadata: { firebaseUid: 'uid_stale' },
      }),
      'wh_stale_fail',
      { db: db as unknown as firestore.Firestore, now: () => now },
    );

    expect(outcome.updated).toBe(false);
    expect(db.getDocData('users/uid_stale/subscription/current')?.plan).toBe('pro');
    expect(db.getDocData('users/uid_stale/subscription/current')?.dodoSubscriptionId).toBe(
      'sub_current',
    );
  });
});
