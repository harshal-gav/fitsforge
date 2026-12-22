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
    logo: `${BRAND_CONFIG.url}/opengraph-image`,
    description: BRAND_CONFIG.description,
    publishingPrinciples: `${BRAND_CONFIG.url}/editorial-policy`,
    areaServed: ['US', 'GB', 'EU', 'IN'],
    knowsAbout: [
      'Strength and Hypertrophy Training',
      'Calorie and Macronutrient Tracking',
      'Mifflin-St Jeor BMR and TDEE Calculations',
      'Indian Cuisine Calories and Macros',
      'UK, European, and US Nutrition Planning',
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
    countriesSupported: ['US', 'GB', 'IN', 'DE', 'FR', 'NL', 'ES', 'IT', 'IE'],
    url: BRAND_CONFIG.url,
    screenshot: `${BRAND_CONFIG.url}/opengraph-image`,
    description: BRAND_CONFIG.description,
    featureList: [
      'Free calorie, BMR, macro, and protein calculators (kg/cm and lb/ft-in)',
      'Free 327+ Indian, UK, European, and US food nutrition lookup with diet filters',
      'Free 162+ exercise form guides with common mistakes and movement alternatives',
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
        description: BRAND_CONFIG.pricing.free.description,
      },
      {
        '@type': 'Offer',
        name: 'Pro Monthly',
        price: '9.99',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        description: BRAND_CONFIG.pricing.pro.description,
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

export function buildFoodDatasetJsonLd(totalFoods: number): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: `${BRAND_CONFIG.name} International Food Calories & Macros Database`,
    description: `Curated dataset of ${totalFoods}+ Indian, UK, European, US, and global foods with standardized cooked servings, calories, protein, carbs, fat, fiber, micronutrients, diet tags, and allergen flags.`,
    url: `${BRAND_CONFIG.url}/foods`,
    isAccessibleForFree: true,
    dateModified: '2026-12-22',
    creator: {
      '@type': 'Organization',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
    },
    citation: [
      'https://fdc.nal.usda.gov/',
      'https://www.nin.res.in/downloads/IFCT2017.pdf',
      'https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid',
    ],
    spatialCoverage: ['United States', 'United Kingdom', 'Europe', 'India'],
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
    url: `${BRAND_CONFIG.url}/foods/${food.id}`,
    dateModified: '2026-12-22',
    isPartOf: {
      '@type': 'WebSite',
      name: BRAND_CONFIG.name,
      url: BRAND_CONFIG.url,
    },
    mainEntity: {
      '@type': 'NutritionInformation',
      name: food.name,
      servingSize: `${food.servingLabel} (${food.servingGrams} g)`,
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
