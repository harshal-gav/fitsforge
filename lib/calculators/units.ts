import type { UnitSystem } from '@/types';

const LB_PER_KG = 2.2046226218;
const CM_PER_INCH = 2.54;
const ML_PER_FL_OZ = 29.5735;

export function kgToLb(kg: number): number {
  return Number((kg * LB_PER_KG).toFixed(1));
}

export function lbToKg(lb: number): number {
  return Number((lb / LB_PER_KG).toFixed(2));
}

export function cmToFtIn(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / CM_PER_INCH);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches };
}

export function ftInToCm(feet: number, inches: number): number {
  return Number(((feet * 12 + inches) * CM_PER_INCH).toFixed(1));
}

export function cmToIn(cm: number): number {
  return Number((cm / CM_PER_INCH).toFixed(1));
}

export function inToCm(inches: number): number {
  return Number((inches * CM_PER_INCH).toFixed(1));
}

export function mlToOz(ml: number): number {
  return Math.round(ml / ML_PER_FL_OZ);
}

export function ozToMl(oz: number): number {
  return Math.round(oz * ML_PER_FL_OZ);
}

export function formatWeight(kg: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    return `${kgToLb(kg)} lb`;
  }
  return `${Number(kg.toFixed(1))} kg`;
}

export function formatWeightValue(kg: number, unitSystem: UnitSystem): number {
  return unitSystem === 'imperial' ? kgToLb(kg) : Number(kg.toFixed(1));
}

export function weightUnitLabel(unitSystem: UnitSystem): string {
  return unitSystem === 'imperial' ? 'lb' : 'kg';
}

export function formatHeight(cm: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    const { feet, inches } = cmToFtIn(cm);
    return `${feet}' ${inches}"`;
  }
  return `${Math.round(cm)} cm`;
}

export function formatVolume(kg: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    return `${Math.round(kg * LB_PER_KG).toLocaleString()} lb`;
  }
  return `${Math.round(kg).toLocaleString()} kg`;
}

export function formatMeasurement(cm: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    return `${cmToIn(cm)} in`;
  }
  return `${Number(cm.toFixed(1))} cm`;
}
