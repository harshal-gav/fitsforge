'use client';

import React, { useDeferredValue, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, BookOpen, CheckCircle2, Dumbbell, Search } from 'lucide-react';
import { getAllExercises, getExerciseBySlug } from '@/lib/generators/workoutGenerator';
import type { Exercise } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';

export function ExerciseLibrary() {
  const exercises = useMemo(() => getAllExercises(), []);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [muscleFilter, setMuscleFilter] = useState('all');
  const [equipmentFilter, setEquipmentFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  const muscles = useMemo(
    () => Array.from(new Set(exercises.map((e) => e.primaryMuscle))).sort(),
    [exercises],
  );
  const equipmentList = useMemo(
    () => Array.from(new Set(exercises.map((e) => e.equipment))).sort(),
    [exercises],
  );

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscleFilter !== 'all' && ex.primaryMuscle !== muscleFilter) return false;
      if (equipmentFilter !== 'all' && ex.equipment !== equipmentFilter) return false;
      if (difficultyFilter !== 'all' && ex.difficulty !== difficultyFilter) return false;
      if (
        q &&
        !ex.name.toLowerCase().includes(q) &&
        !ex.primaryMuscle.toLowerCase().includes(q) &&
        !ex.equipment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [exercises, deferredQuery, muscleFilter, equipmentFilter, difficultyFilter]);

  const resetFilters = () => {
    setQuery('');
    setMuscleFilter('all');
    setEquipmentFilter('all');
    setDifficultyFilter('all');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">Browse All {exercises.length} Exercises</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Filter by target muscle, home or gym equipment, and experience level.
          </p>
        </div>
        <Badge variant="accent">{filtered.length} shown</Badge>
      </div>

      {/* Filter Bar */}
      <Card padding="sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
            <Input
              aria-label="Search exercises"
              placeholder="Search squat, row, chest..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            aria-label="Filter by muscle group"
            value={muscleFilter}
            onChange={(e) => setMuscleFilter(e.target.value)}
          >
            <option value="all">All muscles</option>
            {muscles.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filter by equipment"
            value={equipmentFilter}
            onChange={(e) => setEquipmentFilter(e.target.value)}
          >
            <option value="all">All equipment</option>
            {equipmentList.map((eq) => (
              <option key={eq} value={eq}>
                {eq.replace(/_/g, ' ')}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
          >
            <option value="all">All difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </Select>
        </div>
      </Card>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Dumbbell className="h-6 w-6" />}
          title="No exercises matched those filters"
          description="Try clearing the search query or choosing All muscles / All equipment."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ex) => (
            <Card
              key={ex.slug}
              className="card-cv flex flex-col justify-between transition hover:border-accent-500/40"
              padding="sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500/10 text-accent-600 dark:text-accent-400">
                    <Dumbbell className="h-5 w-5" />
                  </div>
                  <Badge
                    variant={
                      ex.difficulty === 'beginner'
                        ? 'accent'
                        : ex.difficulty === 'advanced'
                          ? 'warning'
                          : 'default'
                    }
                  >
                    {ex.difficulty}
                  </Badge>
                </div>
                <h3 className="mt-3 text-base font-bold text-ink">{ex.name}</h3>
                <p className="mt-1 text-xs capitalize text-ink-muted">
                  {ex.primaryMuscle} · {ex.equipment.replace(/_/g, ' ')} · {ex.defaultSets} ×{' '}
                  {ex.defaultReps}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setSelectedExercise(ex)}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Quick Guide
                </Button>
                <Link href={`/exercises/${ex.slug}`}>
                  <Button variant="ghost" size="sm">
                    Full Page
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Exercise Detail Modal */}
      <Modal
        open={Boolean(selectedExercise)}
        onClose={() => setSelectedExercise(null)}
        title={selectedExercise?.name ?? ''}
        description={
          selectedExercise
            ? `${selectedExercise.primaryMuscle} · ${selectedExercise.equipment.replace(
                /_/g,
                ' ',
              )} · ${selectedExercise.difficulty}`
            : ''
        }
        maxWidthClass="max-w-xl"
      >
        {selectedExercise && (
          <div className="space-y-5 text-sm">
            <div>
              <h3 className="flex items-center gap-1.5 font-bold text-ink">
                <CheckCircle2 className="h-4 w-4 text-accent-500" />
                Step-by-step form
              </h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-ink-muted">
                {selectedExercise.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="flex items-center gap-1.5 font-bold text-ink">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Common mistakes to avoid
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-muted">
                {selectedExercise.mistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>

            {selectedExercise.alternatives.length > 0 && (
              <div>
                <h3 className="font-bold text-ink">Alternatives</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedExercise.alternatives.map((slug) => {
                    const alt = getExerciseBySlug(slug);
                    if (!alt) return null;
                    return (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => setSelectedExercise(alt)}
                        className="rounded-pill border border-border px-3 py-1 text-xs font-semibold text-ink hover:bg-surface-muted"
                      >
                        {alt.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end border-t border-border pt-3">
              <Link href={`/exercises/${selectedExercise.slug}`}>
                <Button size="sm">Open Dedicated Page</Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
