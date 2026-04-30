import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  // Set the base path to your repository name
  basePath: '/AeroCast-weather',
  // If you use images, Next.js static export requires them to be unoptimized
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
