export type PlanTier = 'free' | 'pro';

export type SubscriptionStatus =
  'free' | 'active' | 'renewed' | 'on_hold' | 'cancelled' | 'expired' | 'failed' | 'past_due';

export interface SubscriptionState {
  plan: PlanTier;
  status: SubscriptionStatus;
  renewsAt: string | null;
  cancelAtPeriodEnd: boolean;
  dodoCustomerId: string | null;
  dodoSubscriptionId: string | null;
  lastEventId: string | null;
  updatedAt: string | null;
}

export type FitnessGoal = 'build_muscle' | 'lose_weight' | 'maintain' | 'general_fitness';

export type BiologicalSex = 'male' | 'female' | 'other';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type EquipmentOption =
  | 'bodyweight'
  | 'dumbbells'
  | 'barbell'
  | 'kettlebell'
  | 'resistance_bands'
  | 'pullup_bar'
  | 'cable_machine'
  | 'gym_machines';

export type DietPreference =
  'omnivore' | 'vegetarian' | 'vegan' | 'eggetarian' | 'pescatarian' | 'keto' | 'halal';

export type UnitSystem = 'metric' | 'imperial';

export type CuisinePreference = 'mixed' | 'indian' | 'western' | 'european';

export interface MacroTargets {
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  goal: FitnessGoal;
  sex: BiologicalSex;
  age: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  experienceLevel: ExperienceLevel;
  daysPerWeek: number;
  equipment: EquipmentOption[];
  dietPreference: DietPreference;
  allergies: string[];
  unitSystem: UnitSystem;
  cuisinePreference: CuisinePreference;
  bmr: number;
  tdee: number;
  dailyCalorieTarget: number;
  macroTargets: MacroTargets;
  waterTargetMl: number;
  onboarded: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SplitType = 'full_body' | 'upper_lower' | 'push_pull_legs';

export interface PlannedExercise {
  id: string;
  exerciseSlug: string;
  name: string;
  primaryMuscle: string;
  equipment: string;
  sets: number;
  reps: string;
  restSeconds: number;
  targetWeightKg?: number;
  progressionTip: string;
}

export interface WorkoutDay {
  id: string;
  dayIndex: number;
  title: string;
  focusMuscles: string[];
  estimatedMinutes: number;
  exercises: PlannedExercise[];
}

export interface WorkoutPlan {
  id: string;
  weekNumber: number;
  splitType: SplitType;
  goal: FitnessGoal;
  createdAt: string;
  days: WorkoutDay[];
  adaptationNotes?: string[];
}

export interface LoggedSet {
  setNumber: number;
  reps: number;
  weightKg: number;
  completed: boolean;
}

export interface LoggedExercise {
  exerciseSlug: string;
  name: string;
  sets: LoggedSet[];
}

export interface WorkoutLog {
  id: string;
  planId: string;
  dayId: string;
  dayTitle: string;
  date: string;
  startedAt: string;
  completedAt: string;
  durationMinutes: number;
  exercises: LoggedExercise[];
  totalVolumeKg: number;
  rpe?: number;
  notes?: string;
}

export type FoodRegion = 'indian' | 'uk' | 'european' | 'us' | 'global';

export interface Micronutrients {
  ironMg?: number;
  calciumMg?: number;
  potassiumMg?: number;
  vitaminCMg?: number;
  sodiumMg?: number;
}

export interface FoodItem {
  id: string;
  name: string;
  region: FoodRegion;
  category: string;
  servingLabel: string;
  servingGrams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  dietTags: DietPreference[];
  allergens: string[];
  micronutrients: Micronutrients;
  isCustom?: boolean;
}

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface FoodLogEntry {
  id: string;
  date: string;
  slot: MealSlot;
  foodId: string;
  foodName: string;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  micronutrients: Micronutrients;
  isQuickAdd?: boolean;
  loggedAt: string;
}

export interface DailyWaterLog {
  date: string;
  ml: number;
}

export interface PlannedMealItem {
  foodId: string;
  name: string;
  servings: number;
  servingLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

export interface PlannedMeal {
  id: string;
  slot: MealSlot;
  title: string;
  region: FoodRegion;
  items: PlannedMealItem[];
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  prepMinutes: number;
}

export interface MealPlanDay {
  dayIndex: number;
  dayName: string;
  meals: Record<MealSlot, PlannedMeal>;
  totals: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };
}

export interface GroceryItem {
  foodId: string;
  name: string;
  category: string;
  totalServings: number;
  unitLabel: string;
  checked: boolean;
}

export interface MealPlan {
  id: string;
  createdAt: string;
  targetCalories: number;
  days: MealPlanDay[];
  groceryList: GroceryItem[];
}

export interface BodyMeasurements {
  waistCm?: number;
  chestCm?: number;
  armsCm?: number;
  thighsCm?: number;
}

export interface BodyProgressEntry {
  id: string;
  date: string;
  weightKg: number;
  bodyFatPct?: number;
  measurements?: BodyMeasurements;
  photoDataUrl?: string;
  notes?: string;
  createdAt: string;
}

export interface Exercise {
  slug: string;
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: EquipmentOption;
  difficulty: ExperienceLevel;
  category: 'compound' | 'isolation' | 'cardio' | 'core' | 'mobility';
  instructions: string[];
  mistakes: string[];
  alternatives: string[];
  defaultSets: number;
  defaultReps: string;
  defaultRestSeconds: number;
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  workoutsCompleted: number;
  workoutsPlanned: number;
  totalVolumeKg: number;
  avgCalories: number;
  targetCalories: number;
  avgProteinG: number;
  targetProteinG: number;
  avgCarbsG: number;
  avgFatG: number;
  weightStartKg: number | null;
  weightEndKg: number | null;
  weightDeltaKg: number | null;
  streakDays: number;
  adherenceScore: number;
  highlights: string[];
  suggestions: string[];
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface UserFitnessBundle {
  version: 1;
  exportedAt: string;
  profile: UserProfile | null;
  workoutPlan: WorkoutPlan | null;
  workoutLogs: WorkoutLog[];
  customFoods: FoodItem[];
  foodLogs: FoodLogEntry[];
  waterLogs: DailyWaterLog[];
  mealPlan: MealPlan | null;
  progressEntries: BodyProgressEntry[];
  assistantHistory: AssistantMessage[];
}
