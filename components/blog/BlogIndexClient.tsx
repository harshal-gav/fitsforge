'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, FileText, Search, Sparkles } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BLOG_CATEGORY_META,
  type BlogCategory,
  type BlogPostSummary,
} from '@/lib/blog/schema';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

const PAGE_SIZE = 12;

export function BlogIndexClient({ posts }: { posts: BlogPostSummary[] }) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<BlogCategory | 'all'>('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeCategory !== 'all' && post.category !== activeCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.targetKeyword.toLowerCase().includes(q) ||
        post.metaDescription.toLowerCase().includes(q) ||
        post.cluster.toLowerCase().includes(q)
      );
    });
  }, [posts, query, activeCategory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagePosts = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleCategoryChange = (cat: BlogCategory | 'all') => {
    setActiveCategory(cat);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search fat loss, protein, meal plans, workouts..."
            aria-label="Search blog articles"
            className="h-10 w-full rounded-xl border border-border bg-surface-card pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
          />
        </div>
        <p className="text-xs font-medium text-ink-muted">
          Showing {pagePosts.length} of {filtered.length} published deep dives
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleCategoryChange('all')}
          className={`rounded-pill border px-3 py-1.5 text-xs font-semibold transition ${
            activeCategory === 'all'
              ? 'border-accent-600 bg-accent-600 text-white dark:border-accent-500 dark:bg-accent-500 dark:text-slate-950'
              : 'border-border bg-surface-card text-ink-muted hover:border-accent-500/40 hover:text-ink'
          }`}
        >
          All ({posts.length})
        </button>
        {BLOG_CATEGORIES.map((cat) => {
          const count = posts.filter((p) => p.category === cat).length;
          if (count === 0) return null;
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-pill border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-accent-600 bg-accent-600 text-white dark:border-accent-500 dark:bg-accent-500 dark:text-slate-950'
                  : 'border-border bg-surface-card text-ink-muted hover:border-accent-500/40 hover:text-ink'
              }`}
            >
              {BLOG_CATEGORY_META[cat].shortName} ({count})
            </button>
          );
        })}
      </div>

      {pagePosts.length === 0 ? (
        <Card padding="lg" className="text-center">
          <p className="text-sm font-semibold text-ink">No articles matched &ldquo;{query}&rdquo;</p>
          <p className="mt-1 text-xs text-ink-muted">
            Try searching for calorie deficit, protein, meal plan, workout split, or body
            recomposition.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {pagePosts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group">
              <Card className="flex h-full flex-col justify-between transition group-hover:border-accent-500/50">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="accent">{BLOG_CATEGORY_META[post.category].shortName}</Badge>
                      {post.featured && (
                        <span className="inline-flex items-center gap-1 rounded-pill bg-teal-500/15 px-2 py-0.5 text-[11px] font-bold text-teal-700 dark:text-teal-300">
                          <Sparkles className="h-3 w-3" />
                          Flagship
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-2 text-[11px] text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        {post.wordCount.toLocaleString()} words
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {post.readMinutes} min
                      </span>
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-extrabold leading-snug text-ink group-hover:text-accent-600 dark:group-hover:text-accent-400">
                    {post.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                    {post.directAnswer}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                  <span className="text-ink-muted">Updated {post.updatedAt}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-accent-600 dark:text-accent-400">
                    Read complete guide
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Blog pagination"
          className="flex items-center justify-center gap-2 pt-2 text-xs font-semibold"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-border bg-surface-card px-3 py-2 text-ink disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-2 text-ink-muted">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-xl border border-border bg-surface-card px-3 py-2 text-ink disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
