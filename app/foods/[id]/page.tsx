import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import {
  foodCategoryToSlug,
  getAllFoods,
  getFoodCategoryHubBySlug,
} from '@/lib/generators/mealPlanner';
import { buildPageMetadata, compactSeoTitle } from '@/lib/seo/metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildFoodNutritionJsonLd,
  formatFoodServingLabel,
  JsonLd,
} from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { LocalCurrencyPrice } from '@/components/subscription/LocalCurrencyPrice';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function generateStaticParams(): Array<{ id: string }> {
  return getAllFoods().map((food) => ({ id: food.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const food = getAllFoods().find((f) => f.id === id);

  if (!food) {
    return buildPageMetadata({
      title: 'Food Not Found',
      description: 'Requested nutrition entry was not found.',
      path: `/foods/${id}`,
      noindex: true,
    });
  }

  const servingText = formatFoodServingLabel(food.servingLabel, food.servingGrams);
  const rawDesc = `${food.name} (${servingText}) has ${food.calories} kcal, ${food.proteinG}g protein, ${food.carbsG}g carbs, ${food.fatG}g fat & ${food.fiberG}g fiber. View macros, portions & diet tags.`;
  const description =
    rawDesc.length <= 160
      ? rawDesc
      : `${food.name} (${servingText}): ${food.calories} kcal, ${food.proteinG}g protein, ${food.carbsG}g carbs & ${food.fatG}g fat. See portions & diet tags.`;

  return buildPageMetadata({
    title: compactSeoTitle(food.name, ': Calories & Macros', 48),
    description,
    path: `/foods/${food.id}`,
    keywords: [
      `${food.name} calories`,
      `${food.name} protein`,
      `${food.name} macros`,
      `${food.name} nutrition facts`,
      `${food.category} calories`,
    ],
  });
}

export default async function FoodDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const allFoods = getAllFoods();
  const food = allFoods.find((f) => f.id === id);

  if (!food) {
    notFound();
  }

  const proteinPct = Math.round(((food.proteinG * 4) / Math.max(1, food.calories)) * 100);
  const carbsPct = Math.round(((food.carbsG * 4) / Math.max(1, food.calories)) * 100);
  const fatPct = Math.round(((food.fatG * 9) / Math.max(1, food.calories)) * 100);
  const pctOf2000Kcal = Math.round((food.calories / 2000) * 100);
  const pctOf150Protein = Math.round((food.proteinG / 150) * 100);

  const servingText = formatFoodServingLabel(food.servingLabel, food.servingGrams);
  const categoryHub = getFoodCategoryHubBySlug(foodCategoryToSlug(food.category));
  const related = allFoods
    .filter((f) => f.id !== food.id && f.category === food.category)
    .slice(0, 6);

  const suggestedGuide = food.dietTags.includes('keto')
    ? {
        href: '/guides/keto-low-carb-meal-plan',
        label: 'Keto & Low-Carb Meal Plan Guide',
      }
    : food.dietTags.includes('vegetarian') || food.dietTags.includes('vegan')
      ? {
          href: '/guides/high-protein-vegetarian-vegan-eggetarian-meal-plan',
          label: 'High-Protein Veg & Vegan Meal Plan',
        }
      : food.dietTags.includes('halal')
        ? {
            href: '/guides/halal-meal-plan-for-muscle-gain',
            label: 'Halal Meal Plan for Muscle Gain',
          }
        : {
            href: '/guides/everyday-staple-foods-macro-guide',
            label: 'Everyday Staple Foods Macro Guide',
          };

  const faqs = [
    {
      q: `How many calories are in ${food.name}?`,
      a: `One standard serving of ${food.name} (${servingText}) provides ${food.calories} calories (${food.proteinG} g protein, ${food.carbsG} g carbohydrates, ${food.fatG} g fat, and ${food.fiberG} g dietary fiber).`,
    },
    {
      q: `Is ${food.name} good for high-protein or weight-loss diets?`,
      a: `${food.name} derives roughly ${proteinPct}% of its calories from protein (${food.proteinG} g per ${food.calories} kcal), supplying ${pctOf150Protein}% of a 150 g daily protein target and ${pctOf2000Kcal}% of a 2,000 kcal plan. Pairing it with fiber-rich vegetables or a lean protein side helps tailor it to muscle-gain or fat-loss goals.`,
    },
    {
      q: `Which diets and allergens apply to ${food.name}?`,
      a: `Compatible diet tags: ${food.dietTags.join(', ')}. ${
        food.allergens.length > 0
          ? `Common allergens flagged: ${food.allergens.join(', ')}.`
          : 'No top-9 common allergens flagged in the base recipe.'
      }`,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          buildFoodNutritionJsonLd(food),
          buildFaqJsonLd(faqs),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Foods', path: '/foods' },
            ...(categoryHub
              ? [{ name: categoryHub.category, path: `/foods/category/${categoryHub.slug}` }]
              : []),
            { name: food.name, path: `/foods/${food.id}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-ink-muted">
          <Link href="/foods" className="inline-flex items-center gap-1.5 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" />
            All {allFoods.length} Foods
          </Link>
          {categoryHub && (
            <>
              <span>·</span>
              <Link
                href={`/foods/category/${categoryHub.slug}`}
                className="text-accent-600 hover:underline dark:text-accent-400"
              >
                {categoryHub.category} ({categoryHub.foods.length})
              </Link>
            </>
          )}
        </div>

        <Card padding="lg">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {categoryHub ? (
                  <Link href={`/foods/category/${categoryHub.slug}`}>
                    <Badge variant="accent">{food.category}</Badge>
                  </Link>
                ) : (
                  <Badge variant="accent">{food.category}</Badge>
                )}
                {food.dietTags.slice(0, 2).map((tag) => (
                  <Badge key={tag} variant="outline" className="capitalize">
                    {tag}
                  </Badge>
                ))}
              </div>
              <h1 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
                {food.name} — Calories &amp; Nutrition Facts
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                Standard serving: <strong className="text-ink">{servingText}</strong>
              </p>
            </div>
            <div className="rounded-2xl border border-accent-500/30 bg-accent-500/10 px-4 py-2.5 text-right">
              <p className="text-[11px] font-bold uppercase text-accent-700 dark:text-accent-300">
                Calories
              </p>
              <p className="font-mono text-2xl font-extrabold text-ink">{food.calories} kcal</p>
            </div>
          </div>

          {/* Direct AEO Answer */}
          <div className="mt-5 rounded-xl border border-border bg-surface-muted/60 p-4 text-sm leading-relaxed text-ink">
            <h2 className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              How Many Calories and Macros Are in {food.name}?
            </h2>
            <p className="mt-1">
              One serving of {food.name} ({servingText}) contains{' '}
              <strong>{food.calories} kcal</strong> ({pctOf2000Kcal}% of a 2,000 kcal day),{' '}
              <strong>{food.proteinG} g protein</strong> ({proteinPct}% of calories ·{' '}
              {pctOf150Protein}% of a 150 g protein goal), <strong>{food.carbsG} g carbs</strong> (
              {carbsPct}%), <strong>{food.fatG} g fat</strong> ({fatPct}%), and{' '}
              <strong>{food.fiberG} g fiber</strong>.
            </p>
          </div>

          {/* Macro & Micronutrient Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Protein', value: `${food.proteinG} g`, sub: `${proteinPct}% energy` },
              { label: 'Carbs', value: `${food.carbsG} g`, sub: `${carbsPct}% energy` },
              { label: 'Fat', value: `${food.fatG} g`, sub: `${fatPct}% energy` },
              { label: 'Fiber', value: `${food.fiberG} g`, sub: 'Dietary fiber' },
            ].map((m) => (
              <div key={m.label} className="rounded-xl border border-border p-3.5">
                <p className="text-xs text-ink-muted">{m.label}</p>
                <p className="mt-1 font-mono text-xl font-extrabold text-ink">{m.value}</p>
                <p className="text-[11px] text-ink-muted">{m.sub}</p>
              </div>
            ))}
          </div>

          {/* Serving Scaling Table */}
          <div className="mt-8">
            <h2 className="text-lg font-bold text-ink">
              What Are the Macros for Different Portion Sizes of {food.name}?
            </h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                  <tr>
                    <th className="px-4 py-2.5">Portion</th>
                    <th className="px-4 py-2.5">Weight</th>
                    <th className="px-4 py-2.5">Calories</th>
                    <th className="px-4 py-2.5">Protein</th>
                    <th className="px-4 py-2.5">Carbs</th>
                    <th className="px-4 py-2.5">Fat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono text-xs sm:text-sm">
                  {[0.5, 1, 1.5, 2].map((mult) => (
                    <tr key={mult}>
                      <td className="px-4 py-2.5 font-sans font-semibold text-ink">{mult}×</td>
                      <td className="px-4 py-2.5 text-ink-muted">
                        {Math.round(food.servingGrams * mult)} g
                      </td>
                      <td className="px-4 py-2.5 font-bold text-ink">
                        {Math.round(food.calories * mult)} kcal
                      </td>
                      <td className="px-4 py-2.5 text-ink">
                        {Number((food.proteinG * mult).toFixed(1))} g
                      </td>
                      <td className="px-4 py-2.5 text-ink">
                        {Number((food.carbsG * mult).toFixed(1))} g
                      </td>
                      <td className="px-4 py-2.5 text-ink">
                        {Number((food.fatG * mult).toFixed(1))} g
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Micronutrients & Diet Tags */}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-border p-4">
              <h2 className="text-base font-bold text-ink">Micronutrients per Serving</h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Iron</dt>
                  <dd className="font-mono font-semibold text-ink">
                    {food.micronutrients.ironMg ?? 0} mg
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Calcium</dt>
                  <dd className="font-mono font-semibold text-ink">
                    {food.micronutrients.calciumMg ?? 0} mg
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Potassium</dt>
                  <dd className="font-mono font-semibold text-ink">
                    {food.micronutrients.potassiumMg ?? 0} mg
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Vitamin C</dt>
                  <dd className="font-mono font-semibold text-ink">
                    {food.micronutrients.vitaminCMg ?? 0} mg
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Sodium</dt>
                  <dd className="font-mono font-semibold text-ink">
                    {food.micronutrients.sodiumMg ?? 0} mg
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-border p-4">
              <h2 className="text-base font-bold text-ink">Diet Compatibility &amp; Allergens</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {food.dietTags.map((tag) => (
                  <Badge key={tag} variant="accent" className="capitalize">
                    {tag}
                  </Badge>
                ))}
              </div>
              <p className="mt-4 text-xs text-ink-muted">
                <strong>Allergens:</strong>{' '}
                {food.allergens.length > 0
                  ? food.allergens.join(', ')
                  : 'None flagged in base dish'}
              </p>
              <div className="mt-4 flex items-start gap-2 text-xs text-ink-muted">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                <span>
                  See your daily targets in the{' '}
                  <Link href="/calculators/macro" className="font-semibold text-accent-600 underline">
                    Macro Calculator
                  </Link>{' '}
                  or{' '}
                  <Link href="/calculators/protein" className="font-semibold text-accent-600 underline">
                    Protein Calculator
                  </Link>
                  , read our{' '}
                  <Link href={suggestedGuide.href} className="font-semibold text-accent-600 underline">
                    {suggestedGuide.label}
                  </Link>
                  , or log {food.name} with{' '}
                  <Link href="/pricing" className="font-semibold text-accent-600 underline">
                    {BRAND_CONFIG.name} Pro ($9.99/mo
                    <LocalCurrencyPrice />)
                  </Link>
                  .
                </span>
              </div>
            </div>
          </div>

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

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-ink-muted">
            <span>
              Last updated: {BRAND_CONFIG.contentLastUpdatedLabel} ·{' '}
              <Link href="/editorial-policy" className="underline hover:text-ink">
                Sources &amp; Nutrition Methodology
              </Link>
            </span>
            <span>{BRAND_CONFIG.disclaimer}</span>
          </div>
        </Card>

        {related.length > 0 && (
          <div>
            <h2 className="mb-3 text-base font-bold text-ink">Related Foods</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {related.map((item) => (
                <Link key={item.id} href={`/foods/${item.id}`}>
                  <Card padding="sm" className="transition hover:border-accent-500/40">
                    <p className="text-sm font-bold text-ink">{item.name}</p>
                    <p className="mt-1 font-mono text-xs text-ink-muted">
                      {item.calories} kcal · {item.proteinG}g protein
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        <ProPromoBanner compact />
      </main>

      <MarketingFooter />
    </div>
  );
}
