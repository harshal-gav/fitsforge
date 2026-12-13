import React from 'react';
import { BRAND_CONFIG } from '@/lib/config/brand';

export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
}) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND_CONFIG.name,
    url: BRAND_CONFIG.url,
    email: BRAND_CONFIG.supportEmail,
    logo: `${BRAND_CONFIG.url}/opengraph-image`,
    description: BRAND_CONFIG.description,
    publishingPrinciples: `${BRAND_CONFIG.url}/editorial-policy`,
    areaServed: ['US', 'GB', 'EU', 'IN'],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: BRAND_CONFIG.supportEmail,
      url: `${BRAND_CONFIG.url}/contact`,
      availableLanguage: ['English'],
    },
  };
}

export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND_CONFIG.name,
    url: BRAND_CONFIG.url,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${BRAND_CONFIG.url}/foods?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildSoftwareAppJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: BRAND_CONFIG.name,
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Web',
    url: BRAND_CONFIG.url,
    description: BRAND_CONFIG.description,
    offers: [
      {
        '@type': 'Offer',
        name: 'Free',
        price: '0',
        priceCurrency: 'USD',
      },
      {
        '@type': 'Offer',
        name: 'Pro Monthly',
        price: '9.99',
        priceCurrency: 'USD',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '9.99',
          priceCurrency: 'USD',
          billingDuration: 1,
          unitCode: 'MON',
        },
      },
    ],
  };
}

export function buildFaqJsonLd(faqs: Array<{ q: string; a: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${BRAND_CONFIG.url}${item.path === '/' ? '' : item.path}`,
    })),
  };
}
