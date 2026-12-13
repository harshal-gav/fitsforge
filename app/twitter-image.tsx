import OpenGraphImage from './opengraph-image';
import { BRAND_CONFIG } from '@/lib/config/brand';

export const alt = `${BRAND_CONFIG.name} — Pro Fitness & Global Nutrition ($9.99 USD/mo)`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function TwitterImage() {
  return OpenGraphImage();
}
