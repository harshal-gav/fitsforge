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
