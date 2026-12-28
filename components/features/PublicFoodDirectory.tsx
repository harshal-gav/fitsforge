'use client';

import React, { useDeferredValue, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Utensils } from 'lucide-react';
import type { DietPreference, FoodItem } from '@/types';
import { FOOD_CATEGORIES } from '@/lib/generators/mealPlanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';

const CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All Categories' },
  ...FOOD_CATEGORIES.map((c) => ({ id: c, label: c })),
];

const DIET_FILTERS: Array<{ id: DietPreference | 'all'; label: string }> = [
  { id: 'all', label: 'All Diets' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'eggetarian', label: 'Eggetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'halal', label: 'Halal' },
  { id: 'keto', label: 'Keto' },
];

export function PublicFoodDirectory({
  foods,
  initialQuery = '',
}: {
  foods: FoodItem[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);
  const [category, setCategory] = useState<string>('all');
  const [diet, setDiet] = useState<DietPreference | 'all'>('all');

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return foods.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (diet !== 'all' && !f.dietTags.includes(diet)) return false;
      if (q && !f.name.toLowerCase().includes(q) && !f.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [foods, deferredQuery, category, diet]);

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setDiet('all');
  };

  return (
    <div className="space-y-5">
      <h2 className="sr-only">Browse {foods.length} Food Nutrition Profiles</h2>
      <Card padding="sm" className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
            <Input
              aria-label="Search food database"
              placeholder="Search chicken, oats, yogurt, salmon, tofu, lentils..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="w-full md:w-56">
            <select
              aria-label="Filter by food category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-ink focus:border-accent-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
          <div className="flex flex-wrap gap-2">
            {DIET_FILTERS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDiet(d.id)}
                className={`min-h-[36px] rounded-pill border px-3 py-1.5 text-xs font-medium transition ${
                  diet === d.id
                    ? 'border-accent-500 bg-accent-500/15 font-semibold text-accent-700 dark:text-accent-300'
                    : 'border-border text-ink-muted hover:text-ink'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-medium text-ink-muted">
            Showing <strong className="text-ink">{filtered.length}</strong> of {foods.length} foods
          </span>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Utensils className="h-6 w-6" />}
          title="No foods matched those filters"
          description="Try clearing your search term or switching back to All Categories / All Diets."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((food) => (
            <Link key={food.id} href={`/foods/${food.id}`} className="card-cv">
              <Card
                className="flex h-full flex-col justify-between transition hover:border-accent-500/50"
                padding="sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-ink">{food.name}</h3>
                    <Badge variant="outline" className="shrink-0">
                      {food.category}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">{food.servingLabel}</p>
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
      )}
    </div>
  );
}
