import { NextRequest, NextResponse } from "next/server";
import { loadCatalog } from "@/lib/schools/catalog";
import { searchScore } from "@/lib/schools/core";

// Answered from the cached catalogue: fast, and hidden (unlisted) schools never appear.
const CACHE_CONTROL = "public, s-maxage=300, stale-while-revalidate=900";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") || "").slice(0, 100);

  if (q.trim().length < 2) {
    return NextResponse.json({ success: true, data: [] });
  }

  try {
    const catalog = await loadCatalog();
    const data = catalog
      .map((s) => ({ s, score: searchScore(s, q) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || a.s.name.localeCompare(b.s.name))
      .slice(0, 8)
      .map(({ s }) => ({
        id: s.id, slug: s.slug, name: s.name, area: s.area, city: s.city, type: s.type, cover_image_url: s.coverImage,
      }));

    return NextResponse.json({ success: true, data }, { headers: { "Cache-Control": CACHE_CONTROL } });
  } catch {
    return NextResponse.json(
      { success: false, error: { code: "SEARCH_ERROR", message: "Search failed" } },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
