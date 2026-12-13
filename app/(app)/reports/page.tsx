import React from 'react';
import type { Metadata } from 'next';
import { WeeklyReportsView } from '@/components/features/WeeklyReportsView';

export const metadata: Metadata = {
  title: 'Weekly Reports',
};

export default function ReportsPage() {
  return <WeeklyReportsView />;
}
