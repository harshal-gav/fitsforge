'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

export interface SectionTabItem {
  href: string;
  label: string;
  exact?: boolean;
}

export function SectionTabs({ items }: { items: SectionTabItem[] }) {
  const pathname = usePathname();

  return (
    <div
      role="tablist"
      className="no-print flex flex-wrap items-center gap-1.5 rounded-2xl border border-border bg-surface-card p-1.5 shadow-soft"
    >
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            role="tab"
            aria-selected={active}
            className={cn(
              'inline-flex h-9 items-center justify-center rounded-xl px-3.5 text-xs font-semibold transition sm:text-sm',
              active
                ? 'bg-accent-600 text-white shadow-soft dark:bg-accent-500 dark:text-slate-950'
                : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
