import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft, CheckCircle2, Dumbbell } from 'lucide-react';
import { getExerciseBySlug } from '@/lib/generators/workoutGenerator';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export default async function ExerciseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exercise = getExerciseBySlug(slug);

  if (!exercise) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/exercises"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Exercise Library
      </Link>

      <Card padding="lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
              <Dumbbell className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-ink">{exercise.name}</h1>
              <p className="text-sm capitalize text-ink-muted">
                Primary: {exercise.primaryMuscle}
                {exercise.secondaryMuscles.length > 0
                  ? ` · Secondary: ${exercise.secondaryMuscles.join(', ')}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="accent">{exercise.difficulty}</Badge>
            <Badge variant="outline">{exercise.equipment.replace(/_/g, ' ')}</Badge>
            <Badge variant="default">
              {exercise.defaultSets} × {exercise.defaultReps}
            </Badge>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <CheckCircle2 className="h-5 w-5 text-accent-500" />
              Step-by-Step Instructions
            </h2>
            <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm text-ink-muted">
              {exercise.instructions.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>

          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Common Mistakes
            </h2>
            <ul className="mt-3 list-disc space-y-2.5 pl-5 text-sm text-ink-muted">
              {exercise.mistakes.map((mistake, idx) => (
                <li key={idx}>{mistake}</li>
              ))}
            </ul>
          </div>
        </div>

        {exercise.alternatives.length > 0 && (
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
              Recommended Alternatives
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {exercise.alternatives.map((altSlug) => {
                const alt = getExerciseBySlug(altSlug);
                if (!alt) return null;
                return (
                  <Link
                    key={altSlug}
                    href={`/exercises/${altSlug}`}
                    className="rounded-xl border border-border bg-surface-muted/60 px-3.5 py-2 text-sm font-semibold text-ink transition hover:border-accent-500"
                  >
                    {alt.name}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
