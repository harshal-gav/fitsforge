import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import {
  getBlogPostBySlug,
  getRelatedBlogPosts,
  listBlogSlugs,
} from '@/lib/blog/loader';
import { BLOG_CATEGORY_META } from '@/lib/blog/schema';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbJsonLd, buildFaqJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { BlogMarkdown } from '@/components/blog/BlogMarkdown';
import { BlogMobileStickyCta, BlogProCtaCard } from '@/components/blog/BlogProCtaCard';
import { BlogToc } from '@/components/blog/BlogToc';
import { ProPromoBanner } from '@/components/subscription/ProPromoBanner';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function generateStaticParams(): Array<{ slug: string }> {
  return listBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return buildPageMetadata({
      title: 'Article Not Found',
      description: 'Requested blog article was not found.',
      path: `/blog/${slug}`,
      noindex: true,
    });
  }
  return buildPageMetadata({
    title: post.metaTitle,
    description: post.metaDescription,
    path: `/blog/${post.slug}`,
    type: 'article',
    publishedTime: `${post.publishedAt}T00:00:00Z`,
    modifiedTime: `${post.updatedAt}T00:00:00Z`,
    keywords: [post.targetKeyword, ...post.frontmatter.secondaryKeywords, BRAND_CONFIG.name],
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const categoryMeta = BLOG_CATEGORY_META[post.category];
  const relatedPosts = getRelatedBlogPosts(post, 4);

  const blogPostingJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.metaDescription,
    image: `${BRAND_CONFIG.url}/opengraph-image`,
    articleSection: categoryMeta.name,
    keywords: [post.targetKeyword, ...post.frontmatter.secondaryKeywords].join(', '),
    inLanguage: 'en',
    wordCount: post.wordCount,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Organization',
      name: post.frontmatter.author,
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
    citation: post.frontmatter.citations.map((c) => c.url),
    mainEntityOfPage: `${BRAND_CONFIG.url}/blog/${post.slug}`,
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface pb-16 lg:pb-0">
      <JsonLd
        data={[
          blogPostingJsonLd,
          buildFaqJsonLd(post.frontmatter.faqs),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: categoryMeta.shortName, path: `/blog/category/${categoryMeta.slug}` },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <MarketingHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-muted">
          <Link href="/blog" className="inline-flex items-center gap-1 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" />
            Blog
          </Link>
          <span>/</span>
          <Link
            href={`/blog/category/${categoryMeta.slug}`}
            className="hover:text-accent-600 dark:hover:text-accent-400"
          >
            {categoryMeta.shortName}
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          {/* Main Article Column */}
          <article className="min-w-0 space-y-6">
            <Card padding="lg" className="space-y-6">
              <header className="space-y-3 border-b border-border pb-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/blog/category/${categoryMeta.slug}`}>
                    <Badge variant="accent">{categoryMeta.shortName}</Badge>
                  </Link>
                  <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                    <FileText className="h-3.5 w-3.5" />
                    {post.wordCount.toLocaleString()} words
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readMinutes} min read
                  </span>
                  <span className="text-xs text-ink-muted">· Updated {post.updatedAt}</span>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  {post.title}
                </h1>

                <p className="text-xs text-ink-muted">
                  By{' '}
                  <Link href="/authors" className="font-semibold text-ink underline">
                    {post.frontmatter.author}
                  </Link>{' '}
                  ·{' '}
                  <Link href="/editorial-policy" className="underline hover:text-ink">
                    Editorial &amp; Nutrition Standards
                  </Link>{' '}
                  ·{' '}
                  <Link href="/medical-disclaimer" className="underline hover:text-ink">
                    Medical Disclaimer
                  </Link>
                </p>

                {/* AEO Quick Answer */}
                <div
                  data-aeo-answer="true"
                  className="mt-4 rounded-2xl border border-accent-500/30 bg-accent-500/5 p-5 text-sm leading-relaxed text-ink"
                >
                  <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-300">
                    Quick Answer
                  </h2>
                  <p>{post.directAnswer}</p>
                </div>

                {/* Key Takeaways */}
                <div className="rounded-2xl border border-border bg-surface-muted/45 p-5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-ink">
                    Key Takeaways
                  </h2>
                  <ul className="mt-2.5 space-y-2 text-sm text-ink-muted">
                    {post.frontmatter.keyTakeaways.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-600 dark:text-accent-400" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </header>

              {/* Mobile TOC inside flow */}
              <div className="lg:hidden">
                <BlogToc items={post.toc} />
              </div>

              {/* Long-form conversion-engineered Markdown body */}
              <BlogMarkdown
                content={post.content}
                defaultAngle={post.conversionAngle}
                slug={post.slug}
              />

              {/* FAQs */}
              <section className="space-y-3 border-t border-border pt-8">
                <h2 className="text-2xl font-extrabold tracking-tight text-ink">
                  Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {post.frontmatter.faqs.map((faq) => (
                    <div key={faq.q} className="rounded-2xl border border-border bg-surface-muted/40 p-4">
                      <h3 className="text-sm font-bold text-ink sm:text-base">{faq.q}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* References */}
              <section className="border-t border-border pt-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                  <BookOpen className="h-4 w-4 text-accent-600 dark:text-accent-400" />
                  References &amp; Evidence Sources
                </h2>
                <ul className="mt-3 space-y-2 text-xs text-ink-muted">
                  {post.frontmatter.citations.map((cit) => (
                    <li key={cit.label}>
                      <a
                        href={cit.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-ink underline hover:text-accent-600 dark:hover:text-accent-400"
                      >
                        {cit.label} ({cit.source})
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-ink-muted">{BRAND_CONFIG.disclaimer}</p>
              </section>
            </Card>

            {/* Related Internal Tool & Guide Links */}
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-ink">Next Recommended Resources</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {post.frontmatter.relatedLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <Card
                      padding="sm"
                      className="flex h-full items-center justify-between gap-2 transition hover:border-accent-500/40"
                    >
                      <span className="text-xs font-bold text-ink">{link.label}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-accent-600 dark:text-accent-400" />
                    </Card>
                  </Link>
                ))}
              </div>
            </section>

            {/* Related Blog Posts */}
            {relatedPosts.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-extrabold text-ink">Keep Reading</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedPosts.map((rel) => (
                    <Link key={rel.slug} href={`/blog/${rel.slug}`} className="group">
                      <Card padding="sm" className="h-full transition group-hover:border-accent-500/50">
                        <Badge variant="accent">{BLOG_CATEGORY_META[rel.category].shortName}</Badge>
                        <h3 className="mt-2 text-sm font-extrabold text-ink group-hover:text-accent-600 dark:group-hover:text-accent-400">
                          {rel.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                          {rel.directAnswer}
                        </p>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <ProPromoBanner />
          </article>

          {/* Sticky Desktop Conversion Rail */}
          <aside className="hidden lg:sticky lg:top-20 lg:block lg:space-y-4">
            <BlogProCtaCard angle={post.conversionAngle} slug={post.slug} variant="sidebar" />
            <BlogToc items={post.toc} />
            <Card padding="sm" className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink">
                <Calculator className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
                Free Tool
              </p>
              <Link
                href={post.calculatorLink}
                className="flex items-center justify-between rounded-xl border border-border bg-surface-muted/50 px-3 py-2 text-xs font-bold text-ink transition hover:border-accent-500/40"
              >
                <span>Open matching tool</span>
                <ArrowRight className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
              </Link>
            </Card>
          </aside>
        </div>
      </main>

      <BlogMobileStickyCta angle={post.conversionAngle} slug={post.slug} />
      <MarketingFooter />
    </div>
  );
}
