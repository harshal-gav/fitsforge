import React from 'react';
import type { Metadata } from 'next';
import { AssistantChat } from '@/components/features/AssistantChat';

export const metadata: Metadata = {
  title: 'AI Coach',
};

export default function AssistantPage() {
  return <AssistantChat />;
}
