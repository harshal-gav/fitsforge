'use client';

import React from 'react';
import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { UpgradeButton } from '@/components/subscription/UpgradeButton';

export default function CheckoutCancelPage() {
  return (
    <AuthGuard requireOnboarding={false}>
      <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
        <Card className="w-full max-w-md text-center" padding="lg">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-ink-muted">
            <XCircle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-ink">Checkout cancelled</h1>
          <p className="mt-2 text-sm text-ink-muted">
            No charge was made. Your Free account and all saved fitness data remain untouched.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <UpgradeButton size="md" label="Try checkout again" />
            <Link href="/dashboard">
              <Button variant="outline" className="w-full sm:w-auto">
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </AuthGuard>
  );
}
