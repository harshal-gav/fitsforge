import type { UserFitnessBundle } from '@/types';

export interface StorageAdapter {
  getBundle(uid: string): Promise<UserFitnessBundle>;
  saveBundle(uid: string, bundle: UserFitnessBundle): Promise<void>;
  clearBundle(uid: string): Promise<void>;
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
    assistantHistory: [],
  };
}
