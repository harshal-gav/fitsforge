import React from 'react';
import Link from 'next/link';
import { Dumbbell } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-600 text-white dark:bg-accent-500 dark:text-slate-950">
        <Dumbbell className="h-6 w-6" />
      </div>
      <h1 className="text-3xl font-extrabold text-ink">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-ink-muted">
        The page you&apos;re looking for doesn&apos;t exist in {BRAND_CONFIG.name}.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-accent-600 px-5 text-sm font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
        >
          Back Home
        </Link>
        <Link
          href="/calculators"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-surface-card px-5 text-sm font-semibold text-ink transition hover:bg-surface-muted"
        >
          Free Calculators
        </Link>
      </div>
    </div>
  );
}
