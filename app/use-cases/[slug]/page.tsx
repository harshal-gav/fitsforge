import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { getUseCaseBySlug, USE_CASE_PAGES } from '@/lib/content/useCases';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function generateStaticParams(): Array<{ slug: string }> {
  return USE_CASE_PAGES.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getUseCaseBySlug(slug);
  if (!page) {
    return buildPageMetadata({
      title: 'Use Case Not Found',
      description: 'Requested use-case page was not found.',
      path: `/use-cases/${slug}`,
      noindex: true,
    });
  }
  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/use-cases/${page.slug}`,
  });
}

export default async function UseCaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getUseCaseBySlug(slug);
  if (!page) {
    notFound();
  }

  const webPageJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.h1,
    description: page.metaDescription,
    url: `${BRAND_CONFIG.url}/use-cases/${page.slug}`,
    dateModified: BRAND_CONFIG.contentLastUpdated,
    isPartOf: {
      '@type': 'WebSite',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          webPageJsonLd,
          buildFaqJsonLd(page.faqs),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Use Cases', path: '/use-cases' },
            { name: page.h1, path: `/use-cases/${page.slug}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/use-cases"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Use Cases
        </Link>

        <Card padding="lg" className="space-y-6">
          <div>
            <Badge variant="accent">{page.badge}</Badge>
            <h1 className="mt-3 text-2xl font-extrabold text-ink sm:text-4xl">{page.h1}</h1>
            <p className="mt-2 text-xs text-ink-muted">
              Updated {BRAND_CONFIG.contentLastUpdatedLabel} ·{' '}
              <Link href="/editorial-policy" className="underline hover:text-ink">
                Methodology
              </Link>
            </p>
          </div>

          <div className="rounded-2xl border border-accent-500/25 bg-accent-500/5 p-5 text-sm leading-relaxed text-ink">
            <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              Quick Answer
            </h2>
            <p>{page.directAnswer}</p>
          </div>

          {page.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="text-xl font-bold text-ink">{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="text-sm leading-relaxed text-ink-muted sm:text-base">
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-muted">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-ink">{page.table.caption}</h2>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                  <tr>
                    {page.table.headers.map((h) => (
                      <th key={h} className="px-4 py-2.5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {page.table.rows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-2.5 ${cIdx === 0 ? 'font-semibold text-ink' : 'text-ink-muted'}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2 border-t border-border pt-5">
            <h2 className="text-lg font-bold text-ink">Step-by-Step Setup</h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink-muted">
              {page.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </section>

          <section className="space-y-3 border-t border-border pt-5">
            <h2 className="text-lg font-bold text-ink">Frequently Asked Questions</h2>
            {page.faqs.map((f) => (
              <div key={f.q} className="rounded-xl bg-surface-muted/50 p-4">
                <h3 className="text-sm font-bold text-ink">{f.q}</h3>
                <p className="mt-1 text-sm text-ink-muted">{f.a}</p>
              </div>
            ))}
          </section>
        </Card>

        <div className="grid gap-3 sm:grid-cols-3">
          {page.relatedLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <Card
                padding="sm"
                className="flex items-center justify-between transition hover:border-accent-500/40"
              >
                <span className="text-xs font-bold text-ink">{link.label}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-accent-500" />
              </Card>
            </Link>
          ))}
        </div>

        <ProPromoBanner compact />
      </main>

      <MarketingFooter />
    </div>
  );
}
