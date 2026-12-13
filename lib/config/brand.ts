export const BRAND_CONFIG = {
  name: 'FitsForge',
  shortName: 'FF',
  domain: 'www.fitsforge.com',
  url: 'https://www.fitsforge.com',
  tagline: 'Precision training, culturally rich nutrition, zero fluff.',
  description:
    'FitsForge offers free BMR/TDEE calculators and 327+ food/162+ exercise guides, plus Pro ($9.99 USD/mo) cloud-synced workouts, meal plans & tracking.',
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
      description:
        'Free login, interactive BMR/TDEE/macro calculators, 327+ food nutrition lookup & 162+ exercise guides.',
    },
    pro: {
      name: 'Pro',
      priceUsd: 9.99,
      label: '$9.99',
      period: 'month',
      description:
        'All Cloud Firestore data saving across devices: workout splits & logger, food/water diary, 7-day meal plans, progress forecasts & weekly reports.',
    },
  },
} as const;
