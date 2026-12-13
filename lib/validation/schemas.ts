import { z } from 'zod';

export const fitnessGoalSchema = z.enum([
  'build_muscle',
  'lose_weight',
  'maintain',
  'general_fitness',
]);

export const biologicalSexSchema = z.enum(['male', 'female', 'other']);

export const activityLevelSchema = z.enum([
  'sedentary',
  'light',
  'moderate',
  'active',
  'very_active',
]);

export const experienceLevelSchema = z.enum(['beginner', 'intermediate', 'advanced']);

export const equipmentOptionSchema = z.enum([
  'bodyweight',
  'dumbbells',
  'barbell',
  'kettlebell',
  'resistance_bands',
  'pullup_bar',
  'cable_machine',
  'gym_machines',
]);

export const dietPreferenceSchema = z.enum([
  'omnivore',
  'vegetarian',
  'vegan',
  'eggetarian',
  'pescatarian',
  'keto',
  'halal',
]);

export const unitSystemSchema = z.enum(['metric', 'imperial']);

export const cuisinePreferenceSchema = z.enum(['mixed', 'indian', 'western', 'european']);

export const onboardingInputSchema = z.object({
  displayName: z.string().trim().min(1, 'Name is required').max(60),
  goal: fitnessGoalSchema,
  sex: biologicalSexSchema,
  age: z.number().int().min(13, 'Minimum age is 13').max(100, 'Maximum age is 100'),
  heightCm: z
    .number()
    .min(100, 'Height must be at least 100 cm')
    .max(250, 'Height must be under 250 cm'),
  weightKg: z
    .number()
    .min(30, 'Weight must be at least 30 kg')
    .max(300, 'Weight must be under 300 kg'),
  targetWeightKg: z.number().min(30).max(300),
  activityLevel: activityLevelSchema,
  experienceLevel: experienceLevelSchema,
  daysPerWeek: z.number().int().min(2).max(6),
  equipment: z.array(equipmentOptionSchema).min(1, 'Select at least one equipment option'),
  dietPreference: dietPreferenceSchema,
  allergies: z.array(z.string().max(40)).max(15),
  unitSystem: unitSystemSchema,
  cuisinePreference: cuisinePreferenceSchema,
});

export const customFoodInputSchema = z.object({
  name: z.string().trim().min(1, 'Food name is required').max(100),
  servingLabel: z.string().trim().min(1, 'Serving label is required').max(60),
  servingGrams: z.number().min(1).max(2000),
  calories: z.number().min(0).max(5000),
  proteinG: z.number().min(0).max(500),
  carbsG: z.number().min(0).max(500),
  fatG: z.number().min(0).max(500),
  fiberG: z.number().min(0).max(200).default(0),
});

export const quickAddCaloriesSchema = z.object({
  label: z.string().trim().min(1, 'Description is required').max(80),
  calories: z.number().min(1, 'Calories must be > 0').max(5000),
  proteinG: z.number().min(0).max(300).default(0),
  carbsG: z.number().min(0).max(500).default(0),
  fatG: z.number().min(0).max(300).default(0),
});

export const progressEntryInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  weightKg: z.number().min(25, 'Weight too low').max(350, 'Weight too high'),
  bodyFatPct: z.number().min(3).max(65).optional(),
  measurements: z
    .object({
      waistCm: z.number().min(40).max(200).optional(),
      chestCm: z.number().min(50).max(200).optional(),
      armsCm: z.number().min(15).max(80).optional(),
      thighsCm: z.number().min(25).max(120).optional(),
    })
    .optional(),
  photoDataUrl: z.string().max(2_500_000).optional(),
  notes: z.string().max(400).optional(),
});

export const checkoutRequestSchema = z.object({
  action: z.enum(['create', 'sync']).default('create'),
  returnPath: z.string().optional(),
  cancelPath: z.string().optional(),
});

export const portalRequestSchema = z.object({
  action: z.enum(['portal', 'cancel']).default('portal'),
  returnPath: z.string().optional(),
});

export const assistantRequestSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      }),
    )
    .max(12)
    .optional(),
  contextSummary: z.string().max(4000).optional(),
});

export const userFitnessBundleSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  profile: z.record(z.unknown()).nullable(),
  workoutPlan: z.record(z.unknown()).nullable(),
  workoutLogs: z.array(z.record(z.unknown())),
  customFoods: z.array(z.record(z.unknown())),
  foodLogs: z.array(z.record(z.unknown())),
  waterLogs: z.array(z.record(z.unknown())),
  mealPlan: z.record(z.unknown()).nullable(),
  progressEntries: z.array(z.record(z.unknown())),
  assistantHistory: z.array(z.record(z.unknown())).optional(),
});
