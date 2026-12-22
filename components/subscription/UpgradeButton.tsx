'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crown } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { trackEvent } from '@/lib/analytics/ga';

export interface UpgradeButtonProps extends Omit<ButtonProps, 'onClick'> {
  label?: string;
}

export function UpgradeButton({
  label = `Unlock Pro · ${BRAND_CONFIG.pricing.pro.label}/mo`,
  children,
  ...props
}: UpgradeButtonProps) {
  const router = useRouter();
  const { user, getIdToken } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      router.push('/signup?next=/pricing&intent=pro');
      return;
    }

    setLoading(true);
    try {
      const token = await getIdToken();
      if (!token) {
        router.push('/login?next=/pricing&intent=pro');
        return;
      }

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          returnPath: '/checkout/success',
          cancelPath: '/checkout/cancel',
        }),
      });

      const data = (await res.json()) as { checkoutUrl?: string; error?: string };
      if (!res.ok || !data.checkoutUrl) {
        toast({
          title: 'Unable to start checkout',
          description: data.error ?? 'Check Dodo Payments server configuration.',
          variant: 'error',
        });
        return;
      }

      void trackEvent('begin_checkout', {
        currency: 'USD',
        value: BRAND_CONFIG.pricing.pro.priceUsd,
        item_name: 'FitsForge Pro Monthly',
      });
      window.location.href = data.checkoutUrl;
    } catch {
      toast({
        title: 'Checkout failed',
        description: 'Network error starting payment session.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={handleCheckout} loading={loading} {...props}>
      {children ?? (
        <>
          <Crown className="h-4 w-4" />
          {label}
        </>
      )}
    </Button>
  );
}
