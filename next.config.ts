import path from 'path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: false,
  },
  experimental: {
    webpackBuildWorker: false,
  },
  async redirects() {
    return [
      {
        source: '/guides/indian-food-calorie-tracker',
        destination: '/guides/homestyle-food-calorie-tracker',
        permanent: true,
      },
      {
        source: '/guides/macros-for-paneer-dal-dosa-idli-roti',
        destination: '/guides/everyday-staple-foods-macro-guide',
        permanent: true,
      },
      {
        source: '/guides/keto-indian-diet-plan',
        destination: '/guides/keto-low-carb-meal-plan',
        permanent: true,
      },
      {
        source: '/guides/myfitnesspal-alternative-india-uk',
        destination: '/guides/best-ad-free-myfitnesspal-alternative',
        permanent: true,
      },
    ];
  },
  webpack: (config) => {
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      '@firebase/app': path.resolve(__dirname, 'node_modules/@firebase/app'),
      '@firebase/component': path.resolve(__dirname, 'node_modules/@firebase/component'),
      '@firebase/util': path.resolve(__dirname, 'node_modules/@firebase/util'),
    };
    return config;
  },
};

export default nextConfig;
