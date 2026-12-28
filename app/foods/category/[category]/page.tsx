import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import {
  getFoodCategoryHubBySlug,
  getFoodCategoryHubs,
} from '@/lib/generators/mealPlanner';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
  buildFaqJsonLd,
  formatFoodServingLabel,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function generateStaticParams(): Array<{ category: string }> {
  return getFoodCategoryHubs().map((hub) => ({ category: hub.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const hub = getFoodCategoryHubBySlug(category);
  if (!hub) {
    return buildPageMetadata({
      title: 'Food Category Not Found',
      description: 'Requested food nutrition category was not found.',
      path: `/foods/category/${category}`,
      noindex: true,
    });
  }

  const baseTitle = `${hub.category} Calories & Macros`;
  const countSuffix = ` (${hub.foods.length} Foods)`;

  return buildPageMetadata({
    title:
      baseTitle.length + countSuffix.length <= 48 ? `${baseTitle}${countSuffix}` : baseTitle,
    description: `Browse ${hub.foods.length} ${hub.category.toLowerCase()} foods with standardized serving sizes, calories, protein, carbs, fat, fiber, diet tags, and allergen alerts.`,
    path: `/foods/category/${hub.slug}`,
    keywords: [
      `${hub.category} calories`,
      `${hub.category} protein macros`,
      `${hub.category} nutrition database`,
    ],
  });
}

export default async function FoodCategoryHubPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const hub = getFoodCategoryHubBySlug(category);
  if (!hub) {
    notFound();
  }

  const allHubs = getFoodCategoryHubs();
  const sortedByProtein = [...hub.foods].sort((a, b) => b.proteinG - a.proteinG);
  const topHighProtein = sortedByProtein.slice(0, 6);
  const avgCalories = Math.round(
    hub.foods.reduce((sum, f) => sum + f.calories, 0) / hub.foods.length,
  );
  const avgProtein = Math.round(
    hub.foods.reduce((sum, f) => sum + f.proteinG, 0) / hub.foods.length,
  );
  const vegCount = hub.foods.filter((f) => f.dietTags.includes('vegetarian')).length;
  const veganCount = hub.foods.filter((f) => f.dietTags.includes('vegan')).length;

  const faqs = [
    {
      q: `How many ${hub.category.toLowerCase()} foods are in FitsForge and what are their average macros?`,
      a: `This category contains ${hub.foods.length} standardized entries averaging ${avgCalories} kcal and ${avgProtein} g protein per serving, including ${vegCount} vegetarian and ${veganCount} vegan options.`,
    },
    {
      q: `Which ${hub.category.toLowerCase()} item has the highest protein per serving?`,
      a: `${topHighProtein[0]?.name} leads this category with ${topHighProtein[0]?.proteinG} g protein in ${topHighProtein[0]?.calories} kcal (${topHighProtein[0]?.servingLabel}).`,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildCollectionItemListJsonLd({
            name: `${hub.category} Calories & Nutrition Database`,
            description: `${hub.foods.length} ${hub.category.toLowerCase()} foods with standardized calories, macros, and allergen labels.`,
            path: `/foods/category/${hub.slug}`,
            items: hub.foods.map((f) => ({
              name: f.name,
              path: `/foods/${f.id}`,
              description: `${f.calories} kcal, ${f.proteinG}g protein (${f.servingLabel})`,
            })),
          }),
          buildFaqJsonLd(faqs),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Foods', path: '/foods' },
            { name: hub.category, path: `/foods/category/${hub.slug}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/foods"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All 327 Food Profiles
        </Link>

        <div>
          <h1 className="text-3xl font-extrabold text-ink">
            {hub.category}: Calories, Protein &amp; Macros ({hub.foods.length} Foods)
          </h1>
          <div className="mt-4 rounded-2xl border border-accent-500/25 bg-accent-500/5 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              What Are Typical Calories and Protein in {hub.category}?
            </h2>
            <p className="mt-1">
              Across all {hub.foods.length} {hub.category.toLowerCase()} items in FitsForge, a
              standard serving averages <strong>{avgCalories} kcal</strong> and{' '}
              <strong>{avgProtein} g protein</strong> ({vegCount} vegetarian, {veganCount} vegan).
              Select any dish below to check full portion scaling, fiber, iron, calcium, potassium,
              vitamin C, and allergen tags. Updated {BRAND_CONFIG.contentLastUpdatedLabel}.
            </p>
          </div>
        </div>

        {/* Category Switcher */}
        <nav aria-label="Food categories" className="flex flex-wrap gap-2">
          {allHubs.map((other) => (
            <Link
              key={other.slug}
              href={`/foods/category/${other.slug}`}
              className={`inline-flex min-h-[36px] items-center rounded-pill border px-3 py-1.5 text-xs font-semibold transition ${
                other.slug === hub.slug
                  ? 'border-accent-500 bg-accent-500/15 text-accent-700 dark:text-accent-300'
                  : 'border-border bg-surface-card text-ink-muted hover:text-ink'
              }`}
            >
              {other.category} ({other.foods.length})
            </Link>
          ))}
        </nav>

        {/* Top High-Protein Table */}
        <Card padding="lg" className="space-y-3">
          <h2 className="text-lg font-bold text-ink">
            Highest-Protein {hub.category} Options
          </h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5">Food</th>
                  <th className="px-4 py-2.5">Serving</th>
                  <th className="px-4 py-2.5">Calories</th>
                  <th className="px-4 py-2.5">Protein</th>
                  <th className="px-4 py-2.5">Carbs / Fat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topHighProtein.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-2.5 font-semibold text-ink">
                      <Link href={`/foods/${item.id}`} className="hover:text-accent-600 underline">
                        {item.name}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-ink-muted">
                      {formatFoodServingLabel(item.servingLabel, item.servingGrams)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-ink">{item.calories} kcal</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-accent-600 dark:text-accent-400">
                      {item.proteinG} g
                    </td>
                    <td className="px-4 py-2.5 font-mono text-ink-muted">
                      {item.carbsG}g C · {item.fatG}g F
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Full Category Food Grid */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-ink">
            All {hub.foods.length} {hub.category} Nutrition Profiles
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {hub.foods.map((food) => (
              <Link key={food.id} href={`/foods/${food.id}`} className="card-cv">
                <Card
                  className="flex h-full flex-col justify-between transition hover:border-accent-500/50"
                  padding="sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-ink">{food.name}</h3>
                      <Badge variant="outline" className="shrink-0 capitalize">
                        {food.dietTags[0]}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {formatFoodServingLabel(food.servingLabel, food.servingGrams)}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 font-mono text-xs">
                    <span className="font-bold text-accent-600 dark:text-accent-400">
                      {food.calories} kcal
                    </span>
                    <span className="text-ink-muted">
                      P {food.proteinG}g · C {food.carbsG}g · F {food.fatG}g
                    </span>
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
