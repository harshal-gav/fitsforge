import exercisesData from '@/data/exercises.json';
import type {
  EquipmentOption,
  Exercise,
  ExperienceLevel,
  FitnessGoal,
  PlannedExercise,
  SplitType,
  UserProfile,
  WorkoutDay,
  WorkoutLog,
  WorkoutPlan,
} from '@/types';

const ALL_EXERCISES = exercisesData as Exercise[];

export function getAllExercises(): Exercise[] {
  return ALL_EXERCISES;
}

export function getExerciseBySlug(slug: string): Exercise | undefined {
  return ALL_EXERCISES.find((e) => e.slug === slug);
}

export function chooseSplitType(daysPerWeek: number, experienceLevel: ExperienceLevel): SplitType {
  if (daysPerWeek <= 3) return 'full_body';
  if (daysPerWeek === 4) return 'upper_lower';
  if (daysPerWeek >= 5 && experienceLevel === 'beginner') return 'upper_lower';
  return 'push_pull_legs';
}

function getSetsAndReps(
  goal: FitnessGoal,
  experience: ExperienceLevel,
  category: Exercise['category'],
): { sets: number; reps: string; restSeconds: number } {
  const expSetDelta = experience === 'beginner' ? -1 : experience === 'advanced' ? 1 : 0;

  if (category === 'core' || category === 'cardio') {
    return {
      sets: Math.max(2, 3 + Math.min(0, expSetDelta)),
      reps: category === 'cardio' ? '30-45s' : '12-15',
      restSeconds: 45,
    };
  }

  switch (goal) {
    case 'build_muscle':
      return {
        sets: Math.max(3, (category === 'compound' ? 4 : 3) + expSetDelta),
        reps: category === 'compound' ? '6-10' : '10-12',
        restSeconds: category === 'compound' ? 105 : 60,
      };
    case 'lose_weight':
      return {
        sets: Math.max(2, 3 + (experience === 'advanced' ? 1 : 0)),
        reps: category === 'compound' ? '10-12' : '12-15',
        restSeconds: category === 'compound' ? 75 : 45,
      };
    case 'maintain':
      return {
        sets: 3,
        reps: category === 'compound' ? '8-10' : '10-12',
        restSeconds: 75,
      };
    case 'general_fitness':
    default:
      return {
        sets: Math.max(2, 3 + Math.min(0, expSetDelta)),
        reps: category === 'compound' ? '8-12' : '12-15',
        restSeconds: 60,
      };
  }
}

interface SlotBlueprint {
  title: string;
  muscles: string[];
}

const SPLIT_TEMPLATES: Record<SplitType, Record<number, SlotBlueprint[]>> = {
  full_body: {
    2: [
      { title: 'Full Body A', muscles: ['Quads', 'Chest', 'Back', 'Shoulders', 'Core'] },
      {
        title: 'Full Body B',
        muscles: ['Hamstrings', 'Back', 'Chest', 'Glutes', 'Biceps', 'Core'],
      },
    ],
    3: [
      { title: 'Full Body Strength A', muscles: ['Quads', 'Chest', 'Back', 'Shoulders', 'Core'] },
      {
        title: 'Full Body Hypertrophy B',
        muscles: ['Hamstrings', 'Back', 'Chest', 'Biceps', 'Triceps'],
      },
      { title: 'Full Body Athletic C', muscles: ['Glutes', 'Quads', 'Shoulders', 'Back', 'Core'] },
    ],
  },
  upper_lower: {
    4: [
      {
        title: 'Upper Body Push Focus',
        muscles: ['Chest', 'Back', 'Shoulders', 'Triceps', 'Biceps'],
      },
      {
        title: 'Lower Body Quad Focus',
        muscles: ['Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core'],
      },
      {
        title: 'Upper Body Pull Focus',
        muscles: ['Back', 'Chest', 'Shoulders', 'Biceps', 'Triceps'],
      },
      {
        title: 'Lower Body Posterior Focus',
        muscles: ['Hamstrings', 'Glutes', 'Quads', 'Calves', 'Core'],
      },
    ],
    5: [
      { title: 'Upper Strength', muscles: ['Chest', 'Back', 'Shoulders', 'Triceps', 'Biceps'] },
      { title: 'Lower Strength', muscles: ['Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core'] },
      { title: 'Upper Volume', muscles: ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps'] },
      { title: 'Lower Conditioning', muscles: ['Hamstrings', 'Glutes', 'Quads', 'Core'] },
      {
        title: 'Full Body Pump & Core',
        muscles: ['Shoulders', 'Back', 'Chest', 'Full Body', 'Core'],
      },
    ],
  },
  push_pull_legs: {
    5: [
      {
        title: 'Push (Chest, Shoulders, Triceps)',
        muscles: ['Chest', 'Shoulders', 'Chest', 'Triceps', 'Shoulders'],
      },
      {
        title: 'Pull (Back, Biceps, Rear Delts)',
        muscles: ['Back', 'Back', 'Shoulders', 'Biceps', 'Core'],
      },
      {
        title: 'Legs (Quads, Hamstrings, Glutes)',
        muscles: ['Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core'],
      },
      { title: 'Upper Hypertrophy', muscles: ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps'] },
      { title: 'Lower & Core Conditioning', muscles: ['Hamstrings', 'Quads', 'Glutes', 'Core'] },
    ],
    6: [
      {
        title: 'Push A (Strength)',
        muscles: ['Chest', 'Shoulders', 'Chest', 'Triceps', 'Shoulders'],
      },
      { title: 'Pull A (Width)', muscles: ['Back', 'Back', 'Shoulders', 'Biceps', 'Core'] },
      {
        title: 'Legs A (Quad Dominant)',
        muscles: ['Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core'],
      },
      {
        title: 'Push B (Hypertrophy)',
        muscles: ['Shoulders', 'Chest', 'Chest', 'Triceps', 'Core'],
      },
      { title: 'Pull B (Thickness)', muscles: ['Back', 'Back', 'Biceps', 'Forearms', 'Shoulders'] },
      {
        title: 'Legs B (Posterior Chain)',
        muscles: ['Hamstrings', 'Glutes', 'Quads', 'Calves', 'Core'],
      },
    ],
  },
};

function getAllowedDifficulties(exp: ExperienceLevel): Exercise['difficulty'][] {
  if (exp === 'beginner') return ['beginner'];
  if (exp === 'intermediate') return ['beginner', 'intermediate'];
  return ['beginner', 'intermediate', 'advanced'];
}

function pickExerciseForMuscle(
  muscle: string,
  allowedEquipment: Set<EquipmentOption>,
  allowedDiffs: Exercise['difficulty'][],
  usedSlugs: Set<string>,
  seedOffset: number,
): Exercise | null {
  const candidates = ALL_EXERCISES.filter(
    (ex) =>
      ex.primaryMuscle === muscle &&
      (allowedEquipment.has(ex.equipment) || ex.equipment === 'bodyweight') &&
      allowedDiffs.includes(ex.difficulty) &&
      !usedSlugs.has(ex.slug),
  );

  // Prefer non-bodyweight equipment when user explicitly owns equipment, compounds first
  const sorted = [...candidates].sort((a, b) => {
    const aIsComp = a.category === 'compound' ? 0 : 1;
    const bIsComp = b.category === 'compound' ? 0 : 1;
    if (aIsComp !== bIsComp) return aIsComp - bIsComp;
    const aHasGear = allowedEquipment.has(a.equipment) && a.equipment !== 'bodyweight' ? 0 : 1;
    const bHasGear = allowedEquipment.has(b.equipment) && b.equipment !== 'bodyweight' ? 0 : 1;
    return aHasGear - bHasGear;
  });

  if (sorted.length > 0) {
    return sorted[seedOffset % Math.min(sorted.length, 3)] ?? sorted[0] ?? null;
  }

  // Fallback without used filter or difficulty restriction
  const fallback = ALL_EXERCISES.find(
    (ex) =>
      ex.primaryMuscle === muscle &&
      (allowedEquipment.has(ex.equipment) || ex.equipment === 'bodyweight'),
  );
  return fallback ?? ALL_EXERCISES.find((ex) => ex.primaryMuscle === muscle) ?? null;
}

function deriveLastLoggedWeight(
  slug: string,
  previousLogs: WorkoutLog[],
): { lastWeightKg?: number; hitTopReps: boolean } {
  for (const log of previousLogs) {
    const match = log.exercises.find((e) => e.exerciseSlug === slug);
    if (match && match.sets.length > 0) {
      const completedSets = match.sets.filter((s) => s.completed && s.reps > 0);
      if (completedSets.length === 0) continue;
      const maxWeight = Math.max(...completedSets.map((s) => s.weightKg));
      const allHighReps = completedSets.every((s) => s.reps >= 10);
      return { lastWeightKg: maxWeight, hitTopReps: allHighReps };
    }
  }
  return { hitTopReps: false };
}

export function generateWorkoutPlan(
  profile: Pick<UserProfile, 'goal' | 'experienceLevel' | 'daysPerWeek' | 'equipment' | 'weightKg'>,
  options?: {
    weekNumber?: number;
    previousLogs?: WorkoutLog[];
    variationSeed?: number;
  },
): WorkoutPlan {
  const daysClamped = Math.max(2, Math.min(6, profile.daysPerWeek));
  const splitType = chooseSplitType(daysClamped, profile.experienceLevel);
  const templateGroup = SPLIT_TEMPLATES[splitType];
  const blueprints =
    templateGroup[daysClamped] ?? Object.values(templateGroup)[0] ?? SPLIT_TEMPLATES.full_body[3]!;

  const allowedEquipment = new Set<EquipmentOption>(
    profile.equipment.length > 0 ? profile.equipment : ['bodyweight'],
  );
  allowedEquipment.add('bodyweight');

  const allowedDiffs = getAllowedDifficulties(profile.experienceLevel);
  const previousLogs = options?.previousLogs ?? [];
  const weekNumber = options?.weekNumber ?? 1;
  const seed = options?.variationSeed ?? 0;

  const days: WorkoutDay[] = blueprints.slice(0, daysClamped).map((bp, dayIdx) => {
    const usedSlugs = new Set<string>();
    const exercises: PlannedExercise[] = [];

    bp.muscles.forEach((muscle, slotIdx) => {
      const picked = pickExerciseForMuscle(
        muscle,
        allowedEquipment,
        allowedDiffs,
        usedSlugs,
        seed + dayIdx + slotIdx,
      );
      if (!picked) return;
      usedSlugs.add(picked.slug);

      const rx = getSetsAndReps(profile.goal, profile.experienceLevel, picked.category);
      const history = deriveLastLoggedWeight(picked.slug, previousLogs);

      let targetWeightKg = history.lastWeightKg;
      let progressionTip = 'Add 1 rep per set before increasing weight by 2.5 kg / 5 lb.';

      if (picked.equipment === 'bodyweight' || picked.equipment === 'pullup_bar') {
        targetWeightKg = undefined;
        progressionTip = 'Slow the eccentric to 3 seconds or add 1–2 clean reps each week.';
      } else if (history.lastWeightKg !== undefined && history.lastWeightKg > 0) {
        if (history.hitTopReps) {
          targetWeightKg = Number((history.lastWeightKg + 2.5).toFixed(1));
          progressionTip = `Progressed +2.5 kg from last session (${history.lastWeightKg} kg) after hitting target reps.`;
        } else {
          progressionTip = `Hold ${history.lastWeightKg} kg and aim for +1 rep on each set.`;
        }
      }

      exercises.push({
        id: `d${dayIdx + 1}-ex${slotIdx + 1}-${picked.slug}`,
        exerciseSlug: picked.slug,
        name: picked.name,
        primaryMuscle: picked.primaryMuscle,
        equipment: picked.equipment,
        sets: rx.sets,
        reps: rx.reps,
        restSeconds: rx.restSeconds,
        targetWeightKg,
        progressionTip,
      });
    });

    const totalSets = exercises.reduce((sum, e) => sum + e.sets, 0);
    const estimatedMinutes = Math.max(25, Math.round(totalSets * 2.7 + 8));

    return {
      id: `day-${dayIdx + 1}`,
      dayIndex: dayIdx,
      title: bp.title,
      focusMuscles: Array.from(new Set(bp.muscles)),
      estimatedMinutes,
      exercises,
    };
  });

  const adaptationNotes: string[] = [];
  if (weekNumber > 1 && previousLogs.length > 0) {
    const recentLogs = previousLogs.slice(0, 7);
    const avgRpe = recentLogs.reduce((sum, l) => sum + (l.rpe ?? 7.5), 0) / recentLogs.length;
    adaptationNotes.push(
      `Week ${weekNumber} calibrated from ${recentLogs.length} logged session(s).`,
    );
    if (avgRpe >= 9) {
      adaptationNotes.push(
        'Recent RPE averaged 9+; keep 1–2 reps in reserve on primary compound lifts.',
      );
    } else {
      adaptationNotes.push(
        'Exercises where you completed 10+ reps cleanly received a +2.5 kg progression bump.',
      );
    }
  }

  return {
    id: `plan-w${weekNumber}-${Date.now()}`,
    weekNumber,
    splitType,
    goal: profile.goal,
    createdAt: new Date().toISOString(),
    days,
    adaptationNotes: adaptationNotes.length > 0 ? adaptationNotes : undefined,
  };
}

export function findAlternativeExercises(
  currentSlug: string,
  primaryMuscle: string,
  equipment: EquipmentOption[],
): Exercise[] {
  const allowed = new Set<EquipmentOption>([...equipment, 'bodyweight']);
  const current = getExerciseBySlug(currentSlug);
  const directAlts = (current?.alternatives ?? [])
    .map((slug) => getExerciseBySlug(slug))
    .filter((ex): ex is Exercise => Boolean(ex));

  const muscleMatches = ALL_EXERCISES.filter(
    (ex) =>
      ex.slug !== currentSlug && ex.primaryMuscle === primaryMuscle && allowed.has(ex.equipment),
  );

  const combined = new Map<string, Exercise>();
  for (const item of [...directAlts, ...muscleMatches]) {
    if (item.slug !== currentSlug) {
      combined.set(item.slug, item);
    }
  }
  return Array.from(combined.values()).slice(0, 12);
}

export interface ExerciseMuscleHub {
  slug: string;
  muscle: string;
  exercises: Exercise[];
}

export function exerciseMuscleToSlug(muscle: string): string {
  return muscle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Returns muscle group hubs (>=5 movements) to avoid thin single-exercise pages. */
export function getExerciseMuscleHubs(): ExerciseMuscleHub[] {
  const byMuscle = new Map<string, Exercise[]>();
  for (const ex of ALL_EXERCISES) {
    const list = byMuscle.get(ex.primaryMuscle) ?? [];
    list.push(ex);
    byMuscle.set(ex.primaryMuscle, list);
  }
  return Array.from(byMuscle.entries())
    .filter(([, list]) => list.length >= 5)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([muscle, exercises]) => ({
      slug: exerciseMuscleToSlug(muscle),
      muscle,
      exercises,
    }));
}

export function getExerciseMuscleHubBySlug(slug: string): ExerciseMuscleHub | undefined {
  return getExerciseMuscleHubs().find((hub) => hub.slug === slug);
}
