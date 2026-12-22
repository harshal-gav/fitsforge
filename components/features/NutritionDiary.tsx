'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  Plus,
  Search,
  Trash2,
  Zap,
} from 'lucide-react';
import { getAllFoods } from '@/lib/generators/mealPlanner';
import { canUse } from '@/lib/config/features';
import { customFoodInputSchema, quickAddCaloriesSchema } from '@/lib/validation/schemas';
import { addDays, formatReadableDate, toDateKey } from '@/lib/utils/date';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/useToast';
import { useAppStore } from '@/store/useAppStore';
import type { FoodItem, FoodLogEntry, FoodRegion, MealSlot } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { NumberInput } from '@/components/ui/NumberInput';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProGate } from '@/components/subscription/ProGate';
import { ProFeaturePreview } from '@/components/subscription/ProFeaturePreview';
import { SectionTabs } from '@/components/layout/SectionTabs';

const NUTRITION_TABS = [
  { href: '/nutrition', label: 'Daily Food Diary', exact: true },
  { href: '/nutrition/meal-plan', label: '7-Day Meal Plan & Groceries' },
];

const MEAL_SLOTS: Array<{ id: MealSlot; label: string }> = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snacks', label: 'Snacks' },
];

const REGION_FILTERS: Array<{ id: FoodRegion | 'all'; label: string }> = [
  { id: 'all', label: 'All Regions' },
  { id: 'indian', label: 'Indian' },
  { id: 'uk', label: 'UK' },
  { id: 'european', label: 'European' },
  { id: 'us', label: 'US' },
  { id: 'global', label: 'Global' },
];

export function NutritionDiary() {
  const profile = useAppStore((s) => s.bundle.profile);
  const foodLogs = useAppStore((s) => s.bundle.foodLogs);
  const customFoods = useAppStore((s) => s.bundle.customFoods);
  const waterLogs = useAppStore((s) => s.bundle.waterLogs);
  const addFoodLog = useAppStore((s) => s.addFoodLog);
  const removeFoodLog = useAppStore((s) => s.removeFoodLog);
  const addCustomFood = useAppStore((s) => s.addCustomFood);
  const addWaterMl = useAppStore((s) => s.addWaterMl);
  const { plan, loading: subLoading } = useSubscription();
  const { toast } = useToast();

  const [selectedDate, setSelectedDate] = useState(toDateKey());
  const [addModalSlot, setAddModalSlot] = useState<MealSlot | null>(null);
  const [modalTab, setModalTab] = useState<'search' | 'custom'>('search');
  const [quickAddSlot, setQuickAddSlot] = useState<MealSlot | null>(null);
  const [proGateOpen, setProGateOpen] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<FoodRegion | 'all'>('all');
  const [servingsMap, setServingsMap] = useState<Record<string, number>>({});

  // Custom food form
  const [cfName, setCfName] = useState('');
  const [cfServingLabel, setCfServingLabel] = useState('1 serving');
  const [cfServingGrams, setCfServingGrams] = useState<number | ''>(100);
  const [cfCalories, setCfCalories] = useState<number | ''>(200);
  const [cfProtein, setCfProtein] = useState<number | ''>(15);
  const [cfCarbs, setCfCarbs] = useState<number | ''>(20);
  const [cfFat, setCfFat] = useState<number | ''>(6);
  const [cfFiber, setCfFiber] = useState<number | ''>(2);

  // Quick-add form
  const [qaLabel, setQaLabel] = useState('');
  const [qaCalories, setQaCalories] = useState<number | ''>(250);
  const [qaProtein, setQaProtein] = useState<number | ''>(0);
  const [qaCarbs, setQaCarbs] = useState<number | ''>(0);
  const [qaFat, setQaFat] = useState<number | ''>(0);

  const allFoods = useMemo(() => getAllFoods(customFoods), [customFoods]);

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFoods
      .filter((f) => {
        if (regionFilter !== 'all' && f.region !== regionFilter) return false;
        if (q && !f.name.toLowerCase().includes(q) && !f.category.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .slice(0, 40);
  }, [allFoods, searchQuery, regionFilter]);

  const dayEntries = useMemo(
    () => foodLogs.filter((entry) => entry.date === selectedDate),
    [foodLogs, selectedDate],
  );

  const totals = useMemo(
    () =>
      dayEntries.reduce(
        (acc, e) => ({
          calories: acc.calories + e.calories,
          proteinG: acc.proteinG + e.proteinG,
          carbsG: acc.carbsG + e.carbsG,
          fatG: acc.fatG + e.fatG,
          fiberG: acc.fiberG + e.fiberG,
          ironMg: acc.ironMg + (e.micronutrients.ironMg ?? 0),
          calciumMg: acc.calciumMg + (e.micronutrients.calciumMg ?? 0),
          potassiumMg: acc.potassiumMg + (e.micronutrients.potassiumMg ?? 0),
          vitaminCMg: acc.vitaminCMg + (e.micronutrients.vitaminCMg ?? 0),
        }),
        {
          calories: 0,
          proteinG: 0,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          ironMg: 0,
          calciumMg: 0,
          potassiumMg: 0,
          vitaminCMg: 0,
        },
      ),
    [dayEntries],
  );

  const waterMl = useMemo(
    () => waterLogs.find((w) => w.date === selectedDate)?.ml ?? 0,
    [waterLogs, selectedDate],
  );

  if (subLoading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (plan !== 'pro') {
    return (
      <div className="space-y-5">
        <SectionTabs items={NUTRITION_TABS} />
        <ProFeaturePreview
          section="nutrition"
          footerLinks={
            <p className="text-xs text-ink-muted">
              Want to check food calories for free?{' '}
              <Link href="/foods" className="font-semibold text-accent-600 underline">
                Search the 327+ Food Database →
              </Link>
            </p>
          }
        />
      </div>
    );
  }

  if (!profile) return null;

  const showFullMacros = canUse(plan, 'full_macros_and_micronutrients');

  const handleLogFood = async (food: FoodItem) => {
    if (!addModalSlot) return;
    const servings = servingsMap[food.id] ?? 1;
    const entry: FoodLogEntry = {
      id: `flog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: selectedDate,
      slot: addModalSlot,
      foodId: food.id,
      foodName: food.name,
      servings,
      calories: Math.round(food.calories * servings),
      proteinG: Number((food.proteinG * servings).toFixed(1)),
      carbsG: Number((food.carbsG * servings).toFixed(1)),
      fatG: Number((food.fatG * servings).toFixed(1)),
      fiberG: Number((food.fiberG * servings).toFixed(1)),
      micronutrients: {
        ironMg: Number(((food.micronutrients.ironMg ?? 0) * servings).toFixed(1)),
        calciumMg: Math.round((food.micronutrients.calciumMg ?? 0) * servings),
        potassiumMg: Math.round((food.micronutrients.potassiumMg ?? 0) * servings),
        vitaminCMg: Number(((food.micronutrients.vitaminCMg ?? 0) * servings).toFixed(1)),
      },
      loggedAt: new Date().toISOString(),
    };
    await addFoodLog(entry);
    toast({
      title: `Added ${food.name}`,
      description: `${entry.calories} kcal logged to ${addModalSlot}`,
      variant: 'success',
    });
  };

  const handleCreateCustomFood = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = customFoodInputSchema.safeParse({
      name: cfName,
      servingLabel: cfServingLabel,
      servingGrams: cfServingGrams === '' ? NaN : cfServingGrams,
      calories: cfCalories === '' ? NaN : cfCalories,
      proteinG: cfProtein === '' ? 0 : cfProtein,
      carbsG: cfCarbs === '' ? 0 : cfCarbs,
      fatG: cfFat === '' ? 0 : cfFat,
      fiberG: cfFiber === '' ? 0 : cfFiber,
    });

    if (!parsed.success) {
      toast({
        title: 'Invalid food details',
        description: Object.values(parsed.error.flatten().fieldErrors).flat()[0],
        variant: 'error',
      });
      return;
    }

    const newFood: FoodItem = {
      id: `custom-${Date.now()}`,
      ...parsed.data,
      region: 'global',
      category: 'Custom',
      dietTags: [profile.dietPreference],
      allergens: [],
      micronutrients: {},
      isCustom: true,
    };
    await addCustomFood(newFood);
    await handleLogFood(newFood);
    setCfName('');
    setModalTab('search');
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAddSlot) return;
    const parsed = quickAddCaloriesSchema.safeParse({
      label: qaLabel || 'Quick Calories',
      calories: qaCalories === '' ? NaN : qaCalories,
      proteinG: qaProtein === '' ? 0 : qaProtein,
      carbsG: qaCarbs === '' ? 0 : qaCarbs,
      fatG: qaFat === '' ? 0 : qaFat,
    });
    if (!parsed.success) {
      toast({ title: 'Enter valid quick-add calories', variant: 'error' });
      return;
    }
    await addFoodLog({
      id: `qa-${Date.now()}`,
      date: selectedDate,
      slot: quickAddSlot,
      foodId: 'quick-add',
      foodName: parsed.data.label,
      servings: 1,
      calories: Math.round(parsed.data.calories),
      proteinG: parsed.data.proteinG,
      carbsG: parsed.data.carbsG,
      fatG: parsed.data.fatG,
      fiberG: 0,
      micronutrients: {},
      isQuickAdd: true,
      loggedAt: new Date().toISOString(),
    });
    toast({ title: 'Quick calories added', variant: 'success' });
    setQaLabel('');
    setQuickAddSlot(null);
  };

  return (
    <div className="space-y-6">
      <SectionTabs items={NUTRITION_TABS} />

      {/* Header & Date Selector */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Nutrition Diary</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Search {allFoods.length}+ foods across Indian, UK, European, and US cuisines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-border bg-surface-card p-1">
            <button
              type="button"
              onClick={() => {
                if (!showFullMacros) {
                  setProGateOpen(true);
                  return;
                }
                setSelectedDate((d) => addDays(d, -1));
              }}
              aria-label="Previous day"
              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 text-xs font-bold text-ink">
              {selectedDate === toDateKey() ? 'Today' : formatReadableDate(selectedDate)}
            </span>
            <button
              type="button"
              onClick={() => {
                if (!showFullMacros) {
                  setProGateOpen(true);
                  return;
                }
                setSelectedDate((d) => addDays(d, 1));
              }}
              aria-label="Next day"
              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Link href="/nutrition/meal-plan">
            <Button variant="outline" size="sm">
              <CalendarDays className="h-4 w-4" />
              Meal Plan
            </Button>
          </Link>
        </div>
      </div>

      {/* Daily Summary Card */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <ProgressRing
              value={totals.calories}
              max={profile.dailyCalorieTarget}
              size={142}
              strokeWidth={11}
              label="kcal eaten"
              sublabel={`Goal ${profile.dailyCalorieTarget}`}
            />

            <div className="flex-1 space-y-4">
              {showFullMacros ? (
                <>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[
                      {
                        label: 'Protein',
                        val: totals.proteinG,
                        target: profile.macroTargets.proteinG,
                        bar: 'bg-accent-500',
                      },
                      {
                        label: 'Carbs',
                        val: totals.carbsG,
                        target: profile.macroTargets.carbsG,
                        bar: 'bg-sky-500',
                      },
                      {
                        label: 'Fat',
                        val: totals.fatG,
                        target: profile.macroTargets.fatG,
                        bar: 'bg-amber-500',
                      },
                    ].map((m) => (
                      <div key={m.label} className="rounded-xl bg-surface-muted/60 p-2.5 sm:p-3">
                        <p className="text-[11px] text-ink-muted sm:text-xs">{m.label}</p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-ink sm:text-base">
                          {Math.round(m.val)}g
                          <span className="block text-[11px] font-normal text-ink-muted sm:inline sm:text-xs">
                            {' '}
                            / {m.target}g
                          </span>
                        </p>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-pill bg-surface-card">
                          <div
                            className={`h-full rounded-pill ${m.bar}`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.round((m.val / Math.max(1, m.target)) * 100),
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Micronutrient Highlights */}
                  <div className="grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs sm:grid-cols-4">
                    <div>
                      <span className="text-ink-muted">Fiber</span>
                      <p className="font-mono font-bold text-ink">
                        {totals.fiberG.toFixed(1)} / {profile.macroTargets.fiberG}g
                      </p>
                    </div>
                    <div>
                      <span className="text-ink-muted">Iron</span>
                      <p className="font-mono font-bold text-ink">{totals.ironMg.toFixed(1)} mg</p>
                    </div>
                    <div>
                      <span className="text-ink-muted">Calcium</span>
                      <p className="font-mono font-bold text-ink">{totals.calciumMg} mg</p>
                    </div>
                    <div>
                      <span className="text-ink-muted">Vitamin C</span>
                      <p className="font-mono font-bold text-ink">
                        {totals.vitaminCMg.toFixed(0)} mg
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <ProGate feature="full_macros_and_micronutrients" compact>
                  <div />
                </ProGate>
              )}
            </div>
          </div>
        </Card>

        {/* Water Tracker Card */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Hydration
              </span>
              <Droplets className="h-5 w-5 text-sky-500" />
            </div>
            <p className="mt-3 font-mono text-3xl font-extrabold text-ink">
              {(waterMl / 1000).toFixed(2)} L
            </p>
            <p className="text-xs text-ink-muted">
              Daily goal: {(profile.waterTargetMl / 1000).toFixed(1)} L
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-pill bg-surface-muted">
              <div
                className="h-full rounded-pill bg-sky-500 transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((waterMl / Math.max(1, profile.waterTargetMl)) * 100),
                  )}%`,
                }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            <Button variant="outline" size="sm" onClick={() => addWaterMl(selectedDate, -250)}>
              -250
            </Button>
            <Button variant="outline" size="sm" onClick={() => addWaterMl(selectedDate, 250)}>
              +250ml
            </Button>
            <Button size="sm" onClick={() => addWaterMl(selectedDate, 500)}>
              +500ml
            </Button>
          </div>
        </Card>
      </div>

      {/* Meal Slot Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {MEAL_SLOTS.map((slot) => {
          const items = dayEntries.filter((e) => e.slot === slot.id);
          const slotCalories = items.reduce((s, e) => s + e.calories, 0);

          return (
            <Card key={slot.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-ink">{slot.label}</h2>
                  <p className="font-mono text-xs text-ink-muted">{slotCalories} kcal logged</p>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (!showFullMacros) {
                        setProGateOpen(true);
                        return;
                      }
                      setQuickAddSlot(slot.id);
                    }}
                    title="Quick add calories (Pro)"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Quick
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAddModalSlot(slot.id);
                      setModalTab('search');
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Food
                  </Button>
                </div>
              </div>

              {items.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-border py-5 text-center text-xs text-ink-muted">
                  Nothing logged for {slot.label.toLowerCase()} yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-border">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">{item.foodName}</p>
                        <p className="text-xs text-ink-muted">
                          {item.servings} serving{item.servings !== 1 ? 's' : ''}
                          {showFullMacros &&
                            ` · P ${item.proteinG}g · C ${item.carbsG}g · F ${item.fatG}g`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-ink">
                          {item.calories} kcal
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFoodLog(item.id)}
                          aria-label={`Remove ${item.foodName}`}
                          className="rounded-lg p-1 text-ink-muted hover:bg-rose-500/10 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>

      {/* Add Food / Custom Food Modal */}
      <Modal
        open={Boolean(addModalSlot)}
        onClose={() => setAddModalSlot(null)}
        title={`Add to ${addModalSlot ?? ''}`}
        maxWidthClass="max-w-2xl"
      >
        <div className="mb-4 flex gap-2 border-b border-border pb-3">
          <button
            type="button"
            onClick={() => setModalTab('search')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
              modalTab === 'search'
                ? 'bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950'
                : 'bg-surface-muted text-ink-muted'
            }`}
          >
            Food Database ({allFoods.length})
          </button>
          <button
            type="button"
            onClick={() => {
              if (!showFullMacros) {
                setAddModalSlot(null);
                setProGateOpen(true);
                return;
              }
              setModalTab('custom');
            }}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
              modalTab === 'custom'
                ? 'bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950'
                : 'bg-surface-muted text-ink-muted'
            }`}
          >
            + Custom Food {!showFullMacros && '(Pro)'}
          </button>
        </div>

        {modalTab === 'search' ? (
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
              <Input
                placeholder="Search paneer, dosa, porridge, skyr, chicken..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {REGION_FILTERS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegionFilter(r.id)}
                  className={`rounded-pill px-3 py-1 text-xs font-semibold transition ${
                    regionFilter === r.id
                      ? 'bg-accent-500/20 text-accent-700 dark:text-accent-300'
                      : 'bg-surface-muted text-ink-muted hover:text-ink'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="max-h-[50dvh] divide-y divide-border overflow-y-auto rounded-xl border border-border sm:max-h-80">
              {filteredFoods.map((food) => {
                const servings = servingsMap[food.id] ?? 1;
                return (
                  <div
                    key={food.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-ink">{food.name}</p>
                        <Badge variant="outline" className="uppercase">
                          {food.region}
                        </Badge>
                      </div>
                      <p className="text-xs text-ink-muted">
                        {food.servingLabel} ·{' '}
                        <span className="font-mono font-semibold text-ink">
                          {Math.round(food.calories * servings)} kcal
                        </span>
                        {showFullMacros &&
                          ` · P ${Math.round(food.proteinG * servings)}g · C ${Math.round(
                            food.carbsG * servings,
                          )}g · F ${Math.round(food.fatG * servings)}g`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Servings for ${food.name}`}
                        value={servings}
                        onChange={(e) =>
                          setServingsMap((m) => ({
                            ...m,
                            [food.id]: Number(e.target.value),
                          }))
                        }
                        className="h-8 rounded-lg border border-border bg-surface-card px-2 text-xs text-ink"
                      >
                        {[0.5, 1, 1.5, 2, 2.5, 3].map((v) => (
                          <option key={v} value={v}>
                            {v}×
                          </option>
                        ))}
                      </select>
                      <Button size="sm" onClick={() => handleLogFood(food)}>
                        Add
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateCustomFood} className="space-y-3">
            <Input
              label="Food name"
              required
              placeholder="e.g. Homemade Protein Smoothie"
              value={cfName}
              onChange={(e) => setCfName(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Serving description"
                required
                value={cfServingLabel}
                onChange={(e) => setCfServingLabel(e.target.value)}
              />
              <NumberInput
                label="Serving grams"
                allowDecimal
                value={cfServingGrams}
                onValueChange={setCfServingGrams}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <NumberInput label="Calories" value={cfCalories} onValueChange={setCfCalories} />
              <NumberInput
                label="Protein (g)"
                allowDecimal
                value={cfProtein}
                onValueChange={setCfProtein}
              />
              <NumberInput
                label="Carbs (g)"
                allowDecimal
                value={cfCarbs}
                onValueChange={setCfCarbs}
              />
              <NumberInput label="Fat (g)" allowDecimal value={cfFat} onValueChange={setCfFat} />
              <NumberInput
                label="Fiber (g)"
                allowDecimal
                value={cfFiber}
                onValueChange={setCfFiber}
              />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit">Save & Log Food</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Quick Add Calories Modal */}
      <Modal
        open={Boolean(quickAddSlot)}
        onClose={() => setQuickAddSlot(null)}
        title={`Quick Add to ${quickAddSlot ?? ''}`}
      >
        <form onSubmit={handleQuickAdd} className="space-y-3">
          <Input
            label="Label"
            placeholder="e.g. Restaurant meal / snack"
            value={qaLabel}
            onChange={(e) => setQaLabel(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <NumberInput
              label="Calories"
              required
              value={qaCalories}
              onValueChange={setQaCalories}
            />
            <NumberInput
              label="Protein (g)"
              allowDecimal
              value={qaProtein}
              onValueChange={setQaProtein}
            />
            <NumberInput
              label="Carbs (g)"
              allowDecimal
              value={qaCarbs}
              onValueChange={setQaCarbs}
            />
            <NumberInput label="Fat (g)" allowDecimal value={qaFat} onValueChange={setQaFat} />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit">
              <Flame className="h-4 w-4" />
              Log Calories
            </Button>
          </div>
        </form>
      </Modal>
      {/* Pro Upgrade Modal for Diary History & Custom Foods */}
      <Modal
        open={proGateOpen}
        onClose={() => setProGateOpen(false)}
        title="Unlock Full Nutrition Tracking ($9.99/mo Pro)"
      >
        <ProGate feature="full_macros_and_micronutrients">
          <div />
        </ProGate>
      </Modal>
    </div>
  );
}
