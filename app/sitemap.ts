// One sitemap for the whole site. (Next.js only serves sitemap.ts — the old sitemap-hubs /
// sitemap-areas / sitemap-schools files were never routes, so those URLs 404'd.)
// A few thousand URLs is far below the 50,000 limit, so no index file is needed.
//
// Every school, area and board URL comes from the same cached catalogue the listings render,
// so the sitemap can only list pages that exist (hidden and duplicate schools are excluded,
// and area slugs are the canonical ones, never a URL that redirects).
// lastModified is the date the data last changed, never the build time; pages without a
// known content date have no lastModified at all (a false date makes search engines ignore it).
import type { MetadataRoute } from "next";
import { loadCatalog } from "@/lib/schools/catalog";
import { areaStats, type CatalogSchool } from "@/lib/schools/core";
import { getSiteStats } from "@/lib/siteStats";
import { BOARD_SLUGS, boardSlugFromDb } from "@/lib/cities";
import { POSTS } from "@/lib/blog/posts";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

const STATIC_PAGES: [string, number][] = [
  ["/schools", 1.0], ["/quiz", 0.7], ["/blog", 0.8], ["/admission-calendar", 0.7],
  ["/tools/age-calculator", 0.6], ["/tools/documents-checklist", 0.6],
  ["/how-we-verify", 0.5], ["/about", 0.4], ["/contact", 0.4],
  ["/privacy", 0.3], ["/terms", 0.3],
];

const latest = (schools: CatalogSchool[]): Date | undefined => {
  const max = schools.map((s) => s.updatedAt ?? "").filter(Boolean).sort().pop();
  return max ? new Date(max) : undefined;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = STATIC_PAGES.map(([path, priority]) => ({
    url: `${SITE_URL}${path}`, changeFrequency: "weekly", priority,
  }));

  POSTS.forEach((p) => urls.push({
    url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.updated ?? p.published), changeFrequency: "monthly", priority: 0.7,
  }));

  try {
    const [stats, catalog] = await Promise.all([getSiteStats(), loadCatalog()]);
    const all = latest(catalog);
    if (all) urls[0].lastModified = all; // /schools changes whenever any school does

    for (const city of stats.liveCities) {
      const schools = catalog.filter((s) => s.city.toLowerCase() === city.dbName.toLowerCase());
      urls.push({ url: `${SITE_URL}/schools/${city.slug}`, lastModified: latest(schools), changeFrequency: "weekly", priority: 0.92 });

      // Board pages exist only for boards that have at least one school here
      const boards = new Set(schools.flatMap((s) => s.curricula));
      for (const b of [...boards].sort()) {
        const slug = boardSlugFromDb(b);
        if (!BOARD_SLUGS[slug]) continue;
        urls.push({
          url: `${SITE_URL}/schools/${city.slug}/${slug}`,
          lastModified: latest(schools.filter((s) => s.curricula.includes(b))),
          changeFrequency: "monthly", priority: 0.78,
        });
      }

      for (const area of areaStats(schools)) {
        urls.push({
          url: `${SITE_URL}/schools/${city.slug}/${area.slug}`,
          lastModified: latest(schools.filter((s) => s.areaSlug === area.slug)),
          changeFrequency: "monthly", priority: 0.72,
        });
      }

      // Thin profiles (no fee data) stay out of the sitemap but remain reachable by links
      for (const s of schools) {
        if (s.feesMin == null && s.feesMax == null) continue;
        urls.push({
          url: `${SITE_URL}/schools/${s.slug}`,
          lastModified: s.updatedAt ? new Date(s.updatedAt) : undefined,
          changeFrequency: s.reviewCount > 0 ? "weekly" : "monthly",
          priority: s.rating && s.rating >= 4 ? 0.8 : 0.65,
        });
      }
    }
  } catch (e) {
    // Static pages are still returned if the database is unreachable
    console.error("sitemap: school lookup failed", e);
  }

  return urls;
}
