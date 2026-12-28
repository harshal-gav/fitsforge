import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft, CheckCircle2, Dumbbell } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import {
  exerciseMuscleToSlug,
  getAllExercises,
  getExerciseBySlug,
  getExerciseMuscleHubBySlug,
} from '@/lib/generators/workoutGenerator';
import { buildPageMetadata, compactSeoTitle } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function generateStaticParams(): Array<{ slug: string }> {
  return getAllExercises().map((ex) => ({ slug: ex.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exercise = getExerciseBySlug(slug);
  if (!exercise) {
    return buildPageMetadata({
      title: 'Exercise Not Found',
      description: 'Requested exercise form guide could not be found.',
      path: `/exercises/${slug}`,
      noindex: true,
    });
  }

  const equipLabel = exercise.equipment.replace(/_/g, ' ');
  const altPart =
    exercise.alternatives.length > 0 ? ` and ${exercise.alternatives.length} movement swaps` : '';
  const rawDesc = `How to do ${exercise.name} (${equipLabel}) for ${exercise.primaryMuscle}: step-by-step form cues, mistakes to avoid, ${exercise.defaultSets}x${exercise.defaultReps} rep targets${altPart}.`;
  const description =
    rawDesc.length <= 160
      ? rawDesc
      : `How to do ${exercise.name} (${equipLabel}) for ${exercise.primaryMuscle}: step-by-step form cues, common mistakes, and ${exercise.defaultSets}x${exercise.defaultReps} rep guide.`;

  return buildPageMetadata({
    title: compactSeoTitle(exercise.name, ': Form & Muscles', 48),
    description,
    path: `/exercises/${exercise.slug}`,
    keywords: [
      `how to do ${exercise.name}`,
      `${exercise.name} form`,
      `${exercise.name} muscles worked`,
      `${exercise.primaryMuscle} ${equipLabel} exercise`,
    ],
  });
}

export default async function PublicExerciseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exercise = getExerciseBySlug(slug);

  if (!exercise) {
    notFound();
  }

  const equipLabel = exercise.equipment.replace(/_/g, ' ');
  const muscleHub = getExerciseMuscleHubBySlug(exerciseMuscleToSlug(exercise.primaryMuscle));
  const altExercises = exercise.alternatives
    .map((s) => getExerciseBySlug(s))
    .filter((ex): ex is NonNullable<typeof ex> => Boolean(ex));

  const howToTotalTime =
    exercise.category === 'core' || exercise.category === 'mobility' || exercise.category === 'cardio'
      ? 'PT5M'
      : 'PT10M';

  const howToJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to Perform ${exercise.name}`,
    description: `Proper technique, target muscles (${exercise.primaryMuscle}), and common mistakes for ${exercise.name}.`,
    totalTime: howToTotalTime,
    ...(exercise.equipment !== 'bodyweight'
      ? { tool: [{ '@type': 'HowToTool', name: equipLabel }] }
      : {}),
    step: exercise.instructions.map((text, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      text,
    })),
  };

  const faqs = [
    {
      q: `What muscles does ${exercise.name} work?`,
      a: `${exercise.name} primarily targets the ${exercise.primaryMuscle.toLowerCase()}${
        exercise.secondaryMuscles.length > 0
          ? `, with secondary involvement from ${exercise.secondaryMuscles.join(', ').toLowerCase()}`
          : ''
      }.`,
    },
    {
      q: `How many sets and reps should I do for ${exercise.name}?`,
      a: `Most ${exercise.difficulty} lifters start with ${exercise.defaultSets} working sets of ${exercise.defaultReps} reps and rest ${exercise.defaultRestSeconds} seconds between sets.`,
    },
    ...(altExercises.length > 0
      ? [
          {
            q: `What are the best alternatives to ${exercise.name}?`,
            a: `Great alternatives targeting similar muscles include ${altExercises.map((a) => a.name).join(', ')}.`,
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          howToJsonLd,
          buildFaqJsonLd(faqs),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Exercises', path: '/exercises' },
            ...(muscleHub
              ? [{ name: muscleHub.muscle, path: `/exercises/muscle/${muscleHub.slug}` }]
              : []),
            { name: exercise.name, path: `/exercises/${exercise.slug}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-ink-muted">
          <Link href="/exercises" className="inline-flex items-center gap-1.5 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" />
            All 162 Exercises
          </Link>
          {muscleHub && (
            <>
              <span>·</span>
              <Link
                href={`/exercises/muscle/${muscleHub.slug}`}
                className="text-accent-600 hover:underline dark:text-accent-400"
              >
                {muscleHub.muscle} Exercises ({muscleHub.exercises.length})
              </Link>
            </>
          )}
        </div>

        <Card padding="lg">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-600 dark:text-accent-400">
                <Dumbbell className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">{exercise.name}</h1>
                <p className="text-sm capitalize text-ink-muted">
                  Primary Muscle: <strong className="text-ink">{exercise.primaryMuscle}</strong>
                  {exercise.secondaryMuscles.length > 0
                    ? ` · Secondary: ${exercise.secondaryMuscles.join(', ')}`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="accent">{exercise.difficulty}</Badge>
              <Badge variant="outline">{equipLabel}</Badge>
              <Badge variant="default">
                {exercise.defaultSets} × {exercise.defaultReps}
              </Badge>
            </div>
          </div>

          {/* Direct AEO Answer Summary */}
          <div className="mt-6 rounded-xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              What Is {exercise.name} and Which Muscles Does It Target?
            </h2>
            <p className="mt-1">
              {exercise.name} is a {exercise.difficulty} {exercise.category} movement targeting the{' '}
              {exercise.primaryMuscle.toLowerCase()}
              {exercise.secondaryMuscles.length > 0
                ? ` (with secondary work on ${exercise.secondaryMuscles.join(', ').toLowerCase()})`
                : ''}{' '}
              using {equipLabel}. Most lifters perform {exercise.defaultSets} working sets of{' '}
              {exercise.defaultReps} reps with {exercise.defaultRestSeconds} seconds rest between
              sets.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <CheckCircle2 className="h-5 w-5 text-accent-500" />
                How Do You Perform {exercise.name} Safely?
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
                What Common Mistakes Should You Avoid?
              </h2>
              <ul className="mt-3 list-disc space-y-2.5 pl-5 text-sm text-ink-muted">
                {exercise.mistakes.map((mistake, idx) => (
                  <li key={idx}>{mistake}</li>
                ))}
              </ul>
            </div>
          </div>

          {altExercises.length > 0 && (
            <div className="mt-8 border-t border-border pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
                What Are the Best Alternatives to {exercise.name}?
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {altExercises.map((alt) => (
                  <Link
                    key={alt.slug}
                    href={`/exercises/${alt.slug}`}
                    className="rounded-xl border border-border bg-surface-muted/60 px-3.5 py-2 text-sm font-semibold text-ink transition hover:border-accent-500"
                  >
                    {alt.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* FAQs */}
          <div className="mt-8 space-y-3 border-t border-border pt-6">
            <h2 className="text-lg font-bold text-ink">Frequently Asked Questions</h2>
            {faqs.map((f) => (
              <div key={f.q} className="rounded-xl bg-surface-muted/50 p-4">
                <h3 className="text-sm font-bold text-ink">{f.q}</h3>
                <p className="mt-1 text-sm text-ink-muted">{f.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-ink-muted">
            <span>
              Last updated: {BRAND_CONFIG.contentLastUpdatedLabel} ·{' '}
              <Link href="/editorial-policy" className="underline hover:text-ink">
                Training Methodology
              </Link>{' '}
              ·{' '}
              <Link href="/medical-disclaimer" className="underline hover:text-ink">
                Medical Disclaimer
              </Link>
            </span>
            <Link
              href="/pricing"
              className="font-semibold text-accent-600 hover:underline dark:text-accent-400"
            >
              Get a Custom {BRAND_CONFIG.name} Workout Plan ($9.99/mo
              <LocalCurrencyPrice />) →
            </Link>
          </div>
        </Card>

        <ProPromoBanner compact />
      </main>

      <MarketingFooter />
    </div>
  );
}
