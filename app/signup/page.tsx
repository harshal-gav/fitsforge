import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/features/AuthForm';
import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildPageMetadata({
  title: 'Sign up',
  description: 'Create a free FitsForge account to build your workout and nutrition plan.',
  path: '/signup',
  noindex: true,
});

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
