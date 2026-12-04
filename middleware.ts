import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cityFromSlug, hubRedirectTarget } from "@/lib/cities";

// Routes that require a signed-in user. /manage shows its own landing page to visitors
// (explaining the school portal) instead of bouncing them to the login form.
const PROTECTED_ROUTES = ["/dashboard", "/admin"];

/** Permanent redirects that depend on query params (next.config redirects can't rewrite them). */
function legacyRedirect(request: NextRequest): URL | null {
  const { pathname, searchParams } = request.nextUrl;

  // /schools/bengaluru?curriculum=ib → /schools/bengaluru/ib (other filters → /schools?city=…)
  const hub = pathname.match(/^\/schools\/([a-z-]+)\/?$/i);
  if (hub && cityFromSlug(hub[1])) {
    const target = hubRedirectTarget(hub[1], searchParams);
    if (target) return new URL(target, request.url);
  }

  // One spelling for the state board in URLs: state-board (never state_board)
  if (pathname === "/schools" && searchParams.getAll("curriculum").some((v) => v.includes("_"))) {
    const url = request.nextUrl.clone();
    const values = searchParams.getAll("curriculum").map((v) => v.replace(/_/g, "-"));
    url.searchParams.delete("curriculum");
    values.forEach((v) => url.searchParams.append("curriculum", v));
    return url;
  }
  return null;
}

export async function middleware(request: NextRequest) {
  const redirectTo = legacyRedirect(request);
  if (redirectTo) return NextResponse.redirect(redirectTo, 301);

  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED_ROUTES.some((r) => path === r || path.startsWith(`${r}/`));
  // Listing redirects don't read the session. Only pages that call getUser() need a refresh,
  // and anonymous requests skip the Supabase client entirely.
  const readsSession = isProtected || path === "/manage" || path.startsWith("/manage/") || path === "/schools/claim";
  if (!readsSession) return NextResponse.next();
  const hasSession = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!isProtected && !hasSession) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  if (!isProtected) {
    await supabase.auth.getUser();
    return response;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  return response;
}

// Query keys stay in lockstep with LISTING_FILTER_PARAMS in lib/cities.ts.
// School profiles, area pages and the rest of the site are not matched: they don't redirect or read the session.
export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/admin",
    "/admin/:path*",
    "/manage",
    "/manage/:path*",
    "/schools/claim",
    { source: "/schools", has: [{ type: "query", key: "curriculum" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "curriculum" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "gender" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "type" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "area" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "grade" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "fees_min" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "fees_max" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "q" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "admissions_open" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "mid_year" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "transport" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "has_transport" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "sport" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "extracurricular" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "language" }] },
    { source: "/schools/:slug", has: [{ type: "query", key: "sort" }] },
  ],
};
