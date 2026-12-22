import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
  buildFaqJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { getAllExercises } from '@/lib/generators/workoutGenerator';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ExerciseLibrary } from '@/components/features/ExerciseLibrary';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = buildPageMetadata({
  title: '162+ Exercise Form Library & Swaps',
  description:
    'Browse 162+ strength, bodyweight, dumbbell, and barbell exercises with step-by-step form instructions, common mistakes to avoid, and equipment swaps.',
  path: '/exercises',
  keywords: [
    'exercise form library',
    'strength training exercise guides',
    'home bodyweight and dumbbell exercises',
    'exercise alternatives and swaps',
  ],
});

const FAQS = [
  {
    q: 'How many exercises and equipment options are included?',
    a: 'FitsForge includes 162+ guided exercises spanning 8 equipment categories: bodyweight, dumbbells, barbell & rack, kettlebells, resistance bands, pull-up bar, cable machine, and gym machines.',
  },
  {
    q: 'Does FitsForge suggest alternatives if I train at home?',
    a: 'Yes. Every exercise page lists movement alternatives by muscle group, and FitsForge Pro builds Full Body, Upper/Lower, or Push/Pull/Legs splits around your exact home or gym equipment with 1-tap swaps.',
  },
];

export default function PublicExercisesPage() {
  const exercises = getAllExercises();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildCollectionItemListJsonLd({
            name: 'FitsForge Exercise Form Library',
            description:
              '162+ strength, hypertrophy, core, and mobility movements with step-by-step cues and swaps.',
            path: '/exercises',
            items: exercises.slice(0, 24).map((ex) => ({
              name: ex.name,
              path: `/exercises/${ex.slug}`,
              description: `${ex.primaryMuscle} (${ex.equipment.replace(/_/g, ' ')}) — ${ex.defaultSets}x${ex.defaultReps}`,
            })),
          }),
          buildFaqJsonLd(FAQS),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Exercise Library', path: '/exercises' },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <div className="rounded-2xl border border-accent-500/25 bg-accent-500/5 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
            Quick Summary · Updated December 22, 2026
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">
            The FitsForge Exercise Library includes {exercises.length} strength, hypertrophy, core,
            and mobility movements across 8 equipment categories—complete with set/rep targets,
            step-by-step execution cues, common errors, and equipment alternatives. Not sure how to
            structure your week? Compare splits in our{' '}
            <Link
              href="/guides/upper-lower-vs-push-pull-legs"
              className="font-semibold underline"
            >
              Upper/Lower vs Push Pull Legs Guide
            </Link>{' '}
            or{' '}
            <Link href="/guides/best-workout-split-for-beginners" className="font-semibold underline">
              Beginner Split Guide
            </Link>
            .
          </p>
        </div>

        <ExerciseLibrary />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-ink">Frequently Asked Questions</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {FAQS.map((f) => (
              <Card key={f.q} padding="md">
                <h3 className="text-sm font-bold text-ink">{f.q}</h3>
                <p className="mt-1 text-sm text-ink-muted">{f.a}</p>
              </Card>
            ))}
          </div>
        </section>

        <ProPromoBanner headline="Turn these exercises into a custom weekly plan with Pro" />
      </main>

      <MarketingFooter />
    </div>
  );
}
