'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useAppStore } from '@/store/useAppStore';
import { Skeleton } from '@/components/ui/Skeleton';

export interface AuthGuardProps {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}

export function AuthGuard({ children, requireOnboarding = true }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, configured } = useAuth();
  const hydrated = useAppStore((s) => s.hydrated);
  const hydrating = useAppStore((s) => s.hydrating);
  const profile = useAppStore((s) => s.bundle.profile);

  useEffect(() => {
    if (authLoading || hydrating) return;

    if (!user) {
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${next}`);
      return;
    }

    if (hydrated && requireOnboarding && !profile?.onboarded && pathname !== '/onboarding') {
      router.replace('/onboarding');
    }
  }, [authLoading, hydrating, hydrated, user, profile, requireOnboarding, pathname, router]);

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

  if (authLoading || !user || !hydrated || (requireOnboarding && !profile?.onboarded)) {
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
