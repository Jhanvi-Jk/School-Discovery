// Server-rendered guide under the /schools explorer: crawlable links to every live city,
// board and busiest neighbourhood, plus a short, factual "how this works" and FAQ. It gives
// the page a stable text identity whatever city the interactive explorer opens on.
import Link from "next/link";
import { loadCatalog } from "@/lib/schools/catalog";
import { areaStats } from "@/lib/schools/core";
import { BOARD_SLUGS, boardSlugFromDb } from "@/lib/cities";
import { formatCount, type CityStat } from "@/lib/siteStats";

export const EXPLORE_FAQS: { q: string; a: string }[] = [
  {
    q: "What should parents compare between schools?",
    a: "Start with the board (CBSE, ICSE, IB, IGCSE or State Board), the grades offered, total annual fees, distance from home and whether admissions are open for the year you need. Then look at class size, facilities, transport and parent reviews.",
  },
  {
    q: "Where do the fees come from?",
    a: "From the school's own website, prospectus and admission notices, public school directories, profiles that schools claim and update themselves, and corrections from parents and schools. Where we cannot find a fee, the profile says so instead of guessing. Fees change every year, so always confirm the full fee schedule with the school before you apply.",
  },
  {
    q: "What does \"Verified\" mean?",
    a: "A profile gets the Verified badge only when a member of our team has checked its key facts against the school's official sources and its completeness score is at least 70. Every other profile shows its completeness score instead. Schools can't buy a badge or a ranking.",
  },
  {
    q: "How often is school information updated?",
    a: "A profile changes when a school publishes new fees or admission dates, when a school updates its claimed profile, or when a parent or school sends a correction. Admission status is worked out from the dates of each admission window, so it changes on its own when a window opens or closes.",
  },
];

export async function ExploreGuide({ liveCities }: { liveCities: CityStat[] }) {
  if (liveCities.length === 0) return null;
  const catalog = await loadCatalog().catch(() => []);

  const cities = liveCities.map((c) => {
    const schools = catalog.filter((s) => s.city.toLowerCase() === c.dbName.toLowerCase());
    const boardCounts: Record<string, number> = {};
    schools.forEach((s) => s.curricula.forEach((b) => { boardCounts[b] = (boardCounts[b] || 0) + 1; }));
    const boards = Object.entries(boardCounts)
      .map(([db, n]) => ({ slug: boardSlugFromDb(db), n }))
      .filter((b) => BOARD_SLUGS[b.slug])
      .sort((a, b) => b.n - a.n);
    return { city: c, boards, areas: areaStats(schools).slice(0, 8) };
  });

  const linkStyle = { color: "var(--brown-dark)", fontWeight: 600 } as const;

  return (
    <section aria-labelledby="explore-guide" style={{ background: "var(--beige-300)", padding: "40px 20px" }}>
      <div className="content-card prose" style={{ maxWidth: 960, margin: "0 auto" }}>
        <h2 id="explore-guide" style={{ marginTop: 0 }}>Browse schools by city</h2>
        <ul>
          {liveCities.map((c) => (
            <li key={c.slug}>
              <Link href={`/schools/${c.slug}`} style={linkStyle}>Schools in {c.label}</Link> — {formatCount(c.count)} schools listed
            </li>
          ))}
        </ul>

        <h2>Browse by curriculum</h2>
        {cities.map(({ city, boards }) => boards.length > 0 && (
          <p key={city.slug}>
            <strong>{city.label}:</strong>{" "}
            {boards.map((b, i) => (
              <span key={b.slug}>
                {i > 0 && " · "}
                <Link href={`/schools/${city.slug}/${b.slug}`} style={linkStyle}>{BOARD_SLUGS[b.slug].label} ({b.n})</Link>
              </span>
            ))}
          </p>
        ))}

        <h2>Popular neighbourhoods</h2>
        {cities.map(({ city, areas }) => areas.length > 0 && (
          <p key={city.slug}>
            <strong>{city.label}:</strong>{" "}
            {areas.map((a, i) => (
              <span key={a.slug}>
                {i > 0 && " · "}
                <Link href={`/schools/${city.slug}/${a.slug}`} style={linkStyle}>{a.name} ({a.count})</Link>
              </span>
            ))}
          </p>
        ))}

        <h2>How SchoolFind360 helps parents</h2>
        <p>
          SchoolFind360 is an independent school discovery and comparison platform. Every profile shows the
          curriculum, grades, annual fees, facilities, admission status and the sources the data comes from,
          with a completeness score so you can see what we have confirmed. You can shortlist schools, compare
          up to four side by side, and set an alert for when admissions open.{" "}
          <Link href="/how-we-verify" style={linkStyle}>How we verify school data</Link>.
        </p>

        <h2>Frequently asked questions</h2>
        {EXPLORE_FAQS.map((f) => (
          <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>
        ))}
      </div>
    </section>
  );
}
