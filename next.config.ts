import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Enforce TypeScript type-checking during `next build`
  typescript: {
    ignoreBuildErrors: false,
  },

  // Enforce ESLint during `next build`
  eslint: {
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
