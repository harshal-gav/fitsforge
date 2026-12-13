export const BRAND_CONFIG = {
  name: 'FitsForge',
  shortName: 'FF',
  domain: 'www.fitsforge.com',
  url: 'https://www.fitsforge.com',
  tagline: 'Precision training, culturally rich nutrition, zero fluff.',
  description:
    'A personal fitness and nutrition platform to build muscle, lose weight, plan meals, track calories, and reach your goals.',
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
      description: 'Essential tracking and workout generation to get started.',
    },
    pro: {
      name: 'Pro',
      priceUsd: 9.99,
      label: '$9.99',
      period: 'month',
      description: 'Full macros, adaptive weekly training, 7-day meal plans, reports & AI coach.',
    },
  },
} as const;
