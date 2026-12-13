export const BRAND_CONFIG = {
  name: 'FitsForge',
  shortName: 'FF',
  domain: 'www.fitsforge.com',
  url: 'https://www.fitsforge.com',
  tagline: 'Precision training, culturally rich nutrition, zero fluff.',
  description:
    'FitsForge pairs free BMR/TDEE calculators and 327+ food/exercise guides with Pro ($9.99/mo) workouts, 7-day meal plans & macro coaching.',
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
        'Free account access, interactive BMR/TDEE/macro calculators, 327+ food nutrition lookup & 162+ exercise form guides.',
    },
    pro: {
      name: 'Pro',
      priceUsd: 9.99,
      label: '$9.99',
      period: 'month',
      description:
        'Unlock personalized workout splits & progression, full macro/micro diary, 7-day allergy-safe meal plans, goal forecasts & weekly reports.',
    },
  },
} as const;
