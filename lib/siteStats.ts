import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { fetchAllRows } from "@/lib/supabase/fetchAll";
import { isListedSchool } from "@/lib/schools/catalog";
import { CITIES, MIN_SCHOOLS_FOR_LIVE_CITY, type CityConfig } from "@/lib/cities";

// Headline numbers (meta description, footer, about) must match the catalogue.
// Counting two narrow columns does that; loading every related table does not.

export interface CityStat extends CityConfig {
  count: number;
  /** false → show "coming soon" instead of an empty listing */
  live: boolean;
}

export interface SiteStats {
  total: number;
  cities: CityStat[];
  liveCities: CityStat[];
}

const EMPTY: SiteStats = {
  total: 0,
  cities: CITIES.map((c) => ({ ...c, count: 0, live: false })),
  liveCities: [],
};

type SchoolRow = {
  id: string;
  city: string | null;
  is_listed: boolean | null;
  verification_status: string | null;
};

/** City counts for schools that are in the public view and pass isListedSchool. */
export function tallyCityCounts(listedIds: { id: string }[], schools: SchoolRow[]): Map<string, number> {
  const byId = new Map(schools.map((s) => [s.id, s]));
  const counts = new Map<string, number>();
  for (const row of listedIds) {
    const s = byId.get(row.id);
    if (!isListedSchool(s) || !s.city) continue;
    const key = s.city.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function statsFromCounts(counts: Map<string, number>): SiteStats {
  const cities: CityStat[] = CITIES.map((c) => {
    const count = counts.get(c.dbName.toLowerCase()) ?? 0;
    return { ...c, count, live: count >= MIN_SCHOOLS_FOR_LIVE_CITY };
  });
  return {
    total: cities.filter((c) => c.live).reduce((sum, c) => sum + c.count, 0),
    cities,
    liveCities: cities.filter((c) => c.live),
  };
}

async function loadSiteStats(): Promise<SiteStats> {
  const sb = createPublicClient();
  const [listed, schools] = await Promise.all([
    fetchAllRows<{ id: string }>((from, to) =>
      sb.from("schools_with_details").select("id").order("id").range(from, to)
    ),
    fetchAllRows<SchoolRow>((from, to) =>
      sb.from("schools").select("id, city, is_listed, verification_status").order("id").range(from, to)
    ),
  ]);
  return statsFromCounts(tallyCityCounts(listed, schools));
}

const cachedSiteStats = unstable_cache(loadSiteStats, ["site-stats-v2"], { revalidate: 21600, tags: ["site-stats"] });

export async function getSiteStats(): Promise<SiteStats> {
  try {
    return await cachedSiteStats();
  } catch (e) {
    console.error("site stats unavailable", e);
    return EMPTY;
  }
}

export { formatCount } from "@/lib/format";

/** "Bengaluru, Chennai and Delhi" — the cities that actually have listings */
export function liveCityNames(stats: SiteStats): string {
  const names = stats.liveCities.map((c) => c.label);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
