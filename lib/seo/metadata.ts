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

export function compactSeoTitle(base: string, suffix: string, maxUnbrandedChars = 48): string {
  const full = `${base}${suffix}`;
  if (full.length <= maxUnbrandedChars) return full;

  // Strip parenthetical details (e.g. "(Turkey Bacon, Eggs, ...)") before ever trimming words
  const stripped = base.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const candidates = [base, stripped];
  const suffixes = [suffix, ' Calories & Macros', ' Calories', ' Nutrition', ''];

  for (const cand of candidates) {
    for (const sfx of suffixes) {
      const attempt = `${cand}${sfx}`;
      if (attempt.length <= maxUnbrandedChars) {
        return attempt;
      }
    }
  }

  // Word-boundary trim so titles never cut mid-word with an ellipsis
  const words = stripped.split(' ');
  let acc = '';
  for (const w of words) {
    const next = acc ? `${acc} ${w}` : w;
    if (next.length > maxUnbrandedChars) break;
    acc = next;
  }
  return acc || stripped.slice(0, maxUnbrandedChars).trimEnd();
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
