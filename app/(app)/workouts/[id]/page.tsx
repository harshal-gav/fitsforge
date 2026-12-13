import React from 'react';
import type { Metadata } from 'next';
import { ActiveWorkoutLogger } from '@/components/features/ActiveWorkoutLogger';

export const metadata: Metadata = {
  title: 'Active Workout',
};

export default async function WorkoutSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ActiveWorkoutLogger dayId={id} />;
}
