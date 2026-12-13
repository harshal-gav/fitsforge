import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { getAllExercises } from '@/lib/generators/workoutGenerator';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ExerciseLibrary } from '@/components/features/ExerciseLibrary';

export const metadata: Metadata = buildPageMetadata({
  title: '162+ Exercise Library — Form Guides & Alternatives',
  description:
    'Browse 162 strength, bodyweight, dumbbell, and barbell exercises with step-by-step instructions, mistakes to avoid, and swaps.',
  path: '/exercises',
});

export default function PublicExercisesPage() {
  const exercises = getAllExercises();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Exercise Library', path: '/exercises' },
        ])}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
            Quick Summary · Updated December 2026
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">
            The FitsForge Exercise Library includes {exercises.length} strength, hypertrophy, core,
            and mobility movements across 8 equipment categories—complete with set/rep targets,
            step-by-step execution cues, common errors, and equipment alternatives.
          </p>
        </div>

        <ExerciseLibrary />

        <div className="mt-10 rounded-2xl border border-border bg-surface-card p-6 text-center">
          <h2 className="text-lg font-bold text-ink">
            Want a personalized weekly split built from these exercises?
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Choose your training days and available equipment in 60 seconds—free forever.
          </p>
          <Link
            href="/signup"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-accent-600 px-5 text-sm font-semibold text-white hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
          >
            Generate My Workout Split
          </Link>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
