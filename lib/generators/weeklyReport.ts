import type {
  BodyProgressEntry,
  FoodLogEntry,
  UserProfile,
  WeeklyReport,
  WorkoutLog,
  WorkoutPlan,
} from '@/types';
import { addDays, getStartOfWeekKey, toDateKey } from '@/lib/utils/date';

export function computeActivityStreak(
  workoutLogs: WorkoutLog[],
  foodLogs: FoodLogEntry[],
  referenceDate: Date = new Date(),
): number {
  const activeDates = new Set<string>();
  for (const w of workoutLogs) activeDates.add(w.date);
  for (const f of foodLogs) activeDates.add(f.date);

  let streak = 0;
  const todayKey = toDateKey(referenceDate);

  // Allow today or yesterday as start of active streak
  let cursor = activeDates.has(todayKey) ? todayKey : addDays(todayKey, -1);
  while (activeDates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function generateWeeklyReport(params: {
  profile: UserProfile;
  workoutPlan: WorkoutPlan | null;
  workoutLogs: WorkoutLog[];
  foodLogs: FoodLogEntry[];
  progressEntries: BodyProgressEntry[];
  weekStart?: string;
}): WeeklyReport {
  const weekStart = params.weekStart ?? getStartOfWeekKey();
  const weekEnd = addDays(weekStart, 6);

  const weekWorkouts = params.workoutLogs.filter((w) => w.date >= weekStart && w.date <= weekEnd);
  const workoutsCompleted = weekWorkouts.length;
  const workoutsPlanned = params.workoutPlan?.days.length ?? params.profile.daysPerWeek;
  const totalVolumeKg = Math.round(weekWorkouts.reduce((sum, w) => sum + w.totalVolumeKg, 0));

  const weekFoods = params.foodLogs.filter((f) => f.date >= weekStart && f.date <= weekEnd);

  const foodsByDay = new Map<string, FoodLogEntry[]>();
  for (const entry of weekFoods) {
    const list = foodsByDay.get(entry.date) ?? [];
    list.push(entry);
    foodsByDay.set(entry.date, list);
  }

  const loggedDayCount = Math.max(1, foodsByDay.size);
  const sumMacros = weekFoods.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      proteinG: acc.proteinG + item.proteinG,
      carbsG: acc.carbsG + item.carbsG,
      fatG: acc.fatG + item.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );

  const avgCalories = foodsByDay.size > 0 ? Math.round(sumMacros.calories / loggedDayCount) : 0;
  const avgProteinG = foodsByDay.size > 0 ? Math.round(sumMacros.proteinG / loggedDayCount) : 0;
  const avgCarbsG = foodsByDay.size > 0 ? Math.round(sumMacros.carbsG / loggedDayCount) : 0;
  const avgFatG = foodsByDay.size > 0 ? Math.round(sumMacros.fatG / loggedDayCount) : 0;

  const sortedWeights = [...params.progressEntries]
    .filter((p) => p.date >= weekStart && p.date <= weekEnd)
    .sort((a, b) => a.date.localeCompare(b.date));

  const weightStartKg = sortedWeights[0]?.weightKg ?? null;
  const weightEndKg = sortedWeights[sortedWeights.length - 1]?.weightKg ?? null;
  const weightDeltaKg =
    weightStartKg !== null && weightEndKg !== null
      ? Number((weightEndKg - weightStartKg).toFixed(2))
      : null;

  const streakDays = computeActivityStreak(params.workoutLogs, params.foodLogs);

  const workoutScore = Math.min(1, workoutsCompleted / Math.max(1, workoutsPlanned));
  const calorieScore =
    avgCalories === 0
      ? 0
      : Math.max(
          0,
          1 -
            Math.abs(avgCalories - params.profile.dailyCalorieTarget) /
              params.profile.dailyCalorieTarget,
        );
  const proteinScore =
    avgProteinG === 0
      ? 0
      : Math.min(1, avgProteinG / Math.max(1, params.profile.macroTargets.proteinG));

  const adherenceScore = Math.round(
    (workoutScore * 0.4 + calorieScore * 0.35 + proteinScore * 0.25) * 100,
  );

  const highlights: string[] = [];
  const suggestions: string[] = [];

  if (workoutsCompleted >= workoutsPlanned) {
    highlights.push(
      `Hit 100% of planned sessions (${workoutsCompleted}/${workoutsPlanned}) with ${totalVolumeKg.toLocaleString()} kg lifted.`,
    );
  } else if (workoutsCompleted > 0) {
    highlights.push(
      `Completed ${workoutsCompleted} of ${workoutsPlanned} planned workouts (${totalVolumeKg.toLocaleString()} kg volume).`,
    );
    suggestions.push(
      'Schedule your remaining session(s) early in the day next week to hit full weekly frequency.',
    );
  } else {
    suggestions.push(
      'Log your first workout from the Workout Plan tab to unlock volume progression.',
    );
  }

  if (avgCalories > 0) {
    const diff = avgCalories - params.profile.dailyCalorieTarget;
    if (Math.abs(diff) <= 150) {
      highlights.push(
        `Nutrition intake stayed tightly aligned (${avgCalories} kcal/day vs ${params.profile.dailyCalorieTarget} target).`,
      );
    } else if (diff > 150) {
      suggestions.push(
        `Average intake ran +${diff} kcal above target; swap one calorie-dense snack for high-volume protein.`,
      );
    } else {
      suggestions.push(
        `Average intake ran ${Math.abs(diff)} kcal below target; add a protein-rich snack to protect recovery.`,
      );
    }
  } else {
    suggestions.push(
      'Log at least 4 days in the Nutrition Diary so calorie averages stay accurate.',
    );
  }

  if (avgProteinG > 0 && avgProteinG >= params.profile.macroTargets.proteinG * 0.9) {
    highlights.push(
      `Strong protein adherence at ${avgProteinG}g/day (${Math.round(
        (avgProteinG / params.profile.macroTargets.proteinG) * 100,
      )}% of goal).`,
    );
  } else if (avgProteinG > 0) {
    suggestions.push(
      `Boost daily protein by ~${Math.max(
        10,
        params.profile.macroTargets.proteinG - avgProteinG,
      )}g using Greek yogurt, paneer, tofu, eggs, or a whey/pea shake.`,
    );
  }

  if (weightDeltaKg !== null) {
    const sign = weightDeltaKg > 0 ? '+' : '';
    highlights.push(`Logged body weight change this week: ${sign}${weightDeltaKg} kg.`);
  }

  if (suggestions.length === 0) {
    suggestions.push(
      'Maintain current calorie targets and aim to add +1 rep or +2.5 kg on your main compound lifts next week.',
    );
  }

  return {
    weekStart,
    weekEnd,
    workoutsCompleted,
    workoutsPlanned,
    totalVolumeKg,
    avgCalories,
    targetCalories: params.profile.dailyCalorieTarget,
    avgProteinG,
    targetProteinG: params.profile.macroTargets.proteinG,
    avgCarbsG,
    avgFatG,
    weightStartKg,
    weightEndKg,
    weightDeltaKg,
    streakDays,
    adherenceScore,
    highlights,
    suggestions,
  };
}
