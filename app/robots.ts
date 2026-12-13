import type { MetadataRoute } from 'next';
import { BRAND_CONFIG } from '@/lib/config/brand';

const DISALLOW_PRIVATE = [
  '/api/',
  '/dashboard',
  '/onboarding',
  '/workouts',
  '/nutrition',
  '/progress',
  '/reports',
  '/assistant',
  '/settings',
  '/checkout/',
];

export default function robots(): MetadataRoute.Robots {
  const aiAndSearchAgents = [
    '*',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'ClaudeBot',
    'Claude-SearchBot',
    'Google-Extended',
    'Applebot-Extended',
    'CCBot',
  ];

  return {
    rules: aiAndSearchAgents.map((userAgent) => ({
      userAgent,
      allow: [
        '/',
        '/guides/',
        '/calculators/',
        '/foods/',
        '/exercises/',
        '/pricing',
        '/about',
        '/authors',
        '/editorial-policy',
        '/medical-disclaimer',
        '/contact',
        '/privacy',
        '/terms',
        '/refund-policy',
      ],
      disallow: DISALLOW_PRIVATE,
    })),
    sitemap: `${BRAND_CONFIG.url}/sitemap.xml`,
    host: BRAND_CONFIG.url,
  };
}
