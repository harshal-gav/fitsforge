/**
 * Top-level user document holding onboarding status, preferences, and nutrition/training profile.
 */
export const userDocSegments = (uid: string): [string, string] => ['users', uid];

export const userDocPath = (uid: string): string => `users/${uid}`;

export type FitnessDataDocId = 'workout_plan' | 'workout_logs' | 'nutrition' | 'meal_plan';

/**
 * Modular fitness/nutrition documents stored under `users/{uid}/fitness_data/{docId}`.
 */
export const fitnessDataDocSegments = (
  uid: string,
  docId: FitnessDataDocId,
): [string, string, string, string] => ['users', uid, 'fitness_data', docId];

export const progressEntriesCollectionSegments = (uid: string): [string, string, string] => [
  'users',
  uid,
  'progress_entries',
];

export const progressEntryDocSegments = (
  uid: string,
  entryId: string,
): [string, string, string, string] => ['users', uid, 'progress_entries', entryId];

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
