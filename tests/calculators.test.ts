import { describe, expect, it } from 'vitest';
import { computeBmr, computeCalorieTarget, computeTdee } from '@/lib/calculators/bmr';
import { computeMacroTargets, computeWaterTargetMl } from '@/lib/calculators/macros';
import { cmToFtIn, ftInToCm, kgToLb, lbToKg } from '@/lib/calculators/units';
import { computeMovingAverage, projectGoalWeight } from '@/lib/calculators/projection';

describe('BMR / TDEE / Calorie Target calculators', () => {
  it('computes Mifflin-St Jeor BMR accurately for male and female', () => {
    // 10*80 + 6.25*180 - 5*30 + 5 = 800 + 1125 - 150 + 5 = 1780
    expect(computeBmr({ weightKg: 80, heightCm: 180, age: 30, sex: 'male' })).toBe(1780);
    // 10*60 + 6.25*165 - 5*28 - 161 = 600 + 1031.25 - 140 - 161 = 1330.25 -> 1330
    expect(computeBmr({ weightKg: 60, heightCm: 165, age: 28, sex: 'female' })).toBe(1330);
  });

  it('computes TDEE and safe calorie floors', () => {
    const tdee = computeTdee(1780, 'moderate');
    expect(tdee).toBe(2759);
    expect(computeCalorieTarget(tdee, 'build_muscle', 'male')).toBe(3009);
    expect(computeCalorieTarget(tdee, 'lose_weight', 'male')).toBe(2309);
    expect(computeCalorieTarget(1400, 'lose_weight', 'female')).toBe(1200);
    expect(computeCalorieTarget(1600, 'lose_weight', 'male')).toBe(1500);
  });
});

describe('Macro & water target calculators', () => {
  it('computes balanced macros aligned to calorie target', () => {
    const macros = computeMacroTargets({
      calorieTarget: 2400,
      weightKg: 75,
      goal: 'build_muscle',
      dietPreference: 'omnivore',
    });
    expect(macros.proteinG).toBe(150);
    expect(macros.fatG).toBe(67);
    const totalCal = macros.proteinG * 4 + macros.carbsG * 4 + macros.fatG * 9;
    expect(Math.abs(totalCal - 2400)).toBeLessThan(15);
    expect(macros.fiberG).toBeGreaterThanOrEqual(25);
  });

  it('caps carbs cleanly for keto preference', () => {
    const keto = computeMacroTargets({
      calorieTarget: 2000,
      weightKg: 70,
      goal: 'lose_weight',
      dietPreference: 'keto',
    });
    expect(keto.carbsG).toBeLessThanOrEqual(40);
    expect(keto.fatG).toBeGreaterThan(100);
  });

  it('computes daily water target rounded to 250 ml', () => {
    const water = computeWaterTargetMl(70, 'moderate');
    expect(water % 250).toBe(0);
    expect(water).toBeGreaterThanOrEqual(2500);
  });
});

describe('Unit conversions & weight projections', () => {
  it('converts kg <-> lb and cm <-> ft/in round-trip cleanly', () => {
    expect(kgToLb(70)).toBeCloseTo(154.3, 1);
    expect(lbToKg(154.3)).toBeCloseTo(70, 0);
    expect(cmToFtIn(178)).toEqual({ feet: 5, inches: 10 });
    expect(ftInToCm(5, 10)).toBeCloseTo(177.8, 1);
  });

  it('computes moving average and goal projection', () => {
    const entries = [
      { id: '1', date: '2026-12-01', weightKg: 82.0, createdAt: '' },
      { id: '2', date: '2026-12-05', weightKg: 81.4, createdAt: '' },
      { id: '3', date: '2026-12-10', weightKg: 80.7, createdAt: '' },
    ];
    const ma = computeMovingAverage(entries, 7);
    expect(ma).toHaveLength(3);
    expect(ma[2]!.movingAvgKg).toBeLessThan(82.0);

    const projection = projectGoalWeight(entries, 80.7, 75, -450);
    expect(projection.estimatedDaysToGoal).toBeGreaterThan(0);
    expect(projection.projectedGoalDate).not.toBeNull();
    expect(projection.points.some((p) => p.isProjected)).toBe(true);
  });
});
