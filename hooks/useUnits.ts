'use client';

import { useAppStore } from '@/store/useAppStore';
import {
  formatHeight,
  formatVolume,
  formatWeight,
  kgToLb,
  lbToKg,
  cmToFtIn,
  ftInToCm,
} from '@/lib/calculators/units';
import type { UnitSystem } from '@/types';

export function useUnits() {
  const unitSystem: UnitSystem = useAppStore((s) => s.bundle.profile?.unitSystem ?? 'metric');
  const updateUnits = useAppStore((s) => s.updateUnits);

  return {
    unitSystem,
    setUnitSystem: updateUnits,
    toggleUnitSystem: () => updateUnits(unitSystem === 'metric' ? 'imperial' : 'metric'),
    formatWeight: (kg: number) => formatWeight(kg, unitSystem),
    formatHeight: (cm: number) => formatHeight(cm, unitSystem),
    formatVolume: (kg: number) => formatVolume(kg, unitSystem),
    kgToLb,
    lbToKg,
    cmToFtIn,
    ftInToCm,
  };
}
