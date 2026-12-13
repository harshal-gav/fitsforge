import { create } from 'zustand';
import { createEmptyBundle, getFitnessStorage } from '@/lib/storage';
import { setClientSessionCookies } from '@/lib/utils/cookies';
import type {
  AssistantMessage,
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

interface AppState {
  uid: string | null;
  hydrated: boolean;
  hydrating: boolean;
  bundle: UserFitnessBundle;
  hydrateForUser: (uid: string) => Promise<void>;
  resetState: () => void;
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
  removeFoodLog: (entryId: string) => Promise<void>;
  addCustomFood: (food: FoodItem) => Promise<void>;
  addWaterMl: (dateKey: string, deltaMl: number) => Promise<void>;
  setMealPlan: (plan: MealPlan) => Promise<void>;
  swapPlannedMeal: (dayIndex: number, slot: MealSlot, meal: PlannedMeal) => Promise<void>;
  toggleGroceryItem: (foodId: string) => Promise<void>;
  addProgressEntry: (entry: BodyProgressEntry) => Promise<void>;
  removeProgressEntry: (entryId: string) => Promise<void>;
  appendAssistantMessages: (messages: AssistantMessage[]) => Promise<void>;
  clearAssistantHistory: () => Promise<void>;
  importBundle: (bundle: UserFitnessBundle) => Promise<void>;
  clearAllUserData: () => Promise<void>;
}

async function persistBundle(uid: string | null, bundle: UserFitnessBundle): Promise<void> {
  if (!uid) return;
  await getFitnessStorage().saveBundle(uid, bundle);
}

export const useAppStore = create<AppState>((set, get) => ({
  uid: null,
  hydrated: false,
  hydrating: false,
  bundle: createEmptyBundle(),

  hydrateForUser: async (uid: string) => {
    const state = get();
    if (state.uid === uid && state.hydrated) {
      return;
    }
    set({ hydrating: true, uid });
    const bundle = await getFitnessStorage().getBundle(uid);
    setClientSessionCookies(true, Boolean(bundle.profile?.onboarded));
    set({
      uid,
      bundle,
      hydrated: true,
      hydrating: false,
    });
  },

  resetState: () => {
    set({
      uid: null,
      hydrated: false,
      hydrating: false,
      bundle: createEmptyBundle(),
    });
  },

  saveProfile: async (profile) => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = { ...bundle, profile };
    set({ bundle: updated });
    setClientSessionCookies(Boolean(uid), Boolean(profile.onboarded));
    await persistBundle(uid, updated);
  },

  updateUnits: async (unitSystem) => {
    const { uid, bundle } = get();
    if (!bundle.profile) return;
    const updatedProfile: UserProfile = {
      ...bundle.profile,
      unitSystem,
      updatedAt: new Date().toISOString(),
    };
    const updated: UserFitnessBundle = { ...bundle, profile: updatedProfile };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  setWorkoutPlan: async (workoutPlan) => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = { ...bundle, workoutPlan };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  swapPlannedExercise: async (dayId, plannedExerciseId, replacement) => {
    const { uid, bundle } = get();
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
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  addWorkoutLog: async (log) => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = {
      ...bundle,
      workoutLogs: [log, ...bundle.workoutLogs],
    };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  addFoodLog: async (entry) => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = {
      ...bundle,
      foodLogs: [entry, ...bundle.foodLogs],
    };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  removeFoodLog: async (entryId) => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = {
      ...bundle,
      foodLogs: bundle.foodLogs.filter((item) => item.id !== entryId),
    };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  addCustomFood: async (food) => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = {
      ...bundle,
      customFoods: [food, ...bundle.customFoods],
    };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  addWaterMl: async (dateKey, deltaMl) => {
    const { uid, bundle } = get();
    const existing = bundle.waterLogs.find((w) => w.date === dateKey);
    const nextMl = Math.max(0, (existing?.ml ?? 0) + deltaMl);
    const waterLogs = existing
      ? bundle.waterLogs.map((w) => (w.date === dateKey ? { ...w, ml: nextMl } : w))
      : [{ date: dateKey, ml: nextMl }, ...bundle.waterLogs];
    const updated: UserFitnessBundle = { ...bundle, waterLogs };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  setMealPlan: async (mealPlan) => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = { ...bundle, mealPlan };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  swapPlannedMeal: async (dayIndex, slot, meal) => {
    const { uid, bundle } = get();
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
    const updated: UserFitnessBundle = {
      ...bundle,
      mealPlan: {
        ...bundle.mealPlan,
        days: updatedDays,
      },
    };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  toggleGroceryItem: async (foodId) => {
    const { uid, bundle } = get();
    if (!bundle.mealPlan) return;
    const updatedPlan: MealPlan = {
      ...bundle.mealPlan,
      groceryList: bundle.mealPlan.groceryList.map((item) =>
        item.foodId === foodId ? { ...item, checked: !item.checked } : item,
      ),
    };
    const updated: UserFitnessBundle = { ...bundle, mealPlan: updatedPlan };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  addProgressEntry: async (entry) => {
    const { uid, bundle } = get();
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
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  removeProgressEntry: async (entryId) => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = {
      ...bundle,
      progressEntries: bundle.progressEntries.filter((e) => e.id !== entryId),
    };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  appendAssistantMessages: async (messages) => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = {
      ...bundle,
      assistantHistory: [...bundle.assistantHistory, ...messages].slice(-60),
    };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  clearAssistantHistory: async () => {
    const { uid, bundle } = get();
    const updated: UserFitnessBundle = { ...bundle, assistantHistory: [] };
    set({ bundle: updated });
    await persistBundle(uid, updated);
  },

  importBundle: async (imported) => {
    const { uid } = get();
    set({ bundle: imported });
    setClientSessionCookies(Boolean(uid), Boolean(imported.profile?.onboarded));
    await persistBundle(uid, imported);
  },

  clearAllUserData: async () => {
    const { uid } = get();
    const empty = createEmptyBundle();
    set({ bundle: empty });
    setClientSessionCookies(Boolean(uid), false);
    if (uid) {
      await getFitnessStorage().clearBundle(uid);
    }
  },
}));
