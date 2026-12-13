import { create } from 'zustand';
import { createEmptyBundle, getFitnessStorage } from '@/lib/storage';
import { setClientSessionCookies } from '@/lib/utils/cookies';
import { useToastStore } from '@/store/useToastStore';
import type {
  BodyProgressEntry,
  FoodItem,
  FoodLogEntry,
  MealPlan,
  MealSlot,
  PlannedExercise,
  PlannedMeal,
  UnitSystem,
  UserFitnessBundle,
  UserProfile,
  WorkoutLog,
  WorkoutPlan,
} from '@/types';

interface CompleteOnboardingPayload {
  profile: UserProfile;
  workoutPlan: WorkoutPlan;
  mealPlan: MealPlan;
  initialProgress: BodyProgressEntry;
}

interface AppState {
  uid: string | null;
  hydrated: boolean;
  hydrating: boolean;
  pendingWrites: number;
  syncError: string | null;
  bundle: UserFitnessBundle;
  hydrateForUser: (uid: string, force?: boolean) => Promise<void>;
  refreshFromCloud: () => Promise<void>;
  resetState: () => void;
  completeOnboarding: (payload: CompleteOnboardingPayload) => Promise<void>;
  saveProfile: (profile: UserProfile) => Promise<void>;
  updateUnits: (unitSystem: UnitSystem) => Promise<void>;
  setWorkoutPlan: (plan: WorkoutPlan) => Promise<void>;
  swapPlannedExercise: (
    dayId: string,
    plannedExerciseId: string,
    replacement: PlannedExercise,
  ) => Promise<void>;
  addWorkoutLog: (log: WorkoutLog) => Promise<void>;
  addFoodLog: (entry: FoodLogEntry) => Promise<void>;
  addFoodLogs: (entries: FoodLogEntry[]) => Promise<void>;
  removeFoodLog: (entryId: string) => Promise<void>;
  addCustomFood: (food: FoodItem) => Promise<void>;
  addWaterMl: (dateKey: string, deltaMl: number) => Promise<void>;
  setMealPlan: (plan: MealPlan) => Promise<void>;
  swapPlannedMeal: (dayIndex: number, slot: MealSlot, meal: PlannedMeal) => Promise<void>;
  toggleGroceryItem: (foodId: string) => Promise<void>;
  addProgressEntry: (entry: BodyProgressEntry) => Promise<void>;
  removeProgressEntry: (entryId: string) => Promise<void>;
  importBundle: (bundle: UserFitnessBundle) => Promise<void>;
  clearAllUserData: () => Promise<void>;
}

function formatFirestoreError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  if (code === 'permission-denied') {
    return 'Firestore access denied. Please publish the latest firestore.rules in Firebase Console.';
  }
  if (code === 'unavailable') {
    return 'Unable to reach Cloud Firestore. Check your connection and try again.';
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return 'Could not sync data with Cloud Firestore.';
}

async function runCloudMutation(
  get: () => AppState,
  set: (partial: Partial<AppState> | ((state: AppState) => Partial<AppState>)) => void,
  nextBundle: UserFitnessBundle,
  persistFn: (uid: string, updated: UserFitnessBundle) => Promise<void>,
): Promise<void> {
  const { uid, bundle: prevBundle } = get();
  if (!uid) {
    throw new Error('You must be signed in to save fitness data.');
  }

  set((s) => ({
    bundle: nextBundle,
    pendingWrites: s.pendingWrites + 1,
    syncError: null,
  }));
  setClientSessionCookies(true, Boolean(nextBundle.profile?.onboarded));

  try {
    await persistFn(uid, nextBundle);
  } catch (error) {
    set({ bundle: prevBundle });
    setClientSessionCookies(true, Boolean(prevBundle.profile?.onboarded));
    const message = formatFirestoreError(error);
    useToastStore.getState().pushToast({
      title: 'Cloud sync failed',
      description: message,
      variant: 'error',
    });
    throw error;
  } finally {
    set((s) => ({ pendingWrites: Math.max(0, s.pendingWrites - 1) }));
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  uid: null,
  hydrated: false,
  hydrating: false,
  pendingWrites: 0,
  syncError: null,
  bundle: createEmptyBundle(),

  hydrateForUser: async (uid: string, force = false) => {
    const state = get();
    if (!force && state.uid === uid && state.hydrated && !state.syncError) {
      return;
    }

    set({ hydrating: true, uid, syncError: null });
    try {
      const bundle = await getFitnessStorage().getBundle(uid);
      setClientSessionCookies(true, Boolean(bundle.profile?.onboarded));
      set({
        uid,
        bundle,
        hydrated: true,
        hydrating: false,
        syncError: null,
      });
    } catch (error) {
      set({
        uid,
        hydrated: false,
        hydrating: false,
        syncError: formatFirestoreError(error),
      });
    }
  },

  refreshFromCloud: async () => {
    const { uid, hydrated, hydrating, pendingWrites } = get();
    if (!uid || !hydrated || hydrating || pendingWrites > 0) {
      return;
    }
    try {
      const bundle = await getFitnessStorage().getBundle(uid);
      if (get().uid !== uid || get().pendingWrites > 0) return;
      setClientSessionCookies(true, Boolean(bundle.profile?.onboarded));
      set({ bundle, syncError: null });
    } catch {
      // Preserve in-memory state on background focus sync failures
    }
  },

  resetState: () => {
    set({
      uid: null,
      hydrated: false,
      hydrating: false,
      pendingWrites: 0,
      syncError: null,
      bundle: createEmptyBundle(),
    });
  },

  completeOnboarding: async ({ profile, workoutPlan, mealPlan, initialProgress }) => {
    const { bundle } = get();
    const filtered = bundle.progressEntries.filter((p) => p.id !== initialProgress.id);
    const nextEntries = [initialProgress, ...filtered].sort((a, b) => b.date.localeCompare(a.date));
    const updated: UserFitnessBundle = {
      ...bundle,
      profile,
      workoutPlan,
      mealPlan,
      progressEntries: nextEntries,
    };

    await runCloudMutation(get, set, updated, async (uid) => {
      const storage = getFitnessStorage();
      await Promise.all([
        storage.saveWorkoutPlan(uid, workoutPlan),
        storage.saveMealPlan(uid, mealPlan),
        storage.upsertProgressEntry(uid, initialProgress),
      ]);
      // Mark profile onboarded last once initial plans are safely stored in Firestore
      await storage.saveProfile(uid, profile);
    });
  },

  saveProfile: async (profile) => {
    const { bundle } = get();
    const updated: UserFitnessBundle = { ...bundle, profile };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveProfile(uid, profile),
    );
  },

  updateUnits: async (unitSystem) => {
    const { bundle } = get();
    if (!bundle.profile) return;
    const updatedProfile: UserProfile = {
      ...bundle.profile,
      unitSystem,
      updatedAt: new Date().toISOString(),
    };
    const updated: UserFitnessBundle = { ...bundle, profile: updatedProfile };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveProfile(uid, updatedProfile),
    );
  },

  setWorkoutPlan: async (workoutPlan) => {
    const { bundle } = get();
    const updated: UserFitnessBundle = { ...bundle, workoutPlan };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveWorkoutPlan(uid, workoutPlan),
    );
  },

  swapPlannedExercise: async (dayId, plannedExerciseId, replacement) => {
    const { bundle } = get();
    if (!bundle.workoutPlan) return;
    const updatedPlan: WorkoutPlan = {
      ...bundle.workoutPlan,
      days: bundle.workoutPlan.days.map((day) => {
        if (day.id !== dayId) return day;
        return {
          ...day,
          exercises: day.exercises.map((ex) => (ex.id === plannedExerciseId ? replacement : ex)),
        };
      }),
    };
    const updated: UserFitnessBundle = { ...bundle, workoutPlan: updatedPlan };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveWorkoutPlan(uid, updatedPlan),
    );
  },

  addWorkoutLog: async (log) => {
    const { bundle } = get();
    const nextLogs = [log, ...bundle.workoutLogs];
    const updated: UserFitnessBundle = { ...bundle, workoutLogs: nextLogs };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveWorkoutLogs(uid, nextLogs),
    );
  },

  addFoodLog: async (entry) => {
    const { bundle } = get();
    const nextFoodLogs = [entry, ...bundle.foodLogs];
    const updated: UserFitnessBundle = { ...bundle, foodLogs: nextFoodLogs };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveNutrition(uid, {
        customFoods: updated.customFoods,
        foodLogs: nextFoodLogs,
        waterLogs: updated.waterLogs,
      }),
    );
  },

  addFoodLogs: async (entries) => {
    if (entries.length === 0) return;
    const { bundle } = get();
    const nextFoodLogs = [...entries, ...bundle.foodLogs];
    const updated: UserFitnessBundle = { ...bundle, foodLogs: nextFoodLogs };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveNutrition(uid, {
        customFoods: updated.customFoods,
        foodLogs: nextFoodLogs,
        waterLogs: updated.waterLogs,
      }),
    );
  },

  removeFoodLog: async (entryId) => {
    const { bundle } = get();
    const nextFoodLogs = bundle.foodLogs.filter((item) => item.id !== entryId);
    const updated: UserFitnessBundle = { ...bundle, foodLogs: nextFoodLogs };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveNutrition(uid, {
        customFoods: updated.customFoods,
        foodLogs: nextFoodLogs,
        waterLogs: updated.waterLogs,
      }),
    );
  },

  addCustomFood: async (food) => {
    const { bundle } = get();
    const nextCustomFoods = [food, ...bundle.customFoods];
    const updated: UserFitnessBundle = { ...bundle, customFoods: nextCustomFoods };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveNutrition(uid, {
        customFoods: nextCustomFoods,
        foodLogs: updated.foodLogs,
        waterLogs: updated.waterLogs,
      }),
    );
  },

  addWaterMl: async (dateKey, deltaMl) => {
    const { bundle } = get();
    const existing = bundle.waterLogs.find((w) => w.date === dateKey);
    const nextMl = Math.max(0, (existing?.ml ?? 0) + deltaMl);
    const waterLogs = existing
      ? bundle.waterLogs.map((w) => (w.date === dateKey ? { ...w, ml: nextMl } : w))
      : [{ date: dateKey, ml: nextMl }, ...bundle.waterLogs];
    const updated: UserFitnessBundle = { ...bundle, waterLogs };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveNutrition(uid, {
        customFoods: updated.customFoods,
        foodLogs: updated.foodLogs,
        waterLogs,
      }),
    );
  },

  setMealPlan: async (mealPlan) => {
    const { bundle } = get();
    const updated: UserFitnessBundle = { ...bundle, mealPlan };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveMealPlan(uid, mealPlan),
    );
  },

  swapPlannedMeal: async (dayIndex, slot, meal) => {
    const { bundle } = get();
    if (!bundle.mealPlan) return;
    const updatedDays = bundle.mealPlan.days.map((day) => {
      if (day.dayIndex !== dayIndex) return day;
      const nextMeals = { ...day.meals, [slot]: meal };
      const slots = Object.values(nextMeals);
      const totals = slots.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          proteinG: acc.proteinG + m.proteinG,
          carbsG: acc.carbsG + m.carbsG,
          fatG: acc.fatG + m.fatG,
        }),
        { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      );
      return { ...day, meals: nextMeals, totals };
    });
    const nextPlan: MealPlan = { ...bundle.mealPlan, days: updatedDays };
    const updated: UserFitnessBundle = { ...bundle, mealPlan: nextPlan };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveMealPlan(uid, nextPlan),
    );
  },

  toggleGroceryItem: async (foodId) => {
    const { bundle } = get();
    if (!bundle.mealPlan) return;
    const nextPlan: MealPlan = {
      ...bundle.mealPlan,
      groceryList: bundle.mealPlan.groceryList.map((item) =>
        item.foodId === foodId ? { ...item, checked: !item.checked } : item,
      ),
    };
    const updated: UserFitnessBundle = { ...bundle, mealPlan: nextPlan };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().saveMealPlan(uid, nextPlan),
    );
  },

  addProgressEntry: async (entry) => {
    const { bundle } = get();
    const filtered = bundle.progressEntries.filter((p) => p.id !== entry.id);
    const nextEntries = [entry, ...filtered].sort((a, b) => b.date.localeCompare(a.date));
    const nextProfile = bundle.profile
      ? {
          ...bundle.profile,
          weightKg: entry.weightKg,
          updatedAt: new Date().toISOString(),
        }
      : null;
    const updated: UserFitnessBundle = {
      ...bundle,
      profile: nextProfile,
      progressEntries: nextEntries,
    };

    await runCloudMutation(get, set, updated, async (uid) => {
      const storage = getFitnessStorage();
      await storage.upsertProgressEntry(uid, entry);
      if (nextProfile) {
        await storage.saveProfile(uid, nextProfile);
      }
    });
  },

  removeProgressEntry: async (entryId) => {
    const { bundle } = get();
    const updated: UserFitnessBundle = {
      ...bundle,
      progressEntries: bundle.progressEntries.filter((e) => e.id !== entryId),
    };
    await runCloudMutation(get, set, updated, (uid) =>
      getFitnessStorage().deleteProgressEntry(uid, entryId),
    );
  },

  importBundle: async (imported) => {
    await runCloudMutation(get, set, imported, (uid) =>
      getFitnessStorage().saveBundle(uid, imported),
    );
  },

  clearAllUserData: async () => {
    const empty = createEmptyBundle();
    await runCloudMutation(get, set, empty, (uid) => getFitnessStorage().clearBundle(uid));
  },
}));
