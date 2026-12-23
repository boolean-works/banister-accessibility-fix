import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Chromium for serverless ships as brotli files in @sparticuz/chromium/bin; keep both packages out of the bundle
  // and trace the binaries into the scan function.
  serverExternalPackages: ["@sparticuz/chromium", "playwright-core", "axe-core"],
  outputFileTracingIncludes: {
    "/api/scan": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/playwright-core/browsers.json",
      "./node_modules/playwright-core/package.json",
      "./node_modules/.pnpm/playwright-core@*/node_modules/playwright-core/{browsers,package}.json",
    ],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
}

export default nextConfig
