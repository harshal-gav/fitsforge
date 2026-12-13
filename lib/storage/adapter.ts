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

export interface NutritionSlice {
  customFoods: FoodItem[];
  foodLogs: FoodLogEntry[];
  waterLogs: DailyWaterLog[];
}

export interface EnsureUserDocInput {
  uid: string;
  email?: string | null;
  displayName?: string | null;
}

export interface StorageAdapter {
  ensureUserDocument(user: EnsureUserDocInput): Promise<void>;
  getBundle(uid: string): Promise<UserFitnessBundle>;
  saveBundle(uid: string, bundle: UserFitnessBundle): Promise<void>;
  clearBundle(uid: string): Promise<void>;
  saveProfile(uid: string, profile: UserProfile): Promise<void>;
  saveWorkoutPlan(uid: string, workoutPlan: WorkoutPlan | null): Promise<void>;
  saveWorkoutLogs(uid: string, workoutLogs: WorkoutLog[]): Promise<void>;
  saveNutrition(uid: string, nutrition: NutritionSlice): Promise<void>;
  saveMealPlan(uid: string, mealPlan: MealPlan | null): Promise<void>;
  upsertProgressEntry(uid: string, entry: BodyProgressEntry): Promise<void>;
  deleteProgressEntry(uid: string, entryId: string): Promise<void>;
}

export function createEmptyBundle(): UserFitnessBundle {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: null,
    workoutPlan: null,
    workoutLogs: [],
    customFoods: [],
    foodLogs: [],
    waterLogs: [],
    mealPlan: null,
    progressEntries: [],
  };
}
