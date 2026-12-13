import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/features/AuthForm';

export const metadata: Metadata = {
  title: 'Log in',
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
