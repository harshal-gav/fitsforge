'use client';

import React from 'react';
import { Crown } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useSubscription } from '@/hooks/useSubscription';

export function PlanBadge() {
  const { plan, status, loading } = useSubscription();

  if (loading) {
    return <span className="inline-block h-5 w-14 animate-pulse rounded-pill bg-surface-muted" />;
  }

  if (plan === 'pro') {
    return (
      <Badge variant="pro">
        <Crown className="h-3 w-3" />
        {status === 'cancelled' ? 'Pro (Cancelling)' : 'Pro'}
      </Badge>
    );
  }

  return <Badge variant="default">Free</Badge>;
}
