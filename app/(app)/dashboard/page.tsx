import React from 'react';
import type { Metadata } from 'next';
import { DashboardClient } from '@/components/features/DashboardClient';

export const metadata: Metadata = {
  title: 'Dashboard',
};

export default function DashboardPage() {
  return <DashboardClient />;
}
