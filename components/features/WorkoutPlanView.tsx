'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, CalendarCheck2, Clock, Dumbbell, Play, RefreshCw } from 'lucide-react';
import { findAlternativeExercises, generateWorkoutPlan } from '@/lib/generators/workoutGenerator';
import { canUse, type GatedFeature } from '@/lib/config/features';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/useToast';
import { useUnits } from '@/hooks/useUnits';
import { useAppStore } from '@/store/useAppStore';
import { formatReadableDate } from '@/lib/utils/date';
import type { Exercise, PlannedExercise } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProGate } from '@/components/subscription/ProGate';

export function WorkoutPlanView() {
  const profile = useAppStore((s) => s.bundle.profile);
  const workoutPlan = useAppStore((s) => s.bundle.workoutPlan);
  const workoutLogs = useAppStore((s) => s.bundle.workoutLogs);
  const setWorkoutPlan = useAppStore((s) => s.setWorkoutPlan);
  const swapPlannedExercise = useAppStore((s) => s.swapPlannedExercise);
  const { plan: tier, loading: subLoading } = useSubscription();
  const { formatWeight, formatVolume } = useUnits();
  const { toast } = useToast();

  const [swapTarget, setSwapTarget] = useState<{
    dayId: string;
    exercise: PlannedExercise;
    alternatives: Exercise[];
  } | null>(null);
  const [gatedFeatureModal, setGatedFeatureModal] = useState<GatedFeature | null>(null);

  if (subLoading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (tier !== 'pro') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Custom Weekly Workouts &amp; Rest Timer
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Follow a workout plan made for your home or gym gear, track sets with a built-in rest
            timer, swap exercises in 1 tap, and level up weights every week with Pro ($9.99/mo).
          </p>
        </div>
        <ProGate feature="workout_tracker">
          <div />
        </ProGate>
        <p className="text-xs text-ink-muted">
          Want to learn exercise form for free?{' '}
          <Link href="/exercises" className="font-semibold text-accent-600 underline">
            Browse the 162+ Exercise Guides →
          </Link>
        </p>
      </div>
    );
  }

  if (!profile) return null;

  const handleGenerateInitial = async () => {
    const next = generateWorkoutPlan(profile);
    await setWorkoutPlan(next);
    toast({ title: 'Workout plan generated', variant: 'success' });
  };

  const handleAdaptiveRegen = async () => {
    if (!canUse(tier, 'adaptive_workout_regeneration')) {
      setGatedFeatureModal('adaptive_workout_regeneration');
      return;
    }
    const nextWeekNumber = (workoutPlan?.weekNumber ?? 1) + 1;
    const adapted = generateWorkoutPlan(profile, {
      weekNumber: nextWeekNumber,
      previousLogs: workoutLogs,
      variationSeed: nextWeekNumber,
    });
    await setWorkoutPlan(adapted);
    toast({
      title: `Week ${nextWeekNumber} plan adapted`,
      description: 'Updated weights & progression from your logged lifts.',
      variant: 'success',
    });
  };

  const openSwapModal = (dayId: string, exercise: PlannedExercise) => {
    if (!canUse(tier, 'exercise_swaps')) {
      setGatedFeatureModal('exercise_swaps');
      return;
    }
    const alts = findAlternativeExercises(
      exercise.exerciseSlug,
      exercise.primaryMuscle,
      profile.equipment,
    );
    setSwapTarget({ dayId, exercise, alternatives: alts });
  };

  const handleConfirmSwap = async (replacement: Exercise) => {
    if (!swapTarget) return;
    await swapPlannedExercise(swapTarget.dayId, swapTarget.exercise.id, {
      ...swapTarget.exercise,
      exerciseSlug: replacement.slug,
      name: replacement.name,
      primaryMuscle: replacement.primaryMuscle,
      equipment: replacement.equipment,
    });
    toast({
      title: 'Exercise swapped',
      description: `Replaced with ${replacement.name}`,
      variant: 'success',
    });
    setSwapTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-ink">Workout Plan</h1>
            {workoutPlan && (
              <Badge variant="accent">
                Week {workoutPlan.weekNumber} · {workoutPlan.splitType.replace(/_/g, ' ')}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Tailored for {profile.daysPerWeek} days/week ({profile.experienceLevel}) with your
            equipment.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleAdaptiveRegen}>
            <RefreshCw className="h-4 w-4" />
            Adaptive Next Week
          </Button>
          {!workoutPlan && <Button onClick={handleGenerateInitial}>Generate Plan</Button>}
        </div>
      </div>

      {workoutPlan?.adaptationNotes && workoutPlan.adaptationNotes.length > 0 && (
        <Card className="border-accent-500/30 bg-accent-500/5" padding="sm">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
            Weekly Adaptation Summary
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-ink-muted">
            {workoutPlan.adaptationNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </Card>
      )}

      {!workoutPlan ? (
        <EmptyState
          icon={<Dumbbell className="h-6 w-6" />}
          title="No active workout split yet"
          description="Generate a customized weekly training split with sets, reps, and progressive overload cues."
          action={<Button onClick={handleGenerateInitial}>Generate Workout Plan</Button>}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {workoutPlan.days.map((day) => {
            const completedCount = workoutLogs.filter((l) => l.dayId === day.id).length;
            return (
              <Card key={day.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                        Day {day.dayIndex + 1}
                      </span>
                      <h2 className="text-lg font-bold text-ink">{day.title}</h2>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{day.estimatedMinutes} min</span>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {day.focusMuscles.map((m) => (
                      <Badge key={m} variant="outline">
                        {m}
                      </Badge>
                    ))}
                    {completedCount > 0 && (
                      <Badge variant="accent">
                        <CalendarCheck2 className="h-3 w-3" />
                        Logged {completedCount}×
                      </Badge>
                    )}
                  </div>

                  <div className="mt-4 divide-y divide-border rounded-xl border border-border">
                    {day.exercises.map((ex) => (
                      <div key={ex.id} className="flex items-center justify-between gap-3 p-3">
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/exercises/${ex.exerciseSlug}`}
                            className="block truncate text-sm font-semibold text-ink hover:text-accent-600 dark:hover:text-accent-400"
                          >
                            {ex.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            <span className="font-mono font-semibold text-ink">
                              {ex.sets} × {ex.reps}
                            </span>{' '}
                            · Rest {ex.restSeconds}s
                            {ex.targetWeightKg
                              ? ` · Target ${formatWeight(ex.targetWeightKg)}`
                              : ''}
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink-muted/90">
                            {ex.progressionTip}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => openSwapModal(day.id, ex)}
                          title="Swap exercise (Pro)"
                          aria-label={`Swap ${ex.name}`}
                          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium text-ink-muted transition hover:bg-surface-muted hover:text-ink"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          <span>Swap</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  <Link href={`/workouts/${day.id}`}>
                    <Button className="w-full">
                      <Play className="h-4 w-4" />
                      Start & Log Session
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Recent Workout History */}
      <Card>
        <h2 className="text-base font-bold text-ink">Recent Completed Workouts</h2>
        {workoutLogs.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">
            No completed sessions logged yet. Start any workout day above to log sets, reps, and
            volume.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-border">
            {workoutLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-ink">{log.dayTitle}</p>
                  <p className="text-xs text-ink-muted">
                    {formatReadableDate(log.date)} · {log.durationMinutes} min ·{' '}
                    {log.exercises.length} exercises
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold text-accent-600 dark:text-accent-400">
                    {formatVolume(log.totalVolumeKg)} volume
                  </p>
                  {log.rpe && <p className="text-xs text-ink-muted">RPE {log.rpe}/10</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Swap Exercise Modal */}
      <Modal
        open={Boolean(swapTarget)}
        onClose={() => setSwapTarget(null)}
        title={`Swap ${swapTarget?.exercise.name ?? 'Exercise'}`}
        description={`Alternative ${swapTarget?.exercise.primaryMuscle ?? ''} movements matching your equipment.`}
      >
        <div className="space-y-2">
          {swapTarget?.alternatives.map((alt) => (
            <button
              key={alt.slug}
              type="button"
              onClick={() => handleConfirmSwap(alt)}
              className="flex w-full items-center justify-between rounded-xl border border-border p-3 text-left transition hover:border-accent-500 hover:bg-accent-500/5"
            >
              <div>
                <p className="text-sm font-semibold text-ink">{alt.name}</p>
                <p className="text-xs capitalize text-ink-muted">
                  {alt.equipment.replace(/_/g, ' ')} · {alt.difficulty}
                </p>
              </div>
              <Badge variant="outline">Select</Badge>
            </button>
          ))}
        </div>
      </Modal>

      {/* Pro Gate Modal for Exercise Swaps & Weekly Adaptation */}
      <Modal
        open={Boolean(gatedFeatureModal)}
        onClose={() => setGatedFeatureModal(null)}
        title={
          gatedFeatureModal === 'exercise_swaps'
            ? 'Pro Feature: Smart Exercise Swaps'
            : 'Pro Feature: Adaptive Weekly Regeneration'
        }
      >
        <ProGate feature={gatedFeatureModal ?? 'adaptive_workout_regeneration'}>
          <div />
        </ProGate>
      </Modal>
    </div>
  );
}
