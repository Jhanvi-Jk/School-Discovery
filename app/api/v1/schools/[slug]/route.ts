import { NextRequest, NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

// Compare and shortlist only read summary fields plus an average of public ratings.
// A cookie-bound client made every one of these calls dynamic and uncacheable.
const CACHE_CONTROL = "public, s-maxage=3600, stale-while-revalidate=86400";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  try {
    const { data: school, error } = await createPublicClient()
      .from("schools")
      .select(`
        id, slug, name, description, type, gender, verified, area, city,
        cover_image_url, phone, email, website, latitude, longitude, established_year,
        school_details(student_teacher_ratio, school_hours_start, school_hours_end, total_fees_min, total_fees_max, has_transport, annual_tuition_fees_min, student_count),
        school_curricula(curriculum),
        admission_windows(status, opens_at, closes_at, academic_year, is_mid_year),
        reviews(rating_overall)
      `)
      .eq("slug", slug)
      .single();

    if (error || !school) {
      return NextResponse.json(
        { success: false, error: { code: "SCHOOL_NOT_FOUND", message: "School not found" } },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { reviews, ...rest } = school as typeof school & { reviews?: { rating_overall: number | null }[] | null };
    const list = reviews ?? [];
    const avgRating = list.length
      ? list.reduce((sum, r) => sum + (r.rating_overall ?? 0), 0) / list.length
      : null;

    return NextResponse.json(
      { success: true, data: { ...rest, avg_rating: avgRating, review_count: list.length } },
      { headers: { "Cache-Control": CACHE_CONTROL } }
    );
  } catch (error) {
    console.error("School detail API error:", error);
    return NextResponse.json(
      { success: false, error: { code: "FETCH_ERROR", message: "Failed to fetch school" } },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
