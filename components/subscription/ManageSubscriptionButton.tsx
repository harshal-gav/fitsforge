'use client';

import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

export interface ManageSubscriptionButtonProps extends ButtonProps {
  returnPath?: string;
}

export function ManageSubscriptionButton({
  children = 'Manage subscription',
  variant = 'outline',
  returnPath = '/settings',
  ...props
}: ManageSubscriptionButtonProps) {
  const { getIdToken } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleOpenPortal = async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      if (!token) {
        toast({ title: 'Please sign in again', variant: 'error' });
        return;
      }

      const res = await fetch('/api/portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: 'portal', returnPath }),
      });
      const data = (await res.json()) as { portalUrl?: string; error?: string };

      if (!res.ok || !data.portalUrl) {
        toast({
          title: 'Portal unavailable',
          description: data.error ?? 'No active Dodo customer record found.',
          variant: 'error',
        });
        return;
      }

      window.location.href = data.portalUrl;
    } catch {
      toast({
        title: 'Network error',
        description: 'Could not open Dodo customer portal.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant={variant} onClick={handleOpenPortal} loading={loading} {...props}>
      {children}
      <ExternalLink className="h-4 w-4" />
    </Button>
  );
}
