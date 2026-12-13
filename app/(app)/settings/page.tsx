import React from 'react';
import type { Metadata } from 'next';
import { SettingsView } from '@/components/features/SettingsView';

export const metadata: Metadata = {
  title: 'Settings',
};

export default function SettingsPage() {
  return <SettingsView />;
}
