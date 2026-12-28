import { describe, expect, it } from 'vitest';
import {
  chooseSplitType,
  findAlternativeExercises,
  generateWorkoutPlan,
  getExerciseMuscleHubBySlug,
  getExerciseMuscleHubs,
} from '@/lib/generators/workoutGenerator';
import type { WorkoutLog } from '@/types';

describe('Workout generator', () => {
  it('picks appropriate splits from days per week and experience', () => {
    expect(chooseSplitType(3, 'beginner')).toBe('full_body');
    expect(chooseSplitType(4, 'intermediate')).toBe('upper_lower');
    expect(chooseSplitType(6, 'intermediate')).toBe('push_pull_legs');
    expect(chooseSplitType(5, 'beginner')).toBe('upper_lower');
  });

  it('generates exercises matching equipment and daysPerWeek', () => {
    const plan = generateWorkoutPlan({
      goal: 'build_muscle',
      experienceLevel: 'beginner',
      daysPerWeek: 3,
      equipment: ['dumbbells', 'bodyweight'],
      weightKg: 72,
    });

    expect(plan.days).toHaveLength(3);
    expect(plan.splitType).toBe('full_body');
    for (const day of plan.days) {
      expect(day.exercises.length).toBeGreaterThanOrEqual(4);
      for (const ex of day.exercises) {
        expect(['dumbbells', 'bodyweight']).toContain(ex.equipment);
      }
    }
  });

  it('applies progressive overload bumps when previous logs hit >= 10 reps', () => {
    const basePlan = generateWorkoutPlan({
      goal: 'build_muscle',
      experienceLevel: 'intermediate',
      daysPerWeek: 4,
      equipment: ['barbell', 'dumbbells', 'cable_machine'],
      weightKg: 80,
    });

    const firstEx = basePlan.days[0]!.exercises[0]!;
    const mockLog: WorkoutLog = {
      id: 'log-1',
      planId: basePlan.id,
      dayId: basePlan.days[0]!.id,
      dayTitle: basePlan.days[0]!.title,
      date: '2026-12-10',
      startedAt: '2026-12-10T08:00:00Z',
      completedAt: '2026-12-10T08:45:00Z',
      durationMinutes: 45,
      totalVolumeKg: 2400,
      exercises: [
        {
          exerciseSlug: firstEx.exerciseSlug,
          name: firstEx.name,
          sets: [
            { setNumber: 1, reps: 10, weightKg: 60, completed: true },
            { setNumber: 2, reps: 11, weightKg: 60, completed: true },
          ],
        },
      ],
    };

    const nextWeek = generateWorkoutPlan(
      {
        goal: 'build_muscle',
        experienceLevel: 'intermediate',
        daysPerWeek: 4,
        equipment: ['barbell', 'dumbbells', 'cable_machine'],
        weightKg: 80,
      },
      { weekNumber: 2, previousLogs: [mockLog] },
    );

    expect(nextWeek.weekNumber).toBe(2);
    expect(nextWeek.adaptationNotes?.length).toBeGreaterThan(0);
    const updatedEx = nextWeek.days[0]!.exercises.find(
      (e) => e.exerciseSlug === firstEx.exerciseSlug,
    );
    if (updatedEx && updatedEx.equipment !== 'bodyweight') {
      expect(updatedEx.targetWeightKg).toBe(62.5);
    }
  });

  it('finds swap alternatives for an exercise', () => {
    const alts = findAlternativeExercises('barbell-bench-press', 'Chest', [
      'dumbbells',
      'bodyweight',
    ]);
    expect(alts.length).toBeGreaterThan(0);
    expect(alts.every((a) => a.slug !== 'barbell-bench-press')).toBe(true);
  });

  it('exposes muscle group hubs with >= 5 exercises', () => {
    const hubs = getExerciseMuscleHubs();
    expect(hubs.length).toBeGreaterThanOrEqual(10);
    expect(hubs.every((h) => h.exercises.length >= 5)).toBe(true);
    expect(getExerciseMuscleHubBySlug(hubs[0]!.slug)?.muscle).toBe(hubs[0]!.muscle);
  });
});
