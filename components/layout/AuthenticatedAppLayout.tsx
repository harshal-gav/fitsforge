'use client';

import React from 'react';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { AppShell } from '@/components/layout/AppShell';

export function AuthenticatedAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard requireOnboarding>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
