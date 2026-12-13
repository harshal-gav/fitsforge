'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deleteUser } from 'firebase/auth';
import { AlertTriangle, Crown, Download, RefreshCw, Trash2, Upload } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { computeBmr, computeCalorieTarget, computeTdee } from '@/lib/calculators/bmr';
import { computeMacroTargets, computeWaterTargetMl } from '@/lib/calculators/macros';
import { kgToLb, lbToKg } from '@/lib/calculators/units';
import { exportBundleToJson, importBundleFromJson } from '@/lib/storage';
import { formatReadableDate, toDateKey } from '@/lib/utils/date';
import { clearClientSessionCookies } from '@/lib/utils/cookies';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/useToast';
import { useUnits } from '@/hooks/useUnits';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/components/layout/ThemeProvider';
import type { CuisinePreference, DietPreference, FitnessGoal } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { UnitToggle } from '@/components/ui/UnitToggle';
import { ManageSubscriptionButton } from '@/components/subscription/ManageSubscriptionButton';
import { ProGate } from '@/components/subscription/ProGate';
import { UpgradeButton } from '@/components/subscription/UpgradeButton';

export function SettingsView() {
  const router = useRouter();
  const { user, signOut, getIdToken } = useAuth();
  const { plan, status, renewsAt, cancelAtPeriodEnd, dodoCustomerId } = useSubscription();
  const [syncingBilling, setSyncingBilling] = useState(false);
  const { unitSystem, setUnitSystem } = useUnits();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const bundle = useAppStore((s) => s.bundle);
  const saveProfile = useAppStore((s) => s.saveProfile);
  const importBundle = useAppStore((s) => s.importBundle);
  const clearAllUserData = useAppStore((s) => s.clearAllUserData);

  const profile = bundle.profile;

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [goal, setGoal] = useState<FitnessGoal>(profile?.goal ?? 'build_muscle');
  const [dietPreference, setDietPreference] = useState<DietPreference>(
    profile?.dietPreference ?? 'omnivore',
  );
  const [cuisinePreference, setCuisinePreference] = useState<CuisinePreference>(
    profile?.cuisinePreference ?? 'mixed',
  );
  const [targetWeightInput, setTargetWeightInput] = useState<string>(() =>
    profile
      ? String(unitSystem === 'imperial' ? kgToLb(profile.targetWeightKg) : profile.targetWeightKg)
      : '75',
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [confirmClearModal, setConfirmClearModal] = useState(false);
  const [confirmDeleteModal, setConfirmDeleteModal] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  if (!user) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const rawTarget = Number(targetWeightInput);
      const targetWeightKg =
        unitSystem === 'imperial'
          ? lbToKg(rawTarget)
          : rawTarget || (profile?.targetWeightKg ?? 75);

      if (!profile) return;

      const bmr = computeBmr({
        weightKg: profile.weightKg,
        heightCm: profile.heightCm,
        age: profile.age,
        sex: profile.sex,
      });
      const tdee = computeTdee(bmr, profile.activityLevel);
      const dailyCalorieTarget = computeCalorieTarget(
        tdee,
        goal,
        profile.sex,
        profile.weightKg,
        targetWeightKg,
      );
      const macroTargets = computeMacroTargets({
        calorieTarget: dailyCalorieTarget,
        weightKg: profile.weightKg,
        goal,
        dietPreference,
      });
      const waterTargetMl = computeWaterTargetMl(profile.weightKg, profile.activityLevel);

      await saveProfile({
        ...profile,
        displayName: displayName.trim() || profile.displayName,
        goal,
        dietPreference,
        cuisinePreference,
        targetWeightKg,
        bmr,
        tdee,
        dailyCalorieTarget,
        macroTargets,
        waterTargetMl,
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: 'Profile updated',
        description: `Daily calorie target: ${dailyCalorieTarget} kcal`,
        variant: 'success',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleExportJson = () => {
    const json = exportBundleToJson(bundle);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitsforge-backup-${toDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Data exported as JSON', variant: 'success' });
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = importBundleFromJson(text, user.uid);
      await importBundle(restored);
      toast({ title: 'Data imported successfully', variant: 'success' });
    } catch {
      toast({
        title: 'Invalid backup file',
        description: `Ensure the file is a valid ${BRAND_CONFIG.name} JSON export.`,
        variant: 'error',
      });
    }
  };

  const handleClearData = async () => {
    await clearAllUserData();
    setConfirmClearModal(false);
    toast({ title: 'Account fitness data cleared', variant: 'info' });
    router.replace('/onboarding');
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      const lastSignInMs = user.metadata.lastSignInTime
        ? new Date(user.metadata.lastSignInTime).getTime()
        : 0;
      if (!lastSignInMs || Date.now() - lastSignInMs > 4.5 * 60 * 1000) {
        toast({
          title: 'Please sign in again first',
          description:
            'For security, Firebase requires a fresh login before permanently deleting your account.',
          variant: 'warning',
        });
        await signOut();
        router.replace('/login');
        return;
      }

      await clearAllUserData();
      await deleteUser(user);
      clearClientSessionCookies();
      toast({ title: 'Account deleted', variant: 'info' });
      router.replace('/');
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/requires-recent-login') {
        toast({
          title: 'Please sign in again first',
          description: 'For security, Firebase requires a fresh login before deleting an account.',
          variant: 'warning',
        });
        await signOut();
        router.replace('/login');
      } else {
        toast({ title: 'Could not delete account', variant: 'error' });
      }
    } finally {
      setDeletingAccount(false);
      setConfirmDeleteModal(false);
    }
  };

  const handleSyncBilling = async () => {
    setSyncingBilling(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: 'sync' }),
      });
      const data = (await res.json()) as { synced?: boolean; isPro?: boolean };
      toast({
        title: data.isPro ? 'Pro subscription synced' : 'Billing status checked',
        description: data.isPro
          ? 'Your Pro access is active.'
          : 'No active recurring Pro charge was found in Dodo Payments.',
        variant: data.isPro ? 'success' : 'info',
      });
    } catch {
      toast({ title: 'Unable to verify billing right now', variant: 'error' });
    } finally {
      setSyncingBilling(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Settings</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage your profile, regional units, appearance, subscription, and personal data backup.
        </p>
      </div>

      {/* Subscription Card */}
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-ink">Subscription & Billing</h2>
              <Badge variant={plan === 'pro' ? 'pro' : 'default'}>
                {plan === 'pro' ? (
                  <>
                    <Crown className="h-3 w-3" />
                    Pro
                  </>
                ) : (
                  'Free'
                )}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Status:{' '}
              <span className="font-semibold capitalize text-ink">
                {cancelAtPeriodEnd || status === 'cancelled'
                  ? 'Cancelled (Active Until Period End)'
                  : status}
              </span>
              {renewsAt &&
                ` · ${cancelAtPeriodEnd || status === 'cancelled' ? 'Access ends' : 'Renews'} ${formatReadableDate(renewsAt)}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(plan === 'pro' || dodoCustomerId) && (
              <ManageSubscriptionButton returnPath="/settings" />
            )}
            {plan === 'pro' && !cancelAtPeriodEnd && status !== 'cancelled' && (
              <Link
                href="/refund-policy"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-surface-card px-4 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
              >
                Cancel subscription
              </Link>
            )}
            {plan === 'free' && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  loading={syncingBilling}
                  onClick={handleSyncBilling}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync Payment
                </Button>
                <UpgradeButton size="md" />
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Preferences Card */}
      <Card>
        <h2 className="text-base font-bold text-ink">Display &amp; Regional Units</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3.5">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Appearance</p>
              <p className="text-xs text-ink-muted">Light or dark theme</p>
            </div>
            <div className="inline-flex rounded-xl border border-border bg-surface-muted p-0.5 text-xs font-semibold">
              {(['light', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTheme(mode)}
                  className={`rounded-lg px-3 py-1 capitalize transition ${
                    theme === mode
                      ? 'bg-surface-card text-ink shadow-soft'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {plan === 'pro' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">Units</p>
                <p className="text-xs text-ink-muted">Switch kg/cm and lb/ft everywhere</p>
              </div>
              <UnitToggle value={unitSystem} onChange={setUnitSystem} />
            </div>
          )}
        </div>
      </Card>

      {/* Profile Settings (DB-saved: Pro only) */}
      {plan === 'pro' ? (
        profile ? (
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-ink">Fitness Profile &amp; Targets</h2>
              <Link href="/onboarding">
                <Button variant="ghost" size="sm">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Re-run full onboarding
                </Button>
              </Link>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Display name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                <Input
                  label={`Goal weight (${unitSystem === 'imperial' ? 'lb' : 'kg'})`}
                  type="number"
                  step="0.5"
                  value={targetWeightInput}
                  onChange={(e) => setTargetWeightInput(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Select
                  label="Goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as FitnessGoal)}
                >
                  <option value="build_muscle">Build Muscle</option>
                  <option value="lose_weight">Lose Weight</option>
                  <option value="maintain">Maintain</option>
                  <option value="general_fitness">General Fitness</option>
                </Select>

                <Select
                  label="Diet preference"
                  value={dietPreference}
                  onChange={(e) => setDietPreference(e.target.value as DietPreference)}
                >
                  <option value="omnivore">Omnivore</option>
                  <option value="eggetarian">Eggetarian</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="pescatarian">Pescatarian</option>
                  <option value="halal">Halal</option>
                  <option value="keto">Keto</option>
                </Select>

                <Select
                  label="Cuisine focus"
                  value={cuisinePreference}
                  onChange={(e) => setCuisinePreference(e.target.value as CuisinePreference)}
                >
                  <option value="mixed">Global Mix</option>
                  <option value="indian">Indian</option>
                  <option value="european">European</option>
                  <option value="western">US &amp; UK</option>
                </Select>
              </div>

              <div className="flex justify-end">
                <Button type="submit" loading={savingProfile}>
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-ink">Fitness Profile &amp; Targets</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Complete onboarding once to configure your personalized calorie and training
                  targets.
                </p>
              </div>
              <Link href="/onboarding">
                <Button size="sm">Complete Onboarding</Button>
              </Link>
            </div>
          </Card>
        )
      ) : (
        <ProGate feature="cloud_backup">
          <div />
        </ProGate>
      )}

      {/* Data Portability & Danger Zone */}
      <Card>
        <h2 className="text-base font-bold text-ink">Data Export, Import &amp; Account</h2>
        <p className="mt-1 text-sm text-ink-muted">
          {plan === 'pro'
            ? 'Export a full portable JSON backup of your training logs, nutrition history, meal plans, and body progress anytime, or restore from an exported file.'
            : 'Upgrade to Pro ($9.99 USD/month) to unlock personalized workouts, meal plans, nutrition tracking, and portable JSON backups.'}
        </p>

        {plan === 'pro' && (
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="outline" onClick={handleExportJson}>
              <Download className="h-4 w-4" />
              Export Data (JSON)
            </Button>

            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-card px-4 text-sm font-semibold text-ink transition hover:bg-surface-muted">
              <Upload className="h-4 w-4" />
              Import Backup (JSON)
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
            </label>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <div>
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">Danger Zone</p>
            <p className="text-xs text-ink-muted">
              Permanently reset your stored fitness logs or delete your Firebase account.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {plan === 'pro' && (
              <Button variant="outline" size="sm" onClick={() => setConfirmClearModal(true)}>
                <Trash2 className="h-4 w-4" />
                Clear Fitness Data
              </Button>
            )}
            <Button variant="danger" size="sm" onClick={() => setConfirmDeleteModal(true)}>
              Delete Account
            </Button>
          </div>
        </div>
      </Card>

      {/* Confirm Clear Data Modal */}
      <Modal
        open={confirmClearModal}
        onClose={() => setConfirmClearModal(false)}
        title="Clear all saved fitness data?"
        description="This permanently removes your workouts, food logs, meal plans, and measurements from your account across all devices. Export a JSON backup first if needed."
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmClearModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleClearData}>
            Yes, Clear Fitness Data
          </Button>
        </div>
      </Modal>

      {/* Confirm Delete Account Modal */}
      <Modal
        open={confirmDeleteModal}
        onClose={() => setConfirmDeleteModal(false)}
        title={`Delete your ${BRAND_CONFIG.name} account?`}
        description="This deletes your login and wipes all stored fitness history on your account. Any active Pro subscription should be cancelled from the refund policy page first."
      >
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>This action cannot be undone.</span>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deletingAccount} onClick={handleDeleteAccount}>
            Delete Forever
          </Button>
        </div>
      </Modal>
    </div>
  );
}
