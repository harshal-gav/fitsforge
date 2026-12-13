'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, X } from 'lucide-react';
import {
  applyAnalyticsConsent,
  CONSENT_CHANGE_EVENT,
  OPEN_CONSENT_EVENT,
  readConsentChoice,
} from '@/lib/analytics/ga';

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const current = readConsentChoice();
    if (current === null) {
      setVisible(true);
    }

    const handleOpen = () => setVisible(true);
    const handleChange = () => {
      if (readConsentChoice() !== null) {
        setVisible(false);
      }
    };

    window.addEventListener(OPEN_CONSENT_EVENT, handleOpen);
    window.addEventListener(CONSENT_CHANGE_EVENT, handleChange);
    return () => {
      window.removeEventListener(OPEN_CONSENT_EVENT, handleOpen);
      window.removeEventListener(CONSENT_CHANGE_EVENT, handleChange);
    };
  }, []);

  if (!visible) return null;

  const choose = (choice: 'granted' | 'denied') => {
    setVisible(false);
    void applyAnalyticsConsent(choice);
  };

  return (
    <aside
      role="dialog"
      aria-label="Analytics consent preferences"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-sm rounded-2xl border border-border bg-surface-card p-4 shadow-elevated sm:left-auto sm:right-4 lg:bottom-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-ink">
          <ShieldCheck className="h-4 w-4 text-accent-500" />
          Privacy &amp; Analytics
        </div>
        <button
          type="button"
          onClick={() => choose('denied')}
          aria-label="Dismiss and use essential storage only"
          className="rounded-lg p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-ink-muted">
        Your fitness logs stay private under your account (never sold to ad networks). Allow
        optional privacy-first analytics (no ads) to help us improve calculators and food accuracy?{' '}
        <Link href="/privacy" className="font-semibold text-accent-600 underline">
          Privacy Policy
        </Link>
      </p>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => choose('granted')}
          className="inline-flex h-8 flex-1 items-center justify-center rounded-xl bg-accent-600 px-3 text-xs font-semibold text-white transition hover:bg-accent-700 dark:bg-accent-500 dark:text-slate-950"
        >
          Allow Analytics
        </button>
        <button
          type="button"
          onClick={() => choose('denied')}
          className="inline-flex h-8 flex-1 items-center justify-center rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-ink transition hover:bg-surface-muted"
        >
          Essential Only
        </button>
      </div>
    </aside>
  );
}
