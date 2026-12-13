'use client';

import React, { useEffect, useState } from 'react';
import { Input, type InputProps } from './Input';

/**
 * Normalizes a numeric text draft:
 * - Preserves `""` so clearing an input keeps it empty (never snapping to `"0"`).
 * - Strips leading zeros before another digit (`"05"` -> `"5"`, `"00"` -> `"0"`) while keeping `"0."` intact.
 * - Rejects non-numeric characters cleanly.
 */
export function sanitizeNumericDraft(raw: string, allowDecimal: boolean): string | null {
  if (raw === '') return '';
  const pattern = allowDecimal ? /^\d*\.?\d*$/ : /^\d*$/;
  if (!pattern.test(raw)) return null;

  let normalized = raw;
  if (allowDecimal && normalized.startsWith('.')) {
    normalized = `0${normalized}`;
  }
  normalized = normalized.replace(/^0+(?=\d)/, '');
  return normalized;
}

export interface NumberInputProps extends Omit<
  InputProps,
  'type' | 'value' | 'onChange' | 'inputMode'
> {
  value: number | '';
  onValueChange: (value: number | '') => void;
  allowDecimal?: boolean;
}

export function NumberInput({
  value,
  onValueChange,
  allowDecimal = false,
  ...rest
}: NumberInputProps) {
  const [draft, setDraft] = useState<string>(value === '' ? '' : String(value));

  useEffect(() => {
    if (value === '') {
      setDraft('');
      return;
    }
    setDraft((prev) => {
      if (prev !== '' && Number(prev) === value) {
        return prev;
      }
      return String(value);
    });
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = sanitizeNumericDraft(e.target.value, allowDecimal);
    if (next === null) return;
    setDraft(next);

    if (next === '') {
      onValueChange('');
      return;
    }

    const parsed = Number(next);
    if (Number.isFinite(parsed)) {
      onValueChange(parsed);
    }
  };

  return (
    <Input
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      value={draft}
      onChange={handleChange}
      {...rest}
    />
  );
}
