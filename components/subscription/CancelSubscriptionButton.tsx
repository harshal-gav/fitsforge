'use client';

import React, { useState } from 'react';
import { XCircle } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useToast } from '@/hooks/useToast';
import { formatReadableDate } from '@/lib/utils/date';

export function CancelSubscriptionButton({
  children = 'Cancel subscription',
  variant = 'ghost',
  size = 'md',
  ...props
}: ButtonProps) {
  const { getIdToken } = useAuth();
  const { renewsAt, cancelAtPeriodEnd, status } = useSubscription();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  if (cancelAtPeriodEnd || status === 'cancelled') {
    return null;
  }

  const handleConfirmCancel = async () => {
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
        body: JSON.stringify({ action: 'cancel' }),
      });

      const data = (await res.json()) as {
        cancelled?: boolean;
        renewsAt?: string | null;
        error?: string;
      };

      if (!res.ok || !data.cancelled) {
        toast({
          title: 'Cancellation failed',
          description: data.error ?? 'Could not cancel subscription with Dodo Payments.',
          variant: 'error',
        });
        return;
      }

      setOpen(false);
      toast({
        title: 'Subscription cancelled',
        description: data.renewsAt
          ? `Your Pro access stays active until ${formatReadableDate(data.renewsAt)}.`
          : 'Recurring billing has been stopped.',
        variant: 'success',
      });
    } catch {
      toast({
        title: 'Network error',
        description: 'Could not reach the billing service.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        className="text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
        {...props}
      >
        <XCircle className="h-4 w-4" />
        {children}
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Cancel FitsForge Pro?"
        description={
          renewsAt
            ? `Your subscription will stop renewing, and you will keep full Pro access until ${formatReadableDate(renewsAt)}. All local workout and meal logs stay intact.`
            : 'Your recurring subscription will stop renewing. All local workout and meal logs stay intact.'
        }
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Keep Pro
          </Button>
          <Button variant="danger" loading={loading} onClick={handleConfirmCancel}>
            Confirm Cancellation
          </Button>
        </div>
      </Modal>
    </>
  );
}
