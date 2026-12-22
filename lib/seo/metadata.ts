import type { Metadata } from 'next';
import { BRAND_CONFIG } from '@/lib/config/brand';

export interface BuildPageMetadataOptions {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  type?: 'website' | 'article';
  absoluteTitle?: boolean;
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  includeLlmsAlternate?: boolean;
}

export function compactSeoTitle(base: string, suffix: string, maxUnbrandedChars = 47): string {
  const full = `${base}${suffix}`;
  if (full.length <= maxUnbrandedChars) return full;
  if (base.length <= maxUnbrandedChars) return base;
  return `${base.slice(0, maxUnbrandedChars - 1).trimEnd()}…`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  noindex = false,
  type = 'website',
  absoluteTitle = false,
  keywords,
  publishedTime,
  modifiedTime,
  includeLlmsAlternate = false,
}: BuildPageMetadataOptions): Metadata {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${BRAND_CONFIG.url}${normalizedPath === '/' ? '' : normalizedPath}`;
  const resolvedTitle = absoluteTitle ? { absolute: title } : title;

  return {
    title: resolvedTitle,
    description,
    keywords,
    alternates: noindex
      ? undefined
      : {
          canonical: canonicalUrl,
          languages: {
            en: canonicalUrl,
            'en-US': canonicalUrl,
            'en-GB': canonicalUrl,
            'en-IN': canonicalUrl,
            'x-default': canonicalUrl,
          },
          ...(includeLlmsAlternate
            ? {
                types: {
                  'text/plain': `${BRAND_CONFIG.url}/llms.txt`,
                },
              }
            : {}),
        },
    robots: noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        },
    openGraph: {
      type,
      url: canonicalUrl,
      siteName: BRAND_CONFIG.name,
      title,
      description,
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: `${BRAND_CONFIG.url}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${BRAND_CONFIG.name} — Personal Fitness & Nutrition Platform`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${BRAND_CONFIG.url}/twitter-image`],
    },
  };
}
