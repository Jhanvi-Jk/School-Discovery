import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  // Permanent redirects for protocol / www normalisation.
  // These fire before any page render so there's zero duplicate-content risk.
  async redirects() {
    return [
      // Non-www → www  (only matters when deployed without Vercel's auto-redirect)
      {
        source: "/:path*",
        has: [{ type: "host", value: "schoolfind360.com" }],
        destination: "https://www.schoolfind360.com/:path*",
        permanent: true,
      },
    ];
  },

  // Cache-Control headers — lets Googlebot and edge CDNs cache page responses
  // and issue lightweight 304 Not-Modified checks instead of full re-downloads.
  // Using stale-while-revalidate so bots always get a fast (possibly stale) response
  // while a fresh render runs in the background.
  async headers() {
    return [
      // School profiles and city hubs. Fees and admissions change slowly; match the 1-hour ISR.
      {
        source: "/schools/:slug",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
          { key: "Vary",          value: "Accept-Encoding" },
        ],
      },
      // Area and board pages. Match the 1-hour ISR.
      {
        source: "/schools/:slug/:area",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
          { key: "Vary",          value: "Accept-Encoding" },
        ],
      },
      // Sitemaps — rebuilt daily
      {
        source: "/:sitemap(sitemap.*\\.xml|sitemap)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
