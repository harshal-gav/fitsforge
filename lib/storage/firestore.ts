import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase/client';
import {
  fitnessDataDocSegments,
  progressEntriesCollectionSegments,
  progressEntryDocSegments,
  userDocSegments,
} from '@/lib/firebase/paths';
import type {
  BodyProgressEntry,
  DailyWaterLog,
  FoodItem,
  FoodLogEntry,
  MealPlan,
  UserFitnessBundle,
  UserProfile,
  WorkoutLog,
  WorkoutPlan,
} from '@/types';
import {
  createEmptyBundle,
  type EnsureUserDocInput,
  type NutritionSlice,
  type StorageAdapter,
} from './adapter';

const LEGACY_LOCALSTORAGE_PREFIX = 'fitsforge_bundle_v1_';
const LEGACY_INDEXEDDB_NAME = 'fitsforge_local_db';

/**
 * Recursively removes `undefined` fields (which Cloud Firestore rejects on writes)
 * while preserving arrays, nested records, primitives, and explicit `null` values.
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }

  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefinedDeep(val);
      }
    }
    return out as T;
  }

  return value;
}

/**
 * Removes any legacy browser-local fitness caches from earlier versions
 * so all user health data resides strictly in Cloud Firestore.
 */
export function purgeLegacyLocalFitnessData(): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(LEGACY_LOCALSTORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  try {
    if ('indexedDB' in window) {
      window.indexedDB.deleteDatabase(LEGACY_INDEXEDDB_NAME);
    }
  } catch {
    // Ignore IndexedDB errors
  }
}

function requireFirestoreDb(): Firestore {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Firebase Firestore is not configured.');
  }
  return db;
}

export class FirestoreStorageAdapter implements StorageAdapter {
  async ensureUserDocument(user: EnsureUserDocInput): Promise<void> {
    const db = requireFirestoreDb();
    const userRef = doc(db, ...userDocSegments(user.uid));
    const snap = await getDoc(userRef);
    if (snap.exists()) return;

    const nowIso = new Date().toISOString();
    const fallbackName = user.displayName?.trim() || user.email?.split('@')[0] || 'Athlete';
    await setDoc(
      userRef,
      stripUndefinedDeep({
        version: 1,
        uid: user.uid,
        email: user.email ?? '',
        displayName: fallbackName,
        plan: 'free',
        isPro: false,
        subscriptionStatus: 'free',
        onboarded: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      }),
    );
  }

  async getBundle(uid: string): Promise<UserFitnessBundle> {
    purgeLegacyLocalFitnessData();
    const db = requireFirestoreDb();

    const [userSnap, workoutPlanSnap, workoutLogsSnap, nutritionSnap, mealPlanSnap, progressSnap] =
      await Promise.all([
        getDoc(doc(db, ...userDocSegments(uid))),
        getDoc(doc(db, ...fitnessDataDocSegments(uid, 'workout_plan'))),
        getDoc(doc(db, ...fitnessDataDocSegments(uid, 'workout_logs'))),
        getDoc(doc(db, ...fitnessDataDocSegments(uid, 'nutrition'))),
        getDoc(doc(db, ...fitnessDataDocSegments(uid, 'meal_plan'))),
        getDocs(collection(db, ...progressEntriesCollectionSegments(uid))),
      ]);

    const base = createEmptyBundle();
    const userData = userSnap.exists()
      ? (userSnap.data() as { profile?: UserProfile | null; updatedAt?: string })
      : undefined;
    const wpData = workoutPlanSnap.exists()
      ? (workoutPlanSnap.data() as { workoutPlan?: WorkoutPlan | null })
      : undefined;
    const wlData = workoutLogsSnap.exists()
      ? (workoutLogsSnap.data() as { workoutLogs?: WorkoutLog[] })
      : undefined;
    const nutData = nutritionSnap.exists()
      ? (nutritionSnap.data() as Partial<NutritionSlice>)
      : undefined;
    const mpData = mealPlanSnap.exists()
      ? (mealPlanSnap.data() as { mealPlan?: MealPlan | null })
      : undefined;

    const progressEntries = progressSnap.docs
      .map((d) => d.data() as BodyProgressEntry)
      .sort((a, b) => b.date.localeCompare(a.date));

    return {
      ...base,
      version: 1,
      exportedAt: userData?.updatedAt ?? base.exportedAt,
      profile: userData?.profile ?? null,
      workoutPlan: wpData?.workoutPlan ?? null,
      workoutLogs: Array.isArray(wlData?.workoutLogs) ? wlData.workoutLogs : [],
      customFoods: Array.isArray(nutData?.customFoods) ? (nutData.customFoods as FoodItem[]) : [],
      foodLogs: Array.isArray(nutData?.foodLogs) ? (nutData.foodLogs as FoodLogEntry[]) : [],
      waterLogs: Array.isArray(nutData?.waterLogs) ? (nutData.waterLogs as DailyWaterLog[]) : [],
      mealPlan: mpData?.mealPlan ?? null,
      progressEntries,
    };
  }

  async saveProfile(uid: string, profile: UserProfile): Promise<void> {
    const db = requireFirestoreDb();
    const nowIso = new Date().toISOString();
    await setDoc(
      doc(db, ...userDocSegments(uid)),
      stripUndefinedDeep({
        version: 1,
        uid,
        email: profile.email,
        displayName: profile.displayName,
        onboarded: profile.onboarded,
        updatedAt: nowIso,
        profile,
      }),
      { merge: true },
    );
  }

  async saveWorkoutPlan(uid: string, workoutPlan: WorkoutPlan | null): Promise<void> {
    const db = requireFirestoreDb();
    await setDoc(
      doc(db, ...fitnessDataDocSegments(uid, 'workout_plan')),
      stripUndefinedDeep({
        workoutPlan,
        updatedAt: new Date().toISOString(),
      }),
    );
  }

  async saveWorkoutLogs(uid: string, workoutLogs: WorkoutLog[]): Promise<void> {
    const db = requireFirestoreDb();
    await setDoc(
      doc(db, ...fitnessDataDocSegments(uid, 'workout_logs')),
      stripUndefinedDeep({
        workoutLogs,
        updatedAt: new Date().toISOString(),
      }),
    );
  }

  async saveNutrition(uid: string, nutrition: NutritionSlice): Promise<void> {
    const db = requireFirestoreDb();
    await setDoc(
      doc(db, ...fitnessDataDocSegments(uid, 'nutrition')),
      stripUndefinedDeep({
        customFoods: nutrition.customFoods,
        foodLogs: nutrition.foodLogs,
        waterLogs: nutrition.waterLogs,
        updatedAt: new Date().toISOString(),
      }),
    );
  }

  async saveMealPlan(uid: string, mealPlan: MealPlan | null): Promise<void> {
    const db = requireFirestoreDb();
    await setDoc(
      doc(db, ...fitnessDataDocSegments(uid, 'meal_plan')),
      stripUndefinedDeep({
        mealPlan,
        updatedAt: new Date().toISOString(),
      }),
    );
  }

  async upsertProgressEntry(uid: string, entry: BodyProgressEntry): Promise<void> {
    const db = requireFirestoreDb();
    await setDoc(doc(db, ...progressEntryDocSegments(uid, entry.id)), stripUndefinedDeep(entry));
  }

  async deleteProgressEntry(uid: string, entryId: string): Promise<void> {
    const db = requireFirestoreDb();
    await deleteDoc(doc(db, ...progressEntryDocSegments(uid, entryId)));
  }

  async saveBundle(uid: string, bundle: UserFitnessBundle): Promise<void> {
    const db = requireFirestoreDb();
    const nowIso = new Date().toISOString();

    // Sync progress_entries subcollection so removals in imported backup are reflected cleanly
    const existingProgress = await getDocs(
      collection(db, ...progressEntriesCollectionSegments(uid)),
    );
    const incomingIds = new Set(bundle.progressEntries.map((entry) => entry.id));
    const deletions = existingProgress.docs
      .filter((d) => !incomingIds.has(d.id))
      .map((d) => deleteDoc(d.ref));

    const userDocOp = setDoc(
      doc(db, ...userDocSegments(uid)),
      stripUndefinedDeep({
        version: 1,
        uid,
        email: bundle.profile?.email ?? '',
        displayName: bundle.profile?.displayName ?? '',
        onboarded: Boolean(bundle.profile?.onboarded),
        updatedAt: nowIso,
        profile: bundle.profile,
      }),
      { merge: true },
    );

    const sliceOps = [
      this.saveWorkoutPlan(uid, bundle.workoutPlan),
      this.saveWorkoutLogs(uid, bundle.workoutLogs),
      this.saveNutrition(uid, {
        customFoods: bundle.customFoods,
        foodLogs: bundle.foodLogs,
        waterLogs: bundle.waterLogs,
      }),
      this.saveMealPlan(uid, bundle.mealPlan),
    ];

    const entryOps = bundle.progressEntries.map((entry) => this.upsertProgressEntry(uid, entry));

    await Promise.all([userDocOp, ...deletions, ...sliceOps, ...entryOps]);
  }

  async clearBundle(uid: string): Promise<void> {
    purgeLegacyLocalFitnessData();
    const db = requireFirestoreDb();
    const progressSnap = await getDocs(collection(db, ...progressEntriesCollectionSegments(uid)));

    await Promise.all([
      ...progressSnap.docs.map((d) => deleteDoc(d.ref)),
      deleteDoc(doc(db, ...fitnessDataDocSegments(uid, 'workout_plan'))),
      deleteDoc(doc(db, ...fitnessDataDocSegments(uid, 'workout_logs'))),
      deleteDoc(doc(db, ...fitnessDataDocSegments(uid, 'nutrition'))),
      deleteDoc(doc(db, ...fitnessDataDocSegments(uid, 'meal_plan'))),
      deleteDoc(doc(db, ...userDocSegments(uid))),
    ]);
  }
}
