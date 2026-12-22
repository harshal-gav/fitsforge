'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Award, CheckCircle2, Download, Lightbulb, Printer } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { generateWeeklyReport } from '@/lib/generators/weeklyReport';
import { addDays, formatReadableDate, formatShortDay, getStartOfWeekKey } from '@/lib/utils/date';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/useToast';
import { useUnits } from '@/hooks/useUnits';
import { useAppStore } from '@/store/useAppStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProGate } from '@/components/subscription/ProGate';
import { ProFeaturePreview } from '@/components/subscription/ProFeaturePreview';
import { SectionTabs } from '@/components/layout/SectionTabs';

const PROGRESS_TABS = [
  { href: '/progress', label: 'Weight & Measurements', exact: true },
  { href: '/reports', label: 'Weekly Reports' },
];

const DynamicWeeklyCalorieBarChart = dynamic(
  () => import('./charts/WeeklyCalorieBarChart').then((m) => m.WeeklyCalorieBarChart),
  { ssr: false, loading: () => <Skeleton className="h-[220px] w-full" /> },
);

export function WeeklyReportsView() {
  const profile = useAppStore((s) => s.bundle.profile);
  const workoutPlan = useAppStore((s) => s.bundle.workoutPlan);
  const workoutLogs = useAppStore((s) => s.bundle.workoutLogs);
  const foodLogs = useAppStore((s) => s.bundle.foodLogs);
  const progressEntries = useAppStore((s) => s.bundle.progressEntries);
  const { plan, loading: subLoading } = useSubscription();
  const { formatVolume, formatWeight } = useUnits();
  const { toast } = useToast();

  const [weeksBack, setWeeksBack] = useState(0);

  const weekStart = useMemo(() => addDays(getStartOfWeekKey(), -7 * weeksBack), [weeksBack]);

  const report = useMemo(() => {
    if (!profile) return null;
    return generateWeeklyReport({
      profile,
      workoutPlan,
      workoutLogs,
      foodLogs,
      progressEntries,
      weekStart,
    });
  }, [profile, workoutPlan, workoutLogs, foodLogs, progressEntries, weekStart]);

  const dailyBars = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const key = addDays(weekStart, i);
      const dayItems = foodLogs.filter((f) => f.date === key);
      return {
        day: formatShortDay(key),
        calories: dayItems.reduce((s, f) => s + f.calories, 0),
        proteinG: Math.round(dayItems.reduce((s, f) => s + f.proteinG, 0)),
      };
    });
  }, [foodLogs, weekStart]);

  if (subLoading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (plan !== 'pro') {
    return (
      <div className="space-y-5">
        <SectionTabs items={PROGRESS_TABS} />
        <ProFeaturePreview
          section="reports"
          footerLinks={
            <Link
              href="/dashboard"
              className="inline-block text-xs font-semibold text-accent-600 underline"
            >
              ← Back to Dashboard
            </Link>
          }
        />
      </div>
    );
  }

  if (!profile || !report) return null;

  const handleDownloadImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(`${BRAND_CONFIG.name} · Weekly Report`, 64, 84);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(
      `${formatReadableDate(report.weekStart)} – ${formatReadableDate(report.weekEnd)} · ${profile.displayName}`,
      64,
      126,
    );

    const metrics = [
      ['Workouts', `${report.workoutsCompleted}/${report.workoutsPlanned}`],
      ['Volume Lifted', formatVolume(report.totalVolumeKg)],
      ['Avg Calories', `${report.avgCalories} / ${report.targetCalories} kcal`],
      ['Adherence Score', `${report.adherenceScore}%`],
    ];

    metrics.forEach(([label, value], idx) => {
      const x = 64 + (idx % 2) * 480;
      const y = 190 + Math.floor(idx / 2) * 145;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, y, 440, 118);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(label ?? '', x + 24, y + 42);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.fillText(value ?? '', x + 24, y + 88);
    });

    ctx.fillStyle = '#64748b';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(BRAND_CONFIG.disclaimer, 64, 585);

    const link = document.createElement('a');
    link.download = `fitsforge-report-${report.weekStart}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast({ title: 'Report card downloaded', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <SectionTabs items={PROGRESS_TABS} />

      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Weekly Progress Reports</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {formatReadableDate(report.weekStart)} – {formatReadableDate(report.weekEnd)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { offset: 0, label: 'This Week' },
            { offset: 1, label: 'Last Week' },
            { offset: 2, label: '2 Weeks Ago' },
          ].map((opt) => (
            <button
              key={opt.offset}
              type="button"
              onClick={() => setWeeksBack(opt.offset)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                weeksBack === opt.offset
                  ? 'border-accent-500 bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950'
                  : 'border-border bg-surface-card text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <ProGate feature="weekly_reports" blurPreview>
        <div className="space-y-6">
          {/* Action bar */}
          <div className="no-print flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="sm" onClick={handleDownloadImage}>
              <Download className="h-4 w-4" />
              Save Share Image
            </Button>
            <Button size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </Button>
          </div>

          {/* KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card padding="sm">
              <p className="text-xs font-semibold text-ink-muted">Workouts Completed</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-ink">
                {report.workoutsCompleted} / {report.workoutsPlanned}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Volume: {formatVolume(report.totalVolumeKg)}
              </p>
            </Card>

            <Card padding="sm">
              <p className="text-xs font-semibold text-ink-muted">Avg Daily Calories</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-ink">
                {report.avgCalories} kcal
              </p>
              <p className="mt-1 text-xs text-ink-muted">Target: {report.targetCalories} kcal</p>
            </Card>

            <Card padding="sm">
              <p className="text-xs font-semibold text-ink-muted">Avg Daily Protein</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-ink">
                {report.avgProteinG}g
              </p>
              <p className="mt-1 text-xs text-ink-muted">Target: {report.targetProteinG}g</p>
            </Card>

            <Card padding="sm">
              <p className="text-xs font-semibold text-ink-muted">Adherence & Streak</p>
              <div className="mt-2 flex items-center gap-2">
                <p className="font-mono text-2xl font-extrabold text-accent-600 dark:text-accent-400">
                  {report.adherenceScore}%
                </p>
                <Badge variant="accent">
                  <Award className="h-3 w-3" />
                  {report.streakDays}d streak
                </Badge>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                {report.weightDeltaKg !== null
                  ? `Weight Δ: ${report.weightDeltaKg > 0 ? '+' : ''}${formatWeight(
                      report.weightDeltaKg,
                    )}`
                  : 'Log 2+ weigh-ins for weekly Δ'}
              </p>
            </Card>
          </div>

          {/* Calorie Bar Chart */}
          <Card>
            <h2 className="mb-3 text-base font-bold text-ink">
              Daily Calories vs Target ({report.targetCalories} kcal)
            </h2>
            <DynamicWeeklyCalorieBarChart data={dailyBars} targetCalories={report.targetCalories} />
          </Card>

          {/* Highlights & Suggestions */}
          <div className="grid gap-5 md:grid-cols-2">
            <Card>
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <CheckCircle2 className="h-5 w-5 text-accent-500" />
                Weekly Highlights
              </h2>
              {report.highlights.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">
                  Log workouts, meals, and weigh-ins during this week to populate highlights.
                </p>
              ) : (
                <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                  {report.highlights.map((h, i) => (
                    <li key={i} className="rounded-xl bg-surface-muted/60 px-3.5 py-2.5">
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                Next-Week Suggestions
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                {report.suggestions.map((s, i) => (
                  <li key={i} className="rounded-xl bg-surface-muted/60 px-3.5 py-2.5">
                    {s}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </ProGate>
    </div>
  );
}
