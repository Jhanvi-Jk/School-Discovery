// The Explore page, Get Matched and the school pickers now answer from the cached catalogue.
// These cases pin the behaviour the old database search had.
import { describe, expect, it, vi } from "vitest";

// catalogSearch imports the catalogue loader, which needs Next's cache; the pure function doesn't
vi.mock("@/lib/schools/catalog", () => ({ loadCatalog: async () => [] }));

import { searchInCatalog } from "@/lib/schools/catalogSearch";
import { parseSearchParams } from "@/lib/schools/search";
import type { CatalogSchool } from "@/lib/schools/core";
import { feeSummarySentence } from "@/lib/utils";

const school = (o: Partial<CatalogSchool> & { id: string; name: string }): CatalogSchool => ({
  slug: o.id, city: "Bengaluru", area: "Whitefield", areaSlug: "whitefield", lat: 12.97, lng: 77.75,
  geoPrecision: null, address: null, type: "private", gender: "coed", curricula: ["cbse"],
  feesMin: 100000, feesMax: 150000, rating: null, reviewCount: 0,
  admission: { state: "unknown", label: null }, midYearOpen: false, grades: [[-3, 12]],
  hasTransport: true, str: 16, sports: [], extracurriculars: [], languages: [], about: null,
  coverImage: null, completeness: { score: 60, missing: [], showVerified: false }, createdAt: null,
  ...o,
});

const CATALOG: CatalogSchool[] = [
  school({ id: "a", name: "Alpha CBSE School" }),
  school({ id: "b", name: "Beta IB Academy", curricula: ["ib"], feesMin: 600000, feesMax: 900000, area: "Sarjapur Road", areaSlug: "sarjapur-road" }),
  school({ id: "c", name: "Gamma Public School", city: "Delhi", area: "Dwarka", areaSlug: "dwarka" }),
  school({ id: "d", name: "Delta Open School", admission: { state: "open", label: "Admissions open 2027–28", academicYear: "2027-28" }, hasTransport: false }),
];
const run = (q: string) => searchInCatalog(CATALOG, parseSearchParams(new URLSearchParams(q)));

describe("catalogue search", () => {
  it("filters by city (database name)", () => {
    expect(run("city=Bengaluru").total).toBe(3);
    expect(run("city=Delhi").schools.map((s: any) => s.slug)).toEqual(["c"]);
  });
  it("filters by board, fee budget, transport and open admissions like Get Matched sends them", () => {
    expect(run("city=Bengaluru&curriculum=ib").schools.map((s: any) => s.slug)).toEqual(["b"]);
    expect(run("city=Bengaluru&fees_max=200000").schools.map((s: any) => s.slug).sort()).toEqual(["a", "d"]);
    expect(run("city=Bengaluru&has_transport=true").total).toBe(2);
    expect(run("city=Bengaluru&admissions_open=true").schools.map((s: any) => s.slug)).toEqual(["d"]);
  });
  it("accepts area names from the filter panel", () => {
    expect(run("city=Bengaluru&area=Sarjapur%20Road").schools.map((s: any) => s.slug)).toEqual(["b"]);
  });
  it("returns cards in the SchoolSummary shape with the open year", () => {
    const d = run("q=delta").schools[0] as any;
    expect(d).toMatchObject({ slug: "d", admissions_open: true, admission_year: "2027-28", total_fees_min: 100000, grade_range: "Nursery–Class 12" });
    expect(d.completeness.score).toBe(60);
  });
  it("paginates and returns lean rows for map pins", () => {
    const p = run("limit=2&page=2");
    expect(p.total).toBe(4);
    expect(p.schools).toHaveLength(2);
    expect(Object.keys(run("lean=1").schools[0]).sort()).toEqual(["area", "city", "id", "latitude", "longitude", "name", "slug"]);
  });
});

describe("fee statistics wording", () => {
  it("names the median, the sample and the method", () => {
    const t = feeSummarySentence([200000, 2000, 85000, 1000000], "Bengaluru")!;
    expect(t).toContain("Of the 4 Bengaluru schools that publish fees");
    expect(t).toContain("the median is about");
    expect(t).not.toContain("middle school");
  });
  it("returns null without fees", () => expect(feeSummarySentence([], "Delhi")).toBeNull());
});

describe("inline JSON-LD", () => {
  it("cannot close the script tag and still parses to the same data", async () => {
    const { jsonLd } = await import("@/lib/jsonLd");
    const data = { name: "A </script><script>alert(1)</script> & B", s: "x y" };
    const out = jsonLd(data);
    expect(out).not.toMatch(/<\/script/i);
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual(data);
  });
});

describe("post-login redirect", () => {
  it("only allows same-site paths", async () => {
    const { safeNextPath } = await import("@/lib/safeNext");
    expect(safeNextPath("/dashboard/saved")).toBe("/dashboard/saved");
    expect(safeNextPath("//evil.com")).toBe("/dashboard");
    expect(safeNextPath("/\\evil.com")).toBe("/dashboard");
    expect(safeNextPath("/\t/evil.com")).toBe("/dashboard");
    expect(safeNextPath("https://evil.com")).toBe("/dashboard");
  });
});
