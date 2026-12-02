// /llms.txt — a plain index of the site for AI agents (https://llmstxt.org). It is not a
// ranking factor; it only points agents at the pages that hold the facts. Built from the
// same live-city data as the sitemap, so every link here resolves.
import { getSiteStats, liveCityNames, formatCount } from "@/lib/siteStats";
import { SITE_URL } from "@/lib/site";
import { POSTS } from "@/lib/blog/posts";

export const revalidate = 3600;

export async function GET() {
  const stats = await getSiteStats();
  const cities = stats.liveCities;
  const lines = [
    "# SchoolFind360",
    "",
    `> SchoolFind360 is an independent school discovery and comparison platform for parents in India. It lists ${stats.total > 0 ? `${formatCount(stats.total)} schools in ${liveCityNames(stats)}` : "schools across India"} with curriculum, grades, annual fees, facilities, admission status and the sources of each fact. Every profile shows a data completeness score; schools can't buy ranking.`,
    "",
    "Fees and admission dates change every year: confirm them with the school. Admission status is worked out from the dates of each admission window, and each window shows its academic year.",
    "",
    "## Find schools",
    `- [Explore and filter all schools](${SITE_URL}/schools): search by city, area, board, grade and fees`,
    ...cities.map((c) => `- [Schools in ${c.label}](${SITE_URL}/schools/${c.slug}): ${formatCount(c.count)} schools, by neighbourhood and board`),
    `- [School matching quiz](${SITE_URL}/quiz): short questionnaire that suggests schools`,
    `- [Admission calendar](${SITE_URL}/admission-calendar): admission windows we track`,
    "",
    "## School profiles",
    `Each school has one profile at ${SITE_URL}/schools/{school-slug} with name, campus, address, board, grades, annual fees (with academic year), student-teacher ratio, facilities, admission windows, official website, sources and profile completeness. The full list is in the sitemap: ${SITE_URL}/sitemap.xml`,
    "",
    "## About the data",
    `- [How we verify school data](${SITE_URL}/how-we-verify): sources, completeness score, Verified badge, admission status rules, moderation`,
    `- [About SchoolFind360](${SITE_URL}/about)`,
    `- [Report wrong data](${SITE_URL}/report)`,
    "",
    "## Guides",
    `- [All guides](${SITE_URL}/blog)`,
    ...POSTS.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug})`),
    `- [School age calculator](${SITE_URL}/tools/age-calculator)`,
    `- [Admission documents checklist](${SITE_URL}/tools/documents-checklist)`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  });
}
