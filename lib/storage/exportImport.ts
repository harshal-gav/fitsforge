import type { UserFitnessBundle } from '@/types';
import { userFitnessBundleSchema } from '@/lib/validation/schemas';
import { createEmptyBundle } from './adapter';

export function exportBundleToJson(bundle: UserFitnessBundle): string {
  const payload: UserFitnessBundle = {
    ...bundle,
    version: 1,
    exportedAt: new Date().toISOString(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importBundleFromJson(rawJson: string, currentUid: string): UserFitnessBundle {
  const parsedUnknown: unknown = JSON.parse(rawJson);
  const validated = userFitnessBundleSchema.parse(parsedUnknown);
  const empty = createEmptyBundle();

  const merged = {
    ...empty,
    ...validated,
    version: 1 as const,
  } as unknown as UserFitnessBundle;

  if (merged.profile) {
    merged.profile = {
      ...merged.profile,
      uid: currentUid,
      updatedAt: new Date().toISOString(),
    };
  }

  return merged;
}
