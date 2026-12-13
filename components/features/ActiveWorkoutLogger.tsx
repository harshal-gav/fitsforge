'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { kgToLb, lbToKg } from '@/lib/calculators/units';
import { toDateKey } from '@/lib/utils/date';
import { sanitizeNumericDraft } from '@/components/ui/NumberInput';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/useToast';
import { useUnits } from '@/hooks/useUnits';
import { useAppStore } from '@/store/useAppStore';
import type { LoggedExercise, LoggedSet, WorkoutLog } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProGate } from '@/components/subscription/ProGate';

function SetNumericCell({
  value,
  allowDecimal = false,
  ariaLabel,
  onCommit,
}: {
  value: number;
  allowDecimal?: boolean;
  ariaLabel: string;
  onCommit: (next: number) => void;
}) {
  const [draft, setDraft] = useState<string>(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (focused) return;
    setDraft(String(value));
  }, [value, focused]);

  return (
    <input
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      aria-label={ariaLabel}
      value={draft}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        if (draft === '' || !Number.isFinite(Number(draft))) {
          setDraft('0');
          onCommit(0);
        }
      }}
      onChange={(e) => {
        const next = sanitizeNumericDraft(e.target.value, allowDecimal);
        if (next === null) return;
        setDraft(next);
        if (next === '') {
          onCommit(0);
          return;
        }
        const parsed = Number(next);
        if (Number.isFinite(parsed)) {
          onCommit(Math.max(0, parsed));
        }
      }}
      className="h-9 w-full rounded-lg border border-border bg-surface-card px-2 font-mono text-xs text-ink focus:border-accent-500 focus:outline-none sm:px-2.5 sm:text-sm"
    />
  );
}

function playTimerBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // Ignore audio context restriction errors
  }
}

export function ActiveWorkoutLogger({ dayId }: { dayId: string }) {
  const router = useRouter();
  const { plan: tier, loading: subLoading } = useSubscription();
  const workoutPlan = useAppStore((s) => s.bundle.workoutPlan);
  const addWorkoutLog = useAppStore((s) => s.addWorkoutLog);
  const { unitSystem, formatVolume } = useUnits();
  const { toast } = useToast();

  const day = useMemo(
    () => workoutPlan?.days.find((d) => d.id === dayId) ?? null,
    [workoutPlan, dayId],
  );

  const startedAtRef = useRef<string>(new Date().toISOString());

  const [loggedExercises, setLoggedExercises] = useState<LoggedExercise[]>(() =>
    day
      ? day.exercises.map((ex) => ({
          exerciseSlug: ex.exerciseSlug,
          name: ex.name,
          sets: Array.from({ length: ex.sets }, (_, idx) => ({
            setNumber: idx + 1,
            reps: Number.parseInt(ex.reps, 10) || 10,
            weightKg: ex.targetWeightKg ?? (ex.equipment === 'bodyweight' ? 0 : 20),
            completed: false,
          })),
        }))
      : [],
  );

  const [rpe, setRpe] = useState<number>(8);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Rest timer state
  const [restRemaining, setRestRemaining] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    if (!restRunning || restRemaining <= 0) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setRestRunning(false);
          if (soundOn) playTimerBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning, restRemaining, soundOn]);

  const startRestTimer = (seconds: number) => {
    setRestRemaining(seconds);
    setRestRunning(true);
  };

  const totalVolumeKg = useMemo(() => {
    return loggedExercises.reduce((sum, ex) => {
      return (
        sum + ex.sets.reduce((sSum, s) => (s.completed ? sSum + s.weightKg * s.reps : sSum), 0)
      );
    }, 0);
  }, [loggedExercises]);

  const completedSetsCount = useMemo(
    () => loggedExercises.reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0),
    [loggedExercises],
  );

  const totalSetsCount = useMemo(
    () => loggedExercises.reduce((sum, ex) => sum + ex.sets.length, 0),
    [loggedExercises],
  );

  if (subLoading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (tier !== 'pro') {
    return (
      <div className="space-y-4">
        <ProGate feature="workout_tracker">
          <div />
        </ProGate>
        <Link
          href="/workouts"
          className="inline-block text-xs font-semibold text-accent-600 underline"
        >
          ← Back to Workouts
        </Link>
      </div>
    );
  }

  if (!day || !workoutPlan) {
    return (
      <EmptyState
        icon={<Timer className="h-6 w-6" />}
        title="Workout session not found"
        description="Return to your Workout Plan to pick a training day."
        action={
          <Link href="/workouts">
            <Button>Back to Workouts</Button>
          </Link>
        }
      />
    );
  }

  const updateSet = (
    exIdx: number,
    setIdx: number,
    patch: Partial<LoggedSet>,
    restSeconds?: number,
  ) => {
    setLoggedExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, ...patch } : s)),
        };
      }),
    );

    if (patch.completed === true && restSeconds) {
      startRestTimer(restSeconds);
    }
  };

  const addSet = (exIdx: number) => {
    setLoggedExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              setNumber: ex.sets.length + 1,
              reps: last?.reps ?? 10,
              weightKg: last?.weightKg ?? 0,
              completed: false,
            },
          ],
        };
      }),
    );
  };

  const handleFinishWorkout = async () => {
    setSaving(true);
    try {
      const completedAt = new Date().toISOString();
      const durationMinutes = Math.max(
        10,
        Math.round(
          (new Date(completedAt).getTime() - new Date(startedAtRef.current).getTime()) / 60000,
        ),
      );
      const log: WorkoutLog = {
        id: `wlog-${Date.now()}`,
        planId: workoutPlan.id,
        dayId: day.id,
        dayTitle: day.title,
        date: toDateKey(),
        startedAt: startedAtRef.current,
        completedAt,
        durationMinutes,
        exercises: loggedExercises,
        totalVolumeKg: Math.round(totalVolumeKg),
        rpe,
        notes: notes.trim() || undefined,
      };
      await addWorkoutLog(log);
      toast({
        title: 'Workout saved!',
        description: `${completedSetsCount} sets completed · ${formatVolume(totalVolumeKg)} total volume`,
        variant: 'success',
      });
      router.push('/workouts');
    } finally {
      setSaving(false);
    }
  };

  const mins = Math.floor(restRemaining / 60);
  const secs = String(restRemaining % 60).padStart(2, '0');
  const weightUnit = unitSystem === 'imperial' ? 'lb' : 'kg';

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/workouts"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to plan
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-ink">{day.title}</h1>
          <p className="text-xs text-ink-muted">
            {completedSetsCount}/{totalSetsCount} sets checked · Volume{' '}
            <span className="font-mono font-bold text-ink">{formatVolume(totalVolumeKg)}</span>
          </p>
        </div>

        {/* Sticky Rest Timer Widget */}
        <Card
          className="flex w-full flex-wrap items-center justify-between gap-2 border-accent-500/30 bg-surface-card sm:w-auto sm:gap-3"
          padding="sm"
        >
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-accent-500" />
            <span className="font-mono text-lg font-extrabold tabular-nums text-ink">
              {mins}:{secs}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setRestRunning((v) => !v)}
              aria-label={restRunning ? 'Pause rest timer' : 'Start rest timer'}
              className="rounded-lg bg-surface-muted p-1.5 text-ink hover:bg-accent-500/15"
            >
              {restRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => startRestTimer(60)}
              className="rounded-lg bg-surface-muted px-2 py-1 text-[11px] font-semibold text-ink hover:bg-accent-500/15"
            >
              60s
            </button>
            <button
              type="button"
              onClick={() => startRestTimer(90)}
              className="rounded-lg bg-surface-muted px-2 py-1 text-[11px] font-semibold text-ink hover:bg-accent-500/15"
            >
              90s
            </button>
            <button
              type="button"
              onClick={() => {
                setRestRunning(false);
                setRestRemaining(0);
              }}
              aria-label="Reset rest timer"
              className="rounded-lg p-1.5 text-ink-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              aria-label="Toggle timer sound"
              className="rounded-lg p-1.5 text-ink-muted hover:text-ink"
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
          </div>
        </Card>
      </div>

      {/* Exercise Set Tables */}
      <div className="space-y-4">
        {day.exercises.map((plannedEx, exIdx) => {
          const logged = loggedExercises[exIdx];
          if (!logged) return null;

          return (
            <Card key={plannedEx.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Link
                    href={`/exercises/${plannedEx.exerciseSlug}`}
                    className="text-base font-bold text-ink hover:text-accent-600 dark:hover:text-accent-400"
                  >
                    {plannedEx.name}
                  </Link>
                  <p className="text-xs text-ink-muted">
                    Target {plannedEx.sets} × {plannedEx.reps} · Rest {plannedEx.restSeconds}s
                  </p>
                </div>
                <Badge variant="outline">{plannedEx.primaryMuscle}</Badge>
              </div>

              <div className="mt-4 space-y-2">
                <div className="grid grid-cols-12 gap-1.5 px-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted sm:gap-2 sm:px-2 sm:text-[11px]">
                  <div className="col-span-2">Set</div>
                  <div className="col-span-4">Weight ({weightUnit})</div>
                  <div className="col-span-4">Reps</div>
                  <div className="col-span-2 text-right">Done</div>
                </div>

                {logged.sets.map((s, setIdx) => {
                  const displayWeight = unitSystem === 'imperial' ? kgToLb(s.weightKg) : s.weightKg;

                  return (
                    <div
                      key={s.setNumber}
                      className={`grid grid-cols-12 items-center gap-1.5 rounded-xl px-1.5 py-1.5 transition sm:gap-2 sm:px-2 ${
                        s.completed ? 'bg-accent-500/10' : 'bg-surface-muted/50'
                      }`}
                    >
                      <div className="col-span-2 font-mono text-xs font-bold text-ink sm:text-sm">
                        #{s.setNumber}
                      </div>
                      <div className="col-span-4">
                        <SetNumericCell
                          value={displayWeight}
                          allowDecimal
                          ariaLabel={`Set ${s.setNumber} weight in ${weightUnit}`}
                          onCommit={(val) =>
                            updateSet(exIdx, setIdx, {
                              weightKg: unitSystem === 'imperial' ? lbToKg(val) : val,
                            })
                          }
                        />
                      </div>
                      <div className="col-span-4">
                        <SetNumericCell
                          value={s.reps}
                          ariaLabel={`Set ${s.setNumber} reps`}
                          onCommit={(val) =>
                            updateSet(exIdx, setIdx, {
                              reps: val,
                            })
                          }
                        />
                      </div>
                      <div className="col-span-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            updateSet(
                              exIdx,
                              setIdx,
                              { completed: !s.completed },
                              plannedEx.restSeconds,
                            )
                          }
                          aria-label={`Mark set ${s.setNumber} complete`}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition ${
                            s.completed
                              ? 'bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950'
                              : 'border border-border bg-surface-card text-ink-muted hover:text-ink'
                          }`}
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => addSet(exIdx)}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                <Plus className="h-3.5 w-3.5" />
                Add set
              </button>
            </Card>
          );
        })}
      </div>

      {/* Session Notes & Complete Button */}
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rpe-range" className="block text-sm font-medium text-ink">
              Session Effort (RPE): <span className="font-mono font-bold">{rpe}/10</span>
            </label>
            <input
              id="rpe-range"
              type="range"
              min={5}
              max={10}
              step={0.5}
              value={rpe}
              onChange={(e) => setRpe(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-500"
            />
          </div>
          <Input
            label="Session notes (optional)"
            placeholder="PRs, energy level, grip cues..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="mt-5 flex justify-end">
          <Button
            size="lg"
            loading={saving}
            onClick={handleFinishWorkout}
            className="w-full sm:w-auto"
          >
            <CheckCircle2 className="h-5 w-5" />
            Finish & Save Workout
          </Button>
        </div>
      </Card>
    </div>
  );
}
