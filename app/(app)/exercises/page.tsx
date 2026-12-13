import React from 'react';
import type { Metadata } from 'next';
import { ExerciseLibrary } from '@/components/features/ExerciseLibrary';

export const metadata: Metadata = {
  title: 'Exercises',
};

export default function ExercisesPage() {
  return <ExerciseLibrary />;
}
