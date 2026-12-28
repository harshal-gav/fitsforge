import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink } from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import { getGuideBySlug, GUIDE_ARTICLES } from '@/lib/content/guides';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function generateStaticParams(): Array<{ slug: string }> {
  return GUIDE_ARTICLES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return buildPageMetadata({
      title: 'Guide Not Found',
      description: 'Requested guide was not found.',
      path: `/guides/${slug}`,
      noindex: true,
    });
  }
  return buildPageMetadata({
    title: guide.metaTitle,
    description: guide.metaDescription,
    path: `/guides/${guide.slug}`,
    type: 'article',
    publishedTime: `${guide.lastUpdated}T00:00:00Z`,
    modifiedTime: `${guide.lastUpdated}T00:00:00Z`,
    keywords: [guide.category, guide.title, BRAND_CONFIG.name],
  });
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const wordCount =
    guide.directAnswer.split(/\s+/).length +
    guide.sections.reduce(
      (sum, s) =>
        sum +
        s.heading.split(/\s+/).length +
        s.paragraphs.join(' ').split(/\s+/).length +
        (s.bullets ? s.bullets.join(' ').split(/\s+/).length : 0) +
        (s.table
          ? [s.table.caption, ...s.table.headers, ...s.table.rows.flat()].join(' ').split(/\s+/)
              .length
          : 0),
      0,
    ) +
    guide.faqs.reduce((sum, f) => sum + `${f.q} ${f.a}`.split(/\s+/).length, 0);

  const articleJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.metaDescription,
    image: `${BRAND_CONFIG.url}/opengraph-image`,
    articleSection: guide.category,
    inLanguage: 'en',
    wordCount,
    datePublished: guide.lastUpdated,
    dateModified: guide.lastUpdated,
    author: {
      '@type': 'Organization',
      name: `${BRAND_CONFIG.name} Editorial Team`,
      url: `${BRAND_CONFIG.url}/authors`,
    },
    publisher: {
      '@type': 'Organization',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
      logo: {
        '@type': 'ImageObject',
        url: `${BRAND_CONFIG.url}/apple-icon`,
        width: 180,
        height: 180,
      },
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '[data-aeo-answer]'],
    },
    citation: guide.citations.map((c) => c.url),
    mainEntityOfPage: `${BRAND_CONFIG.url}/guides/${guide.slug}`,
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <JsonLd
        data={[
          articleJsonLd,
          buildFaqJsonLd(guide.faqs),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Guides', path: '/guides' },
            { name: guide.title, path: `/guides/${guide.slug}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Guides
        </Link>

        <article className="space-y-8">
          <Card padding="lg">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{guide.category}</Badge>
              <span className="text-xs text-ink-muted">{guide.readMinutes} min read</span>
              <span className="text-xs text-ink-muted">· Last updated: {guide.lastUpdated}</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {guide.title}
            </h1>

            <p className="mt-2 text-xs text-ink-muted">
              By{' '}
              <Link href="/authors" className="font-semibold text-ink underline">
                {BRAND_CONFIG.name} Editorial Team
              </Link>{' '}
              ·{' '}
              <Link href="/editorial-policy" className="underline hover:text-ink">
                Sources &amp; Nutrition Methodology
              </Link>{' '}
              ·{' '}
              <Link href="/medical-disclaimer" className="underline hover:text-ink">
                Medical Disclaimer
              </Link>
            </p>

            {/* AEO Lead Answer Card */}
            <div
              data-aeo-answer="true"
              className="mt-6 rounded-2xl border border-accent-500/30 bg-accent-500/5 p-5 text-sm leading-relaxed text-ink"
            >
              <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
                Quick Answer
              </h2>
              <p>{guide.directAnswer}</p>
            </div>

            {/* Article Sections */}
            <div className="mt-8 space-y-8">
              {guide.sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="text-xl font-bold text-ink">{section.heading}</h2>
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm leading-relaxed text-ink-muted sm:text-base">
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
                  {section.table && (
                    <div className="mt-3 overflow-x-auto rounded-xl border border-border">
                      <table className="w-full text-left text-sm">
                        <caption className="bg-surface-muted/50 px-4 py-2 text-left text-xs font-semibold text-ink-muted">
                          {section.table.caption}
                        </caption>
                        <thead className="bg-surface-muted/70 text-xs uppercase text-ink-muted">
                          <tr>
                            {section.table.headers.map((h) => (
                              <th key={h} className="px-4 py-2.5">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-xs sm:text-sm">
                          {section.table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-2.5 ${
                                    cIdx === 0 ? 'font-semibold text-ink' : 'text-ink-muted'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}
            </div>

            {/* FAQs */}
            <section className="mt-10 space-y-3 border-t border-border pt-6">
              <h2 className="text-xl font-bold text-ink">Frequently Asked Questions</h2>
              {guide.faqs.map((f) => (
                <div key={f.q} className="rounded-xl bg-surface-muted/50 p-4">
                  <h3 className="text-sm font-bold text-ink">{f.q}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{f.a}</p>
                </div>
              ))}
            </section>

            {/* Citations */}
            <section className="mt-8 border-t border-border pt-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <BookOpen className="h-4 w-4 text-accent-500" />
                References &amp; Authoritative Sources
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-ink-muted">
                {guide.citations.map((c) => (
                  <li key={c.label}>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-ink underline hover:text-accent-600"
                    >
                      {c.label} ({c.source})
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-ink-muted">{BRAND_CONFIG.disclaimer}</p>
            </section>
          </Card>

          {/* Related Links */}
          <div className="grid gap-3 sm:grid-cols-3">
            {guide.relatedLinks.map((link) => (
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
        </article>
      </main>

      <MarketingFooter />
    </div>
  );
}
