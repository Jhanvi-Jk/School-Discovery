import type { MetadataRoute } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://www.schoolfind360.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          // Internal API and RSC payload endpoints — never crawl. /_next/static stays open:
          // Googlebot needs the JS and CSS files to render pages the way visitors see them.
          "/api/",
          "/_next/data/",
          "/dashboard/",
          "/login",
          "/register",
          "/forgot-password",
          "/reset-password",

          // Low-value filter combos that create infinite duplicate content.
          // Canonical tags on clean URLs already cover the indexable versions.
          "/schools?*sort=",        // sorting variants (fees_asc, rating_desc, etc.)
          "/schools?*fees_min=",    // price range crawl — infinite permutations
          "/schools?*fees_max=",
          "/schools?*has_transport=",
          "/schools?*mid_year=",
          "/schools?*admissions_open=",
          "/manage/",
          "/report",
          "/admin/",

          // Shortlist / compare are client-side JS state — no bot value
          "/shortlist",
          "/compare",
        ],
      },
      // AI *training* crawlers are blocked. AI *search* crawlers (OAI-SearchBot, ChatGPT-User,
      // Claude-SearchBot, Claude-User, PerplexityBot) and Googlebot/Bingbot fall under "*" and are
      // allowed, so the site can still be found and cited in AI answers.
      // ClaudeBot is Anthropic's current training crawler; anthropic-ai is its old name.
      // Google-Extended only controls Gemini training/grounding, not Google Search.
      {
        userAgent: ["GPTBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "CCBot"],
        disallow: ["/"],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
