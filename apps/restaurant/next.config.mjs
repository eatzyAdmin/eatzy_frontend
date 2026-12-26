const backendUrl = (process.env.BACKEND_URL || (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:8080' : 'https://eatzy-be.hoanduong.net')).replace(/\/+$/, '');

import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "src/sw.ts",
  swDest: "public/sw.js",
  // Offline caching is for the built app only: in dev it can serve stale code, and it rewrites public/sw.js on each compile.
  disable: process.env.NODE_ENV === "development",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { NEXT_PUBLIC_EATZY_APP: 'restaurant' },
  output: 'standalone',
  // proxyTimeout: mặc định 30 giây không đủ cho hỏi đáp đa tác tử khi nhà cung cấp LLM bắt chờ
  experimental: { cpus: 2, proxyTimeout: 120_000 },
  transpilePackages: ["@repo/ui", "@repo/models", "@repo/api", "@repo/socket"],
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  async rewrites() {
    return [
      {
        source: '/api/proxy/:path*',
        destination: `${backendUrl}/:path*`, // Proxy to Backend
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**", // Allow ALL https hostnames
      },
      {
        protocol: "http",
        hostname: "**", // Allow ALL http hostnames (for dev)
      },
    ],
  },
};

export default withSerwist(nextConfig);
