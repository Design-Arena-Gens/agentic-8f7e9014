/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["date-fns", "uuid", "clsx"]
  },
  images: { unoptimized: true }
};

module.exports = nextConfig;

