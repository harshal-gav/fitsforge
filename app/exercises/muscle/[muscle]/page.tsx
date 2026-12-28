import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, Dumbbell } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import {
  getExerciseMuscleHubBySlug,
  getExerciseMuscleHubs,
} from '@/lib/generators/workoutGenerator';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
  buildFaqJsonLd,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function generateStaticParams(): Array<{ muscle: string }> {
  return getExerciseMuscleHubs().map((hub) => ({ muscle: hub.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ muscle: string }>;
}): Promise<Metadata> {
  const { muscle } = await params;
  const hub = getExerciseMuscleHubBySlug(muscle);
  if (!hub) {
    return buildPageMetadata({
      title: 'Muscle Group Not Found',
      description: 'Requested muscle exercise hub was not found.',
      path: `/exercises/muscle/${muscle}`,
      noindex: true,
    });
  }

  return buildPageMetadata({
    title: `${hub.muscle} Exercises: Form, Sets & Swaps`,
    description: `Browse ${hub.exercises.length} ${hub.muscle.toLowerCase()} exercises across home and gym equipment with step-by-step form cues, common mistakes, and movement swaps.`,
    path: `/exercises/muscle/${hub.slug}`,
    keywords: [
      `${hub.muscle} exercises`,
      `best ${hub.muscle.toLowerCase()} workout movements`,
      `home and gym ${hub.muscle.toLowerCase()} exercises`,
    ],
  });
}

export default async function ExerciseMuscleHubPage({
  params,
}: {
  params: Promise<{ muscle: string }>;
}) {
  const { muscle } = await params;
  const hub = getExerciseMuscleHubBySlug(muscle);
  if (!hub) {
    notFound();
  }

  const allHubs = getExerciseMuscleHubs();
  const homeCount = hub.exercises.filter((e) =>
    ['bodyweight', 'dumbbells', 'kettlebell', 'resistance_bands', 'pullup_bar'].includes(
      e.equipment,
    ),
  ).length;
  const compoundExercises = hub.exercises.filter((e) => e.category === 'compound');

  const faqs = [
    {
      q: `How many ${hub.muscle.toLowerCase()} exercises are available for home workouts?`,
      a: `Out of ${hub.exercises.length} ${hub.muscle.toLowerCase()} movements in FitsForge, ${homeCount} can be performed with home or minimal gear (bodyweight, dumbbells, kettlebells, resistance bands, or a pull-up bar).`,
    },
    {
      q: `How many weekly sets should I do for ${hub.muscle.toLowerCase()}?`,
      a: `Most lifters grow steadily with 10–18 working sets per muscle group per week split across 2–3 training sessions, adjusting volume upward only while recovery and performance progress.`,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildCollectionItemListJsonLd({
            name: `${hub.muscle} Exercise Form Library`,
            description: `${hub.exercises.length} ${hub.muscle.toLowerCase()} movements with form instructions, mistakes to avoid, and swaps.`,
            path: `/exercises/muscle/${hub.slug}`,
            items: hub.exercises.map((ex) => ({
              name: ex.name,
              path: `/exercises/${ex.slug}`,
              description: `${ex.equipment.replace(/_/g, ' ')} (${ex.difficulty}) — ${ex.defaultSets}x${ex.defaultReps}`,
            })),
          }),
          buildFaqJsonLd(faqs),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Exercises', path: '/exercises' },
            { name: hub.muscle, path: `/exercises/muscle/${hub.slug}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/exercises"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All 162 Exercises
        </Link>

        <div>
          <h1 className="text-3xl font-extrabold text-ink">
            {hub.muscle} Exercises: Form Guides &amp; Swaps ({hub.exercises.length} Movements)
          </h1>
          <div className="mt-4 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              Which {hub.muscle} Exercises Are Included for Home and Gym Training?
            </h2>
            <p className="mt-1">
              FitsForge includes {hub.exercises.length} {hub.muscle.toLowerCase()} exercises (
              {compoundExercises.length} compound lifts and {homeCount} home-compatible movements).
              Open any guide for step-by-step form cues, mistakes to avoid, set/rep targets, and
              equipment swaps. Updated {BRAND_CONFIG.contentLastUpdatedLabel}.
            </p>
          </div>
        </div>

        {/* Muscle Hub Switcher */}
        <nav aria-label="Muscle groups" className="flex flex-wrap gap-2">
          {allHubs.map((other) => (
            <Link
              key={other.slug}
              href={`/exercises/muscle/${other.slug}`}
              className={`inline-flex min-h-[36px] items-center rounded-pill border px-3 py-1.5 text-xs font-semibold transition ${
                other.slug === hub.slug
                  ? 'border-accent-500 bg-accent-500/15 text-accent-700 dark:text-accent-300'
                  : 'border-border bg-surface-card text-ink-muted hover:text-ink'
              }`}
            >
              {other.muscle} ({other.exercises.length})
            </Link>
          ))}
        </nav>

        {/* Summary Table */}
        <Card padding="lg" className="space-y-3">
          <h2 className="text-lg font-bold text-ink">
            {hub.muscle} Exercise Quick Reference
          </h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5">Exercise</th>
                  <th className="px-4 py-2.5">Equipment</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Starter Sets × Reps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {hub.exercises.slice(0, 8).map((ex) => (
                  <tr key={ex.slug}>
                    <td className="px-4 py-2.5 font-semibold text-ink">
                      <Link
                        href={`/exercises/${ex.slug}`}
                        className="underline hover:text-accent-600"
                      >
                        {ex.name}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 capitalize text-ink-muted">
                      {ex.equipment.replace(/_/g, ' ')}
                    </td>
                    <td className="px-4 py-2.5 capitalize text-ink-muted">{ex.category}</td>
                    <td className="px-4 py-2.5 font-mono text-ink">
                      {ex.defaultSets} × {ex.defaultReps}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Full Grid */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-ink">
            All {hub.exercises.length} {hub.muscle} Guides
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hub.exercises.map((ex) => (
              <Link key={ex.slug} href={`/exercises/${ex.slug}`} className="card-cv">
                <Card
                  className="flex h-full flex-col justify-between transition hover:border-accent-500/40"
                  padding="sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500/10 text-accent-600 dark:text-accent-400">
                        <Dumbbell className="h-4 w-4" />
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {ex.difficulty}
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-ink">{ex.name}</h3>
                    <p className="mt-1 text-xs capitalize text-ink-muted">
                      {ex.equipment.replace(/_/g, ' ')} · {ex.category} · {ex.defaultSets} ×{' '}
                      {ex.defaultReps}
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-ink">Frequently Asked Questions</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {faqs.map((f) => (
              <Card key={f.q} padding="md">
                <h3 className="text-sm font-bold text-ink">{f.q}</h3>
                <p className="mt-1 text-sm text-ink-muted">{f.a}</p>
              </Card>
            ))}
          </div>
        </section>

        <ProPromoBanner compact />
      </main>

      <MarketingFooter />
    </div>
  );
}
