import React from 'react';
import type { Metadata } from 'next';
import { ProgressTracker } from '@/components/features/ProgressTracker';

export const metadata: Metadata = {
  title: 'Progress',
};

export default function ProgressPage() {
  return <ProgressTracker />;
}
