import React from 'react';
import type { Metadata } from 'next';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { OnboardingWizard } from '@/components/features/OnboardingWizard';

export const metadata: Metadata = {
  title: 'Onboarding',
};

export default function OnboardingPage() {
  return (
    <AuthGuard requireOnboarding={false}>
      <OnboardingWizard />
    </AuthGuard>
  );
}
