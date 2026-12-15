export const BRAND_CONFIG = {
  name: 'FitsForge',
  shortName: 'FF',
  domain: 'www.fitsforge.com',
  url: 'https://www.fitsforge.com',
  tagline: 'Simple workouts, real meals, and clear daily progress — all in one ad-free place.',
  description:
    'Get custom weekly workouts, 7-day meal plans with 327+ Indian, UK, EU & US foods, easy food & weight tracking, and weekly reports for $9.99/mo.',
  supportEmail: 'fitsforgesupport@gmail.com',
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
        'Free calorie & protein calculators, 327+ food nutrition lookup, and 162+ exercise form guides.',
    },
    pro: {
      name: 'Pro',
      priceUsd: 9.99,
      label: '$9.99',
      period: 'month',
      description:
        'Everything you need to stay consistent: custom workouts, 7-day meal plans, daily food & water log, weight trend tracker, and weekly reports.',
    },
  },
} as const;
