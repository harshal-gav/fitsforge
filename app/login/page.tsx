import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/features/AuthForm';
import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildPageMetadata({
  title: 'Log in',
  description: 'Sign in to your FitsForge fitness and nutrition workspace.',
  path: '/login',
  noindex: true,
});

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
