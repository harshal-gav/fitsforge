import React from 'react';
import type { Metadata } from 'next';
import { NutritionDiary } from '@/components/features/NutritionDiary';

export const metadata: Metadata = {
  title: 'Nutrition Diary',
};

export default function NutritionPage() {
  return <NutritionDiary />;
}
