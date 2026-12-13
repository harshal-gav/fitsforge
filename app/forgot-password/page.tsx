import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/features/AuthForm';

export const metadata: Metadata = {
  title: 'Reset Password',
};

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <AuthForm mode="forgot" />
    </Suspense>
  );
}
