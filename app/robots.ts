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
  '/settings',
  '/checkout/',
  '/login',
  '/signup',
  '/forgot-password',
];

export default function robots(): MetadataRoute.Robots {
  const aiAndSearchAgents = [
    '*',
    'Googlebot',
    'Bingbot',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'anthropic-ai',
    'Google-Extended',
    'Applebot-Extended',
    'Amazonbot',
    'YouBot',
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
        '/llms.txt',
        '/llms-full.txt',
      ],
      disallow: DISALLOW_PRIVATE,
    })),
    sitemap: `${BRAND_CONFIG.url}/sitemap.xml`,
    host: BRAND_CONFIG.url,
  };
}
