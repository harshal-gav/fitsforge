import React from 'react';
import type { Metadata } from 'next';
import { WorkoutPlanView } from '@/components/features/WorkoutPlanView';

export const metadata: Metadata = {
  title: 'Workouts',
};

export default function WorkoutsPage() {
  return <WorkoutPlanView />;
}
