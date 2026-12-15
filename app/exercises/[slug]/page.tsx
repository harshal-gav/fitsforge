import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft, CheckCircle2, Dumbbell } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { getAllExercises, getExerciseBySlug } from '@/lib/generators/workoutGenerator';
import { buildPageMetadata, compactSeoTitle } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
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
  return buildPageMetadata({
    title: compactSeoTitle(exercise.name, ': Form & Muscles', 47),
    description: `How to do ${exercise.name} (${equipLabel}) for ${exercise.primaryMuscle}: step-by-step form cues, common mistakes, and ${exercise.defaultSets}x${exercise.defaultReps} rep guide.`,
    path: `/exercises/${exercise.slug}`,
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

  const howToJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to Perform ${exercise.name}`,
    description: `Proper technique, target muscles (${exercise.primaryMuscle}), and common mistakes for ${exercise.name}.`,
    step: exercise.instructions.map((text, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      text,
    })),
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          howToJsonLd,
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Exercises', path: '/exercises' },
            { name: exercise.name, path: `/exercises/${exercise.slug}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/exercises"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All 162 Exercises
        </Link>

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
            <strong>Quick Summary:</strong> {exercise.name} is a {exercise.difficulty}{' '}
            {exercise.category} movement targeting the {exercise.primaryMuscle.toLowerCase()} using{' '}
            {equipLabel}. Most lifters perform {exercise.defaultSets} working sets of{' '}
            {exercise.defaultReps} reps with {exercise.defaultRestSeconds} seconds rest between
            sets.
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

          {exercise.alternatives.length > 0 && (
            <div className="mt-8 border-t border-border pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
                What Are the Best Alternatives to {exercise.name}?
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

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-ink-muted">
            <span>
              Last updated: December 13, 2026 ·{' '}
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
              Get a Custom {BRAND_CONFIG.name} Workout Plan ($9.99/mo) →
            </Link>
          </div>
        </Card>

        <ProPromoBanner compact />
      </main>

      <MarketingFooter />
    </div>
  );
}
