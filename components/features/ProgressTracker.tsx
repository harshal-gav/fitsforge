'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Camera, Plus, Scale, ShieldCheck, Trash2 } from 'lucide-react';
import { formatMeasurement, inToCm, kgToLb, lbToKg } from '@/lib/calculators/units';
import { projectGoalWeight } from '@/lib/calculators/projection';
import { canUse } from '@/lib/config/features';
import { progressEntryInputSchema } from '@/lib/validation/schemas';
import { formatReadableDate, toDateKey } from '@/lib/utils/date';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/useToast';
import { useUnits } from '@/hooks/useUnits';
import { useAppStore } from '@/store/useAppStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProGate } from '@/components/subscription/ProGate';
import { ProFeaturePreview } from '@/components/subscription/ProFeaturePreview';
import { SectionTabs } from '@/components/layout/SectionTabs';

const PROGRESS_TABS = [
  { href: '/progress', label: 'Weight & Measurements', exact: true },
  { href: '/reports', label: 'Weekly Reports' },
];

const DynamicWeightTrendChart = dynamic(
  () => import('./charts/WeightTrendChart').then((m) => m.WeightTrendChart),
  { ssr: false, loading: () => <Skeleton className="h-[260px] w-full" /> },
);

async function compressProgressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unsupported'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let compressed = canvas.toDataURL('image/jpeg', 0.72);
        if (compressed.length > 850_000) {
          compressed = canvas.toDataURL('image/jpeg', 0.55);
        }
        resolve(compressed);
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function ProgressTracker() {
  const profile = useAppStore((s) => s.bundle.profile);
  const progressEntries = useAppStore((s) => s.bundle.progressEntries);
  const addProgressEntry = useAppStore((s) => s.addProgressEntry);
  const removeProgressEntry = useAppStore((s) => s.removeProgressEntry);
  const { plan, loading: subLoading } = useSubscription();
  const { unitSystem, formatWeight } = useUnits();
  const showAdvancedProgress = canUse(plan, 'advanced_body_progress');
  const { toast } = useToast();

  const [date, setDate] = useState(toDateKey());
  const [weightInput, setWeightInput] = useState<string>(() =>
    profile
      ? String(unitSystem === 'imperial' ? kgToLb(profile.weightKg) : profile.weightKg)
      : '75',
  );
  const [bodyFatInput, setBodyFatInput] = useState('');
  const [waistInput, setWaistInput] = useState('');
  const [chestInput, setChestInput] = useState('');
  const [armsInput, setArmsInput] = useState('');
  const [thighsInput, setThighsInput] = useState('');
  const [notes, setNotes] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const projection = useMemo(() => {
    if (!profile) return null;
    const dailyDelta = profile.dailyCalorieTarget - profile.tdee;
    return projectGoalWeight(progressEntries, profile.weightKg, profile.targetWeightKg, dailyDelta);
  }, [profile, progressEntries]);

  if (subLoading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (plan !== 'pro') {
    return (
      <div className="space-y-5">
        <SectionTabs items={PROGRESS_TABS} />
        <ProFeaturePreview
          section="progress"
          footerLinks={
            <p className="text-xs text-ink-muted">
              Need quick calorie math for free?{' '}
              <Link href="/calculators/tdee" className="font-semibold text-accent-600 underline">
                Try the Free Calorie Calculator →
              </Link>
            </p>
          }
        />
      </div>
    );
  }

  if (!profile) return null;

  const weightUnit = unitSystem === 'imperial' ? 'lb' : 'kg';
  const lengthUnit = unitSystem === 'imperial' ? 'in' : 'cm';

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressProgressPhoto(file);
      if (compressed.length > 900_000) {
        toast({
          title: 'Photo file too large',
          description: 'Please pick a smaller image so it fits cleanly in your cloud backup.',
          variant: 'warning',
        });
        return;
      }
      setPhotoDataUrl(compressed);
      toast({
        title: 'Photo attached',
        description: 'Ready to sync privately to your FitsForge account.',
        variant: 'info',
      });
    } catch {
      toast({ title: 'Could not read image file', variant: 'error' });
    }
  };

  const toCm = (raw: string): number | undefined => {
    const n = Number(raw);
    if (!raw || Number.isNaN(n) || n <= 0) return undefined;
    return unitSystem === 'imperial' ? inToCm(n) : n;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawWeight = Number(weightInput);
    const weightKg = unitSystem === 'imperial' ? lbToKg(rawWeight) : rawWeight;

    const measurements = {
      waistCm: toCm(waistInput),
      chestCm: toCm(chestInput),
      armsCm: toCm(armsInput),
      thighsCm: toCm(thighsInput),
    };
    const hasMeasurements = Object.values(measurements).some((v) => v !== undefined);

    const parsed = progressEntryInputSchema.safeParse({
      date,
      weightKg,
      bodyFatPct: bodyFatInput ? Number(bodyFatInput) : undefined,
      measurements: hasMeasurements ? measurements : undefined,
      photoDataUrl,
      notes: notes.trim() || undefined,
    });

    if (!parsed.success) {
      toast({
        title: 'Check progress inputs',
        description: Object.values(parsed.error.flatten().fieldErrors).flat()[0],
        variant: 'error',
      });
      return;
    }

    setSaving(true);
    try {
      await addProgressEntry({
        id: `prog-${date}-${Date.now()}`,
        ...parsed.data,
        createdAt: new Date().toISOString(),
      });
      toast({ title: 'Progress check-in logged', variant: 'success' });
      setBodyFatInput('');
      setWaistInput('');
      setChestInput('');
      setArmsInput('');
      setThighsInput('');
      setNotes('');
      setPhotoDataUrl(undefined);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionTabs items={PROGRESS_TABS} />

      <div>
        <h1 className="text-2xl font-extrabold text-ink">Weight & Body Progress</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Track weight moving averages, goal-weight projections, measurements, and private check-in
          photos seamlessly across devices.
        </p>
      </div>

      {/* Chart + Projection Stats */}
      <ProGate feature="advanced_body_progress" blurPreview>
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-ink">Trend & Goal Projection</h2>
                <p className="text-xs text-ink-muted">
                  Solid line = 7-day moving average · Dashed amber = projected path
                </p>
              </div>
              <Badge variant="accent">Goal {formatWeight(profile.targetWeightKg)}</Badge>
            </div>
            {projection && projection.points.length > 0 ? (
              <DynamicWeightTrendChart
                points={projection.points}
                targetWeightKg={profile.targetWeightKg}
                unitSystem={unitSystem}
                height={260}
              />
            ) : (
              <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-border text-sm text-ink-muted">
                Add your first check-in to generate your trend line.
              </div>
            )}
          </Card>

          <Card className="flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Projection Snapshot
              </span>
              <p className="mt-2 font-mono text-2xl font-extrabold text-ink">
                {projection?.projectedGoalDate
                  ? formatReadableDate(projection.projectedGoalDate)
                  : 'At goal'}
              </p>
              <p className="text-xs text-ink-muted">Estimated date to reach target weight</p>
            </div>

            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Current weight</span>
                <span className="font-mono font-bold text-ink">
                  {formatWeight(profile.weightKg)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Weekly trend rate</span>
                <span className="font-mono font-bold text-ink">
                  {projection
                    ? `${projection.weeklyRateKg > 0 ? '+' : ''}${
                        unitSystem === 'imperial'
                          ? kgToLb(projection.weeklyRateKg)
                          : projection.weeklyRateKg
                      } ${weightUnit}/wk`
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Check-ins logged</span>
                <span className="font-mono font-bold text-ink">{progressEntries.length}</span>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-surface-muted/70 p-3 text-xs text-ink-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
              <span>
                Progress photos and measurements sync privately to your FitsForge account.
              </span>
            </div>
          </Card>
        </div>
      </ProGate>

      {/* Log Check-in Form */}
      <Card>
        <h2 className="text-base font-bold text-ink">Log Check-In</h2>
        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              label={`Weight (${weightUnit})`}
              type="number"
              step="0.1"
              required
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
            />
            <Input
              label="Body fat % (optional)"
              type="number"
              step="0.1"
              placeholder="e.g. 16.5"
              value={bodyFatInput}
              onChange={(e) => setBodyFatInput(e.target.value)}
            />
          </div>

          {showAdvancedProgress ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Input
                  label={`Waist (${lengthUnit})`}
                  type="number"
                  step="0.1"
                  placeholder={unitSystem === 'imperial' ? '32' : '81'}
                  value={waistInput}
                  onChange={(e) => setWaistInput(e.target.value)}
                />
                <Input
                  label={`Chest (${lengthUnit})`}
                  type="number"
                  step="0.1"
                  value={chestInput}
                  onChange={(e) => setChestInput(e.target.value)}
                />
                <Input
                  label={`Arms (${lengthUnit})`}
                  type="number"
                  step="0.1"
                  value={armsInput}
                  onChange={(e) => setArmsInput(e.target.value)}
                />
                <Input
                  label={`Thighs (${lengthUnit})`}
                  type="number"
                  step="0.1"
                  value={thighsInput}
                  onChange={(e) => setThighsInput(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Notes (optional)"
                  placeholder="Morning fasted weigh-in, sleep, hydration..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <div>
                  <label className="block text-sm font-medium text-ink">
                    Progress Photo (optional, private to your account)
                  </label>
                  <label className="mt-1.5 flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-surface-muted/40 px-3 text-xs font-medium text-ink-muted hover:border-accent-500">
                    <Camera className="h-4 w-4 text-accent-500" />
                    <span>
                      {photoDataUrl ? 'Photo ready (click to replace)' : 'Attach progress photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </>
          ) : (
            <ProGate feature="advanced_body_progress" compact>
              <div />
            </ProGate>
          )}

          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              <Plus className="h-4 w-4" />
              Save Check-In
            </Button>
          </div>
        </form>
      </Card>

      {/* Check-in History */}
      <Card>
        <h2 className="text-base font-bold text-ink">Check-In History</h2>
        {progressEntries.length === 0 ? (
          <div className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
            <Scale className="h-4 w-4" />
            <span>No progress entries logged yet.</span>
          </div>
        ) : (
          <div className="mt-3 divide-y divide-border">
            {progressEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3"
              >
                <div className="flex items-center gap-3">
                  {entry.photoDataUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.photoDataUrl}
                      alt={`Check-in ${entry.date}`}
                      className="h-12 w-12 rounded-xl border border-border object-cover"
                    />
                  )}
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {formatWeight(entry.weightKg)}
                      {entry.bodyFatPct !== undefined && (
                        <span className="ml-2 text-xs font-normal text-ink-muted">
                          {entry.bodyFatPct}% body fat
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {formatReadableDate(entry.date)}
                      {entry.measurements?.waistCm !== undefined &&
                        ` · Waist ${formatMeasurement(entry.measurements.waistCm, unitSystem)}`}
                      {entry.measurements?.chestCm !== undefined &&
                        ` · Chest ${formatMeasurement(entry.measurements.chestCm, unitSystem)}`}
                      {entry.notes ? ` · ${entry.notes}` : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeProgressEntry(entry.id)}
                  aria-label={`Delete check-in ${entry.date}`}
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-500/10 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
