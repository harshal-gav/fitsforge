'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useAppStore } from '@/store/useAppStore';
import { clearClientSessionCookies } from '@/lib/utils/cookies';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export interface AuthGuardProps {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}

export function AuthGuard({ children, requireOnboarding = true }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, configured, signOut } = useAuth();
  const { plan, loading: subLoading } = useSubscription();
  const hydrated = useAppStore((s) => s.hydrated);
  const hydrating = useAppStore((s) => s.hydrating);
  const syncError = useAppStore((s) => s.syncError);
  const hydrateForUser = useAppStore((s) => s.hydrateForUser);
  const profile = useAppStore((s) => s.bundle.profile);

  useEffect(() => {
    if (authLoading || subLoading || hydrating || syncError) return;

    if (!user) {
      clearClientSessionCookies();
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${next}`);
      return;
    }

    // Only Pro subscribers persist personalized onboarding & training data in Firestore
    if (
      plan === 'pro' &&
      hydrated &&
      requireOnboarding &&
      !profile?.onboarded &&
      pathname !== '/onboarding'
    ) {
      router.replace('/onboarding');
    }
  }, [
    authLoading,
    subLoading,
    hydrating,
    hydrated,
    syncError,
    user,
    plan,
    profile,
    requireOnboarding,
    pathname,
    router,
  ]);

  if (!configured && !authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-border bg-surface-card p-6 text-center shadow-card">
          <h1 className="text-lg font-bold text-ink">Firebase Auth Not Configured</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Add your Firebase Web App environment variables to{' '}
            <code className="font-mono">.env.local</code> to enable sign-in and account routes.
          </p>
        </div>
      </div>
    );
  }

  if (user && syncError && !hydrating) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-border bg-surface-card p-6 text-center shadow-card">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h1 className="text-lg font-bold text-ink">Could Not Sync Your Cloud Data</h1>
          <p className="mt-2 text-sm text-ink-muted">{syncError}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={() => void hydrateForUser(user.uid, true)}>
              <RefreshCw className="h-4 w-4" />
              Retry Sync
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                await signOut();
                router.replace('/login');
              }}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const awaitingProOnboardingRedirect =
    plan === 'pro' && requireOnboarding && !profile?.onboarded && pathname !== '/onboarding';

  if (authLoading || subLoading || !user || !hydrated || awaitingProOnboardingRedirect) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-6">
        <Skeleton className="h-10 w-56" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return <>{children}</>;
}
