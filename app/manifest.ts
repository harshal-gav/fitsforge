import type { MetadataRoute } from 'next';
import { BRAND_CONFIG } from '@/lib/config/brand';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND_CONFIG.name} — Personal Fitness & Nutrition`,
    short_name: BRAND_CONFIG.name,
    description: BRAND_CONFIG.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#f8fafc',
    theme_color: '#059669',
    icons: [
      {
        src: '/icon',
        sizes: '48x48',
        type: 'image/png',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
