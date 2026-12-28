import React from 'react';
import { BRAND_CONFIG } from '@/lib/config/brand';
import type { FoodItem } from '@/types';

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
    logo: {
      '@type': 'ImageObject',
      url: `${BRAND_CONFIG.url}/apple-icon`,
      width: 180,
      height: 180,
    },
    description: BRAND_CONFIG.description,
    publishingPrinciples: `${BRAND_CONFIG.url}/editorial-policy`,
    areaServed: 'Worldwide',
    knowsAbout: [
      'Strength and Hypertrophy Training',
      'Calorie and Macronutrient Tracking',
      'Mifflin-St Jeor BMR and TDEE Calculations',
      'Global Cuisine Calories and Macros',
      'International Nutrition Planning',
      'Allergy-Safe Meal Planning',
    ],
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
    inLanguage: 'en',
    publisher: {
      '@type': 'Organization',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
    },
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
    applicationSubCategory: 'Fitness and Nutrition Tracker',
    operatingSystem: 'Web',
    inLanguage: 'en',
    url: BRAND_CONFIG.url,
    screenshot: `${BRAND_CONFIG.url}/opengraph-image`,
    description: BRAND_CONFIG.description,
    publisher: {
      '@type': 'Organization',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
    },
    featureList: [
      'Free calorie, BMR, macro, and protein calculators (kg/cm and lb/ft-in)',
      'Free 327-item everyday and international food nutrition lookup with diet filters',
      'Free 162-item exercise form library with common mistakes and movement alternatives',
      'Free 10-second interactive Day 1 meal & workout plan preview',
      'Pro ($9.99/mo): Personal daily calorie, protein, carb, fat, fiber, and water targets',
      'Pro ($9.99/mo): Custom weekly workouts (Full Body, Upper/Lower, PPL) + live set tracker & rest timer',
      'Pro ($9.99/mo): 1-tap exercise swaps and automatic next-week weight progression',
      'Pro ($9.99/mo): Daily food, protein, vitamin & water log + custom homemade foods & quick-add',
      'Pro ($9.99/mo): 7-day allergy-safe meal plans (7 diets, 9 allergy exclusions), 1-tap swaps & grocery list',
      'Pro ($9.99/mo): Smooth 7-day weight trend chart, estimated goal date, measurements & private photos',
      'Pro ($9.99/mo): Weekly progress reports (PDF/PNG download), ad-free multi-device sync & JSON backup',
    ],
    offers: [
      {
        '@type': 'Offer',
        name: 'Free Tools',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${BRAND_CONFIG.url}/calculators`,
        description: BRAND_CONFIG.pricing.free.description,
      },
      {
        '@type': 'Offer',
        name: 'Pro Monthly',
        price: '9.99',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${BRAND_CONFIG.url}/pricing`,
        description: BRAND_CONFIG.pricing.pro.description,
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '9.99',
          priceCurrency: 'USD',
          billingIncrement: 1,
          unitCode: 'MON',
        },
      },
    ],
  };
}

export function buildWebApplicationJsonLd(options: {
  name: string;
  description: string;
  path: string;
  featureList: string[];
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: options.name,
    description: options.description,
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    inLanguage: 'en',
    url: `${BRAND_CONFIG.url}${options.path}`,
    featureList: options.featureList,
    provider: {
      '@type': 'Organization',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
  };
}

export function buildAboutPageJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `About ${BRAND_CONFIG.name}`,
    description: BRAND_CONFIG.description,
    url: `${BRAND_CONFIG.url}/about`,
    inLanguage: 'en',
    mainEntity: buildOrganizationJsonLd(),
  };
}

export function buildContactPageJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact ${BRAND_CONFIG.name}`,
    description: `Contact ${BRAND_CONFIG.name} support at ${BRAND_CONFIG.supportEmail} for Pro billing questions, account support, or food and exercise data corrections.`,
    url: `${BRAND_CONFIG.url}/contact`,
    inLanguage: 'en',
    mainEntity: {
      '@type': 'Organization',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
      email: BRAND_CONFIG.supportEmail,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: BRAND_CONFIG.supportEmail,
        availableLanguage: ['English'],
      },
    },
  };
}

export function buildAuthorsProfilePageJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: `${BRAND_CONFIG.name} Authors & Editorial Review`,
    url: `${BRAND_CONFIG.url}/authors`,
    inLanguage: 'en',
    mainEntity: {
      '@type': 'Organization',
      name: `${BRAND_CONFIG.name} Editorial Team`,
      url: `${BRAND_CONFIG.url}/authors`,
      publishingPrinciples: `${BRAND_CONFIG.url}/editorial-policy`,
      parentOrganization: {
        '@type': 'Organization',
        name: BRAND_CONFIG.name,
        url: BRAND_CONFIG.url,
      },
    },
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

export function buildCollectionItemListJsonLd(options: {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; path: string; description?: string }>;
}): Record<string, unknown> {
  const url = `${BRAND_CONFIG.url}${options.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: options.name,
    description: options.description,
    url,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: options.items.length,
      itemListElement: options.items.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        url: `${BRAND_CONFIG.url}${item.path}`,
        ...(item.description ? { description: item.description } : {}),
      })),
    },
  };
}

export function formatFoodServingLabel(servingLabel: string, servingGrams: number): string {
  const lower = servingLabel.toLowerCase();
  if (lower.includes(`${servingGrams}g`) || lower.includes(`${servingGrams} g`)) {
    return servingLabel;
  }
  return `${servingLabel} (${servingGrams} g)`;
}

export function buildFoodDatasetJsonLd(totalFoods: number): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: `${BRAND_CONFIG.name} Global Food Calories & Macros Database`,
    description: `Curated dataset of ${totalFoods} everyday and international foods with standardized cooked servings, calories, protein, carbs, fat, fiber, micronutrients, diet tags, and allergen flags.`,
    url: `${BRAND_CONFIG.url}/foods`,
    isAccessibleForFree: true,
    dateModified: BRAND_CONFIG.contentLastUpdated,
    creator: {
      '@type': 'Organization',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
    },
    citation: [
      'https://fdc.nal.usda.gov/',
      'https://www.nin.res.in/',
      'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid',
    ],
    spatialCoverage: 'Worldwide',
    variableMeasured: [
      'Calories (kcal)',
      'Protein (g)',
      'Carbohydrates (g)',
      'Total Fat (g)',
      'Dietary Fiber (g)',
      'Iron (mg)',
      'Calcium (mg)',
      'Potassium (mg)',
      'Vitamin C (mg)',
    ],
  };
}

export function buildFoodNutritionJsonLd(food: FoodItem): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${food.name} — Calories & Nutrition Facts`,
    description: `${food.name} (${formatFoodServingLabel(food.servingLabel, food.servingGrams)}) contains ${food.calories} kcal, ${food.proteinG} g protein, ${food.carbsG} g carbs, and ${food.fatG} g fat.`,
    url: `${BRAND_CONFIG.url}/foods/${food.id}`,
    dateModified: BRAND_CONFIG.contentLastUpdated,
    isPartOf: {
      '@type': 'WebSite',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
    },
    mainEntity: {
      '@type': 'NutritionInformation',
      servingSize: formatFoodServingLabel(food.servingLabel, food.servingGrams),
      calories: `${food.calories} kcal`,
      proteinContent: `${food.proteinG} g`,
      carbohydrateContent: `${food.carbsG} g`,
      fatContent: `${food.fatG} g`,
      fiberContent: `${food.fiberG} g`,
      ...(food.micronutrients.sodiumMg !== undefined
        ? { sodiumContent: `${food.micronutrients.sodiumMg} mg` }
        : {}),
    },
  };
}
