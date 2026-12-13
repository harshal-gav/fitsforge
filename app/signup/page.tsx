import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/features/AuthForm';

export const metadata: Metadata = {
  title: 'Sign up',
};

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
