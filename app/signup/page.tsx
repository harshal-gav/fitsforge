import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/features/AuthForm';
import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildPageMetadata({
  title: 'Sign up',
  description:
    'Create a free FitsForge account to use fitness calculators and food guides, or unlock Pro ($9.99/mo) for custom workouts and meal plans.',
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
