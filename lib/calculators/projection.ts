import type { BodyProgressEntry } from '@/types';
import { addDays, daysBetween, toDateKey } from '@/lib/utils/date';

export interface WeightTrendPoint {
  date: string;
  weightKg: number;
  movingAvgKg: number;
  isProjected?: boolean;
}

export interface GoalProjection {
  weeklyRateKg: number;
  estimatedDaysToGoal: number | null;
  projectedGoalDate: string | null;
  points: WeightTrendPoint[];
}

export function computeMovingAverage(
  entries: BodyProgressEntry[],
  windowSize = 7,
): WeightTrendPoint[] {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  return sorted.map((entry, idx) => {
    const start = Math.max(0, idx - windowSize + 1);
    const slice = sorted.slice(start, idx + 1);
    const avg = slice.reduce((sum, item) => sum + item.weightKg, 0) / slice.length;
    return {
      date: entry.date,
      weightKg: Number(entry.weightKg.toFixed(1)),
      movingAvgKg: Number(avg.toFixed(2)),
    };
  });
}

export function projectGoalWeight(
  entries: BodyProgressEntry[],
  currentWeightKg: number,
  targetWeightKg: number,
  dailyCalorieDelta: number,
): GoalProjection {
  const historical = computeMovingAverage(entries, 7);

  // Estimate weekly rate from recent trend if >= 2 points spanning >= 3 days
  let weeklyRateKg = (dailyCalorieDelta * 7) / 7700;

  if (historical.length >= 2) {
    const recent = historical.slice(-14);
    const first = recent[0];
    const last = recent[recent.length - 1];
    if (first && last) {
      const spanDays = daysBetween(first.date, last.date);
      if (spanDays >= 3) {
        const observedWeekly = ((last.movingAvgKg - first.movingAvgKg) / spanDays) * 7;
        // Blend observed rate with expected rate if moving toward goal
        const deltaToGoal = targetWeightKg - last.movingAvgKg;
        if (
          Math.sign(observedWeekly) === Math.sign(deltaToGoal) &&
          Math.abs(observedWeekly) >= 0.05
        ) {
          weeklyRateKg = Number(observedWeekly.toFixed(2));
        }
      }
    }
  }

  const latestPoint = historical[historical.length - 1];
  const anchorWeight = latestPoint ? latestPoint.weightKg : currentWeightKg;
  const anchorDate = latestPoint ? latestPoint.date : toDateKey();
  const remainingDelta = targetWeightKg - anchorWeight;

  // Ensure rate direction matches goal if user hasn't started trending yet
  if (Math.abs(remainingDelta) < 0.2) {
    return {
      weeklyRateKg: 0,
      estimatedDaysToGoal: 0,
      projectedGoalDate: anchorDate,
      points: historical,
    };
  }

  const effectiveWeeklyRate =
    Math.abs(weeklyRateKg) < 0.1 || Math.sign(weeklyRateKg) !== Math.sign(remainingDelta)
      ? Math.sign(remainingDelta) * 0.35
      : Math.max(-1.25, Math.min(1.25, weeklyRateKg));

  const weeksNeeded = Math.abs(remainingDelta / effectiveWeeklyRate);
  const estimatedDaysToGoal = Math.min(365, Math.max(7, Math.round(weeksNeeded * 7)));
  const projectedGoalDate = addDays(anchorDate, estimatedDaysToGoal);

  const projectedPoints: WeightTrendPoint[] = [...historical];
  const steps = Math.min(8, Math.max(2, Math.ceil(estimatedDaysToGoal / 14)));
  for (let i = 1; i <= steps; i++) {
    const frac = i / steps;
    const dayOffset = Math.round(estimatedDaysToGoal * frac);
    const projectedWeight = Number((anchorWeight + remainingDelta * frac).toFixed(1));
    projectedPoints.push({
      date: addDays(anchorDate, dayOffset),
      weightKg: projectedWeight,
      movingAvgKg: projectedWeight,
      isProjected: true,
    });
  }

  return {
    weeklyRateKg: Number(effectiveWeeklyRate.toFixed(2)),
    estimatedDaysToGoal,
    projectedGoalDate,
    points: projectedPoints,
  };
}
