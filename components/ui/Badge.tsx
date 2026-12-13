import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'accent' | 'pro' | 'warning' | 'danger' | 'outline';
}

const BADGE_CLASSES: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-surface-muted text-ink-muted',
  accent: 'bg-accent-500/15 text-accent-700 dark:text-accent-300',
  pro: 'bg-gradient-to-r from-accent-600 to-teal-500 text-white shadow-soft',
  warning: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  danger: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  outline: 'border border-border text-ink-muted bg-transparent',
};

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-semibold tracking-tight',
        BADGE_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
