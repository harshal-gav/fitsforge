'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Utensils } from 'lucide-react';
import type { DietPreference, FoodItem, FoodRegion } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';

const REGIONS: Array<{ id: FoodRegion | 'all'; label: string }> = [
  { id: 'all', label: 'All Regions' },
  { id: 'indian', label: 'Indian' },
  { id: 'uk', label: 'UK' },
  { id: 'european', label: 'European' },
  { id: 'us', label: 'US' },
  { id: 'global', label: 'Global' },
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
  const [region, setRegion] = useState<FoodRegion | 'all'>('all');
  const [diet, setDiet] = useState<DietPreference | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foods.filter((f) => {
      if (region !== 'all' && f.region !== region) return false;
      if (diet !== 'all' && !f.dietTags.includes(diet)) return false;
      if (q && !f.name.toLowerCase().includes(q) && !f.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [foods, query, region, diet]);

  const resetFilters = () => {
    setQuery('');
    setRegion('all');
    setDiet('all');
  };

  return (
    <div className="space-y-5">
      <Card padding="sm" className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
            <Input
              aria-label="Search food database"
              placeholder="Search paneer, dal, dosa, skyr, porridge, chicken..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRegion(r.id)}
                className={`rounded-pill px-3 py-1.5 text-xs font-semibold transition ${
                  region === r.id
                    ? 'bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950'
                    : 'bg-surface-muted text-ink-muted hover:text-ink'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
          <div className="flex flex-wrap gap-1.5">
            {DIET_FILTERS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDiet(d.id)}
                className={`rounded-pill border px-2.5 py-1 text-xs font-medium transition ${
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
          description="Try clearing your search term or switching back to All Regions / All Diets."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((food) => (
            <Link key={food.id} href={`/foods/${food.id}`}>
              <Card
                className="flex h-full flex-col justify-between transition hover:border-accent-500/50"
                padding="sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-sm font-bold text-ink">{food.name}</h2>
                    <Badge variant="outline" className="shrink-0 uppercase">
                      {food.region}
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
