import React from 'react';
import { ListOrdered } from 'lucide-react';
import type { BlogTocItem } from '@/lib/blog/schema';
import { Card } from '@/components/ui/Card';

export function BlogToc({ items }: { items: BlogTocItem[] }) {
  const topLevel = items.filter((item) => item.level === 2);
  if (topLevel.length === 0) return null;

  return (
    <>
      {/* Mobile collapsible TOC */}
      <details className="rounded-2xl border border-border bg-surface-card p-4 lg:hidden">
        <summary className="flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink">
          <ListOrdered className="h-4 w-4 text-accent-600 dark:text-accent-400" />
          In This Guide ({topLevel.length} Sections)
        </summary>
        <nav aria-label="Article table of contents" className="mt-3">
          <ol className="space-y-1.5 text-xs text-ink-muted">
            {topLevel.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="hover:text-accent-600 dark:hover:text-accent-400">
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </details>

      {/* Desktop sticky rail TOC */}
      <Card padding="sm" className="hidden lg:block">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink">
          <ListOrdered className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
          Contents
        </p>
        <nav aria-label="Desktop table of contents" className="mt-2.5 max-h-[45vh] overflow-y-auto pr-1">
          <ol className="space-y-1.5 text-xs leading-snug text-ink-muted">
            {topLevel.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="block rounded-lg px-2 py-1 transition hover:bg-surface-muted hover:text-ink"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </Card>
    </>
  );
}
