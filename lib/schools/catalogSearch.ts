// Fast search for the Explore page, Get Matched and the school pickers.
//
// It answers from the cached catalogue (lib/schools/catalog.ts: one load every 10 minutes,
// shared by every request) instead of querying the schools_with_details view on each call.
// The view aggregates reviews and curricula for every school, so querying it per request
// took 20-60 s under load and saturated the database (which also made profile pages fail).
// The parameters and the response shape are the same as the old searchSchools().
import { loadCatalog } from "@/lib/schools/catalog";
import {
  EMPTY_STATE, distanceKm, filterSchools, gradeRangeLabel, slugifyArea,
  type CatalogSchool, type ExploreState, type SortKey,
} from "@/lib/schools/core";
import type { SchoolSearchParams, SchoolSearchResult } from "@/lib/schools/search";

/** Card data for one school, in the SchoolSummary shape the listing cards and quiz read. */
export function toSummary(s: CatalogSchool, home: [number, number] | null = null) {
  const open = s.admission.state === "open";
  return {
    id: s.id,
    slug: s.slug,
    name: s.name,
    description: s.about,
    type: s.type,
    gender: s.gender,
    verified: s.completeness.showVerified,
    area: s.area,
    city: s.city,
    cover_image_url: s.coverImage,
    logo_url: null,
    total_fees_min: s.feesMin,
    total_fees_max: s.feesMax,
    has_transport: s.hasTransport,
    student_teacher_ratio: s.str,
    avg_rating: s.rating,
    review_count: s.reviewCount,
    admissions_open: open,
    admission_year: open ? s.admission.academicYear ?? null : null,
    admission_label: s.admission.label ?? undefined,
    mid_year_available: s.midYearOpen,
    grade_range: gradeRangeLabel(s.grades),
    curricula: s.curricula,
    sports: s.sports,
    extracurriculars: s.extracurriculars,
    languages: s.languages,
    latitude: s.lat,
    longitude: s.lng,
    distance_km: home ? distanceKm(s, home) : null,
    // Already computed from the full row; the card uses it as-is
    completeness: s.completeness,
  };
}

const toLean = (s: CatalogSchool) => ({
  id: s.id, slug: s.slug, name: s.name, area: s.area, city: s.city, latitude: s.lat, longitude: s.lng,
});

export function toExploreState(p: SchoolSearchParams): ExploreState {
  return {
    ...EMPTY_STATE,
    q: p.query,
    areas: p.areas.map((a) => slugifyArea(a)).filter((a): a is string => !!a),
    curricula: p.curricula.map((c) => c.toLowerCase().replace(/-/g, "_")),
    types: p.types,
    gender: p.gender,
    grades: p.grades,
    feesMin: p.fees_min > 0 ? p.fees_min : null,
    feesMax: p.fees_max < 1000000 ? p.fees_max : null,
    admissionsOpen: p.admissions_open,
    midYear: p.mid_year,
    transport: p.has_transport,
    sports: p.sports,
    extracurriculars: p.extracurriculars,
    languages: p.languages,
    sort: p.sort as SortKey,
  };
}

/** Pure part of the search, so it can be unit-tested without a database. */
export function searchInCatalog(catalog: CatalogSchool[], p: SchoolSearchParams): SchoolSearchResult {
  const city = p.city.trim().toLowerCase();
  let pool = city ? catalog.filter((s) => s.city.toLowerCase() === city) : catalog;
  if (p.str_max !== null) pool = pool.filter((s) => s.str != null && s.str <= p.str_max!);

  const home: [number, number] | null = p.lat !== null && p.lng !== null ? [p.lat, p.lng] : null;
  const { schools } = filterSchools(pool, toExploreState(p), home);
  const offset = (p.page - 1) * p.limit;
  const page = schools.slice(offset, offset + p.limit);
  return {
    total: schools.length,
    schools: p.lean ? page.map(toLean) : page.map((s) => toSummary(s, home)),
  };
}

export async function searchCatalog(p: SchoolSearchParams): Promise<SchoolSearchResult> {
  return searchInCatalog(await loadCatalog(), p);
}
