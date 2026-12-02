import { NextRequest, NextResponse } from "next/server";
import { loadCatalog } from "@/lib/schools/catalog";

// Neighbourhood → number of listed schools, for the Explore filter panel. Served from the
// cached catalogue (hidden and duplicate entries are already excluded) and cached by the CDN.
export async function GET(request: NextRequest) {
  const city = (request.nextUrl.searchParams.get("city") || "").trim().toLowerCase();
  if (!city) return NextResponse.json({ success: true, data: {} });
  try {
    const counts: Record<string, number> = {};
    for (const s of await loadCatalog()) {
      if (s.city.toLowerCase() === city && s.area) counts[s.area] = (counts[s.area] || 0) + 1;
    }
    return NextResponse.json(
      { success: true, data: counts },
      { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } }
    );
  } catch {
    return NextResponse.json({ success: false, data: {} }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
