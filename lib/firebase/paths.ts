/**
 * Firestore document paths require an even number of path segments.
 * Each user's single subscription document under `users/{uid}/subscription`
 * is stored at `users/{uid}/subscription/current`.
 */
export const subscriptionDocSegments = (uid: string): [string, string, string, string] => [
  'users',
  uid,
  'subscription',
  'current',
];

export const subscriptionDocPath = (uid: string): string => `users/${uid}/subscription/current`;

export const webhookIdempotencyDocPath = (webhookId: string): string =>
  `webhook_events/${webhookId}`;
