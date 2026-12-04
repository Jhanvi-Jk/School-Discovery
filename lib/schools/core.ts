// Catalogue types plus the helpers listing pages share (area slugs, grade badges, board names).

export type GeoPrecision = "rooftop" | "street" | "locality";
export type AdmissionBadge = "open" | "upcoming" | "waitlist" | "closed" | "unknown";

export interface CatalogSchool {
  id: string;
  slug: string;
  name: string;
  city: string;
  area: string | null;
  areaSlug: string | null;
  lat: number | null;
  lng: number | null;
  geoPrecision: GeoPrecision | null;
  address: string | null;
  type: string;
  gender: string;
  curricula: string[];
  feesMin: number | null;
  feesMax: number | null;
  rating: number | null;
  reviewCount: number;
  admission: { state: AdmissionBadge; label: string | null };
  midYearOpen: boolean;
  /** Inclusive grade index ranges, see gradeIndex() */
  grades: [number, number][];
  hasTransport: boolean | null;
  str: number | null;
  sports: string[];
  extracurriculars: string[];
  languages: string[];
  /** Usable description only (never filler / internal notes), trimmed for listings */
  about: string | null;
  coverImage: string | null;
  completeness: { score: number; missing: string[]; showVerified: boolean };
  createdAt: string | null;
}

// ── Slugs ────────────────────────────────────────────────────────────────────

/** "Jayanagar 4th Block" → "jayanagar-4th-block", "S.G. Palya" → "sg-palya". Mirrors SQL slugify_area(). */
export function slugifyArea(name: string | null | undefined): string | null {
  if (!name) return null;
  const s = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[.'’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || null;
}

// ── Grades ───────────────────────────────────────────────────────────────────

const PRE_PRIMARY: Record<string, number> = {
  playgroup: -4, "pre-nursery": -4, prenursery: -4, "pre-kg": -3, tk: -3, nursery: -3, "pre-primary": -3,
  prep: -2, kg: -2, kg1: -2, lkg: -2, ukg: -1, kg2: -1,
};

/** Nursery = -3, LKG = -2, UKG = -1, Class/Grade N = N. null when unrecognised. */
export function gradeIndex(label: string | null | undefined): number | null {
  if (!label) return null;
  const t = label.trim().toLowerCase();
  if (t in PRE_PRIMARY) return PRE_PRIMARY[t];
  const m = t.match(/^(?:class|grade|std\.?|standard)\s*(\d{1,2})$/);
  return m ? Number(m[1]) : null;
}

const PRE_PRIMARY_LABEL: Record<number, string> = { [-4]: "Playgroup", [-3]: "Nursery", [-2]: "LKG", [-1]: "UKG" };
const gradeName = (i: number) => PRE_PRIMARY_LABEL[i] ?? `Class ${i}`;

/**
 * Short grade-range badge for listing cards, so a pre-school or a Class 11–12-only
 * college is obvious next to K–12 schools: "Nursery–Class 12", "Pre-school only",
 * "Class 11–12 only". null when we hold no grade data.
 */
export function gradeRangeLabel(ranges: [number, number][]): string | null {
  if (ranges.length === 0) return null;
  const lo = Math.min(...ranges.map((r) => r[0]));
  const hi = Math.max(...ranges.map((r) => r[1]));
  if (hi <= -1) return "Pre-school only";
  if (lo >= 11) return `Class ${lo}–${hi} only`;
  return lo === hi ? gradeName(lo) : `${gradeName(lo)}–${gradeName(hi)}`;
}

/** URL uses hyphens (state-board); the database uses underscores (state_board). */
export const boardToUrl = (db: string) => db.replace(/_/g, "-");

export interface AreaStat { slug: string; name: string; count: number }

/** Every area in a set of schools with its count — the one list the city page and the area pages share. */
export function areaStats(schools: CatalogSchool[]): AreaStat[] {
  const by = new Map<string, { names: Map<string, number>; count: number }>();
  for (const s of schools) {
    if (!s.areaSlug || !s.area) continue;
    const e = by.get(s.areaSlug) ?? { names: new Map(), count: 0 };
    e.count++;
    e.names.set(s.area, (e.names.get(s.area) || 0) + 1);
    by.set(s.areaSlug, e);
  }
  return [...by.entries()]
    .map(([slug, e]) => ({ slug, count: e.count, name: [...e.names.entries()].sort((a, b) => b[1] - a[1])[0][0] }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export const CURRICULUM_DISPLAY: Record<string, string> = {
  cbse: "CBSE", icse: "ICSE", ib: "IB", igcse: "IGCSE", state_board: "State Board", cambridge: "Cambridge",
};
export const curriculumLabel = (c: string) => CURRICULUM_DISPLAY[c.toLowerCase()] ?? c.replace(/_/g, " ").replace(/\b\w/g, (x) => x.toUpperCase());

/** Replace raw enum codes that leaked into prose ("Offers STATE_BOARD curriculum"). */
export function humaniseEnums(text: string): string {
  return text.replace(/\b(STATE_BOARD|CBSE|ICSE|IB|IGCSE|CAMBRIDGE)\b/g, (m) => curriculumLabel(m));
}
