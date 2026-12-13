import { describe, expect, it } from 'vitest';
import { sanitizeNumericDraft } from '@/components/ui/NumberInput';

describe('sanitizeNumericDraft', () => {
  it('keeps cleared inputs completely empty instead of snapping to 0', () => {
    expect(sanitizeNumericDraft('', false)).toBe('');
    expect(sanitizeNumericDraft('', true)).toBe('');
  });

  it('strips leading zeros when digits follow so new digits never append onto 0', () => {
    expect(sanitizeNumericDraft('05', false)).toBe('5');
    expect(sanitizeNumericDraft('007', false)).toBe('7');
    expect(sanitizeNumericDraft('00', false)).toBe('0');
    expect(sanitizeNumericDraft('0', false)).toBe('0');
  });

  it('supports clean decimal typing and leading dot expansion', () => {
    expect(sanitizeNumericDraft('72.5', true)).toBe('72.5');
    expect(sanitizeNumericDraft('72.', true)).toBe('72.');
    expect(sanitizeNumericDraft('0.5', true)).toBe('0.5');
    expect(sanitizeNumericDraft('.5', true)).toBe('0.5');
    expect(sanitizeNumericDraft('72.5', false)).toBeNull();
  });

  it('rejects non-numeric characters', () => {
    expect(sanitizeNumericDraft('28a', false)).toBeNull();
    expect(sanitizeNumericDraft('-5', true)).toBeNull();
  });
});
