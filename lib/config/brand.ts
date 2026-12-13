export const BRAND_CONFIG = {
  name: 'FitsForge',
  shortName: 'FF',
  domain: 'www.fitsforge.com',
  url: 'https://www.fitsforge.com',
  tagline: 'Precision training, culturally rich nutrition, zero fluff.',
  description:
    'FitsForge helps you build muscle, log Indian/UK/EU/US calories, and follow workout splits and 7-day meal plans ($0 Free or $9.99 USD/mo Pro).',
  supportEmail: 'support@fitsforge.com',
  legalEntity: 'FitsForge',
  disclaimer:
    'FitsForge provides general fitness information and is not a substitute for professional medical advice.',
  pricing: {
    currency: 'USD' as const,
    free: {
      name: 'Free',
      priceUsd: 0,
      label: '$0',
      period: 'forever',
      description: 'Simple essentials: today’s calorie log, baseline workout split & 1 meal day.',
    },
    pro: {
      name: 'Pro',
      priceUsd: 9.99,
      label: '$9.99',
      period: 'month',
      description:
        'Full macros & micronutrients, 7-day meal plans, adaptive workouts & swaps, progress forecasts & weekly reports.',
    },
  },
} as const;
