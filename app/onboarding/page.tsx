import React from 'react';
import type { Metadata } from 'next';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { OnboardingWizard } from '@/components/features/OnboardingWizard';
import { buildPageMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildPageMetadata({
  title: 'Onboarding',
  description: 'Personalize your FitsForge goals, equipment, and diet targets.',
  path: '/onboarding',
  noindex: true,
});

export default function OnboardingPage() {
  return (
    <AuthGuard requireOnboarding={false}>
      <OnboardingWizard />
    </AuthGuard>
  );
}
