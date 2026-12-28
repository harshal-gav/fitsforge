import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { COMPARISON_PAGES, getComparisonBySlug } from '@/lib/content/comparisons';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function generateStaticParams(): Array<{ slug: string }> {
  return COMPARISON_PAGES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getComparisonBySlug(slug);
  if (!page) {
    return buildPageMetadata({
      title: 'Comparison Not Found',
      description: 'Requested app comparison page was not found.',
      path: `/compare/${slug}`,
      noindex: true,
    });
  }
  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/compare/${page.slug}`,
    keywords: [
      `${page.competitorName} alternative`,
      `FitsForge vs ${page.competitorName}`,
      `${page.competitorName} pricing and meal plans`,
    ],
  });
}

export default async function ComparisonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getComparisonBySlug(slug);
  if (!page) {
    notFound();
  }

  const webPageJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.h1,
    description: page.metaDescription,
    url: `${BRAND_CONFIG.url}/compare/${page.slug}`,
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
            { name: 'Compare', path: '/compare' },
            { name: `FitsForge vs ${page.competitorName}`, path: `/compare/${page.slug}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/compare"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All App Comparisons
        </Link>

        <Card padding="lg" className="space-y-6">
          <div>
            <Badge variant="accent">2026 Comparison</Badge>
            <h1 className="mt-3 text-2xl font-extrabold text-ink sm:text-4xl">{page.h1}</h1>
            <p className="mt-2 text-xs text-ink-muted">
              Updated {BRAND_CONFIG.contentLastUpdatedLabel} · {page.pricingNote}
            </p>
          </div>

          <div className="rounded-2xl border border-accent-500/25 bg-accent-500/5 p-5 text-sm leading-relaxed text-ink">
            <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
              How Do FitsForge and {page.competitorName} Differ?
            </h2>
            <p>{page.directAnswer}</p>
          </div>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-ink">
              Feature &amp; Pricing Comparison Table
            </h2>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-accent-700 dark:text-accent-300">FitsForge</th>
                    <th className="px-4 py-3">{page.competitorName}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {page.summaryRows.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-4 py-3 font-semibold text-ink">{row.feature}</td>
                      <td className="px-4 py-3 text-ink">{row.fitsforge}</td>
                      <td className="px-4 py-3 text-ink-muted">{row.competitor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-accent-500/30 bg-accent-500/5 p-4">
              <h2 className="text-base font-bold text-ink">When to Choose FitsForge</h2>
              <ul className="mt-3 space-y-2 text-xs text-ink-muted sm:text-sm">
                {page.chooseFitsForge.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
              <h2 className="text-base font-bold text-ink">
                When to Choose {page.competitorName}
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-ink-muted sm:text-sm">
                {page.chooseCompetitor.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="space-y-2 border-t border-border pt-5">
            <h2 className="text-lg font-bold text-ink">How to Start With FitsForge in 3 Steps</h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink-muted">
              {page.stepsToSwitch.map((step) => (
                <li key={step}>{step}</li>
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
