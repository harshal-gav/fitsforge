import React from 'react';
import type { Metadata } from 'next';
import { MealPlanView } from '@/components/features/MealPlanView';

export const metadata: Metadata = {
  title: 'Meal Plan',
};

export default function MealPlanPage() {
  return <MealPlanView />;
}
