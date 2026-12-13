import React from 'react';
import type { Metadata } from 'next';
import { AuthenticatedAppLayout } from '@/components/layout/AuthenticatedAppLayout';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppGroupLayout({ children }: { children: React.ReactNode }) {
  return <AuthenticatedAppLayout>{children}</AuthenticatedAppLayout>;
}
