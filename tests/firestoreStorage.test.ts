import { describe, expect, it } from 'vitest';
import { exportBundleToJson, importBundleFromJson, stripUndefinedDeep } from '@/lib/storage';
import { createEmptyBundle } from '@/lib/storage/adapter';

describe('Cloud Firestore storage helpers', () => {
  it('strips undefined object keys recursively while keeping nulls and valid arrays', () => {
    const cleaned = stripUndefinedDeep({
      id: 'prog-1',
      weightKg: 72.5,
      bodyFatPct: undefined,
      measurements: {
        waistCm: 80,
        chestCm: undefined,
      },
      photoDataUrl: undefined,
      tags: ['morning', undefined, 'fasted'],
      meta: null,
    });

    expect(cleaned).toEqual({
      id: 'prog-1',
      weightKg: 72.5,
      measurements: { waistCm: 80 },
      tags: ['morning', 'fasted'],
      meta: null,
    });
    expect('bodyFatPct' in cleaned).toBe(false);
    expect('photoDataUrl' in cleaned).toBe(false);
  });

  it('exports and imports a bundle re-targeted to the signed-in uid', () => {
    const bundle = {
      ...createEmptyBundle(),
      profile: {
        uid: 'old-uid',
        email: 'user@example.com',
        displayName: 'Aarav',
        goal: 'build_muscle' as const,
        sex: 'male' as const,
        age: 28,
        heightCm: 175,
        weightKg: 72,
        targetWeightKg: 76,
        activityLevel: 'moderate' as const,
        experienceLevel: 'intermediate' as const,
        daysPerWeek: 4,
        equipment: ['dumbbells' as const],
        dietPreference: 'omnivore' as const,
        allergies: [],
        unitSystem: 'metric' as const,
        cuisinePreference: 'indian' as const,
        bmr: 1700,
        tdee: 2635,
        dailyCalorieTarget: 2885,
        macroTargets: { proteinG: 158, carbsG: 360, fatG: 80, fiberG: 32 },
        waterTargetMl: 2800,
        onboarded: true,
        createdAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-01T00:00:00.000Z',
      },
    };

    const json = exportBundleToJson(bundle);
    const restored = importBundleFromJson(json, 'new-uid-123');
    expect(restored.version).toBe(1);
    expect(restored.profile?.uid).toBe('new-uid-123');
    expect(restored.profile?.displayName).toBe('Aarav');
  });
});
