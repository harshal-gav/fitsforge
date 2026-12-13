'use client';

import React from 'react';
import type { UnitSystem } from '@/types';

export interface UnitToggleProps {
  value: UnitSystem;
  onChange: (next: UnitSystem) => void;
}

export function UnitToggle({ value, onChange }: UnitToggleProps) {
  return (
    <div
      role="group"
      aria-label="Measurement units"
      className="inline-flex rounded-xl border border-border bg-surface-muted p-0.5 text-xs font-semibold"
    >
      <button
        type="button"
        onClick={() => onChange('metric')}
        className={`rounded-lg px-2.5 py-1 transition ${
          value === 'metric'
            ? 'bg-surface-card text-ink shadow-soft'
            : 'text-ink-muted hover:text-ink'
        }`}
      >
        kg / cm
      </button>
      <button
        type="button"
        onClick={() => onChange('imperial')}
        className={`rounded-lg px-2.5 py-1 transition ${
          value === 'imperial'
            ? 'bg-surface-card text-ink shadow-soft'
            : 'text-ink-muted hover:text-ink'
        }`}
      >
        lb / ft
      </button>
    </div>
  );
}
