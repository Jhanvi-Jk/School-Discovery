import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ReviewsClient } from "@/components/reviews/ReviewsClient";
import { loadCatalog } from "@/lib/schools/catalog";
import { SITE_URL } from "@/lib/site";

// From the cached catalogue (listed schools only). A database outage throws (error page)
// instead of answering "not found" for a school that exists.
async function getSchool(slug: string) {
  const catalog = await loadCatalog();
  return catalog.find((s) => s.slug === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const school = await getSchool(slug);
  if (!school) return { title: { absolute: "School not found | SchoolFind360" }, robots: { index: false, follow: false } };
  const title = `${school.name} Reviews — Parent Ratings & Feedback`;
  return {
    title,
    description: `Read moderated parent reviews of ${school.name}${school.area ? `, ${school.area}` : ""} and share your own experience.`,
    alternates: { canonical: `${SITE_URL}/schools/${slug}/reviews` },
  };
}

export default async function ReviewsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const school = await getSchool(slug);
  if (!school) notFound();
  return (
    <>
      <Header />
      <ReviewsClient slug={slug} schoolName={school.name} />
      <Footer />
    </>
  );
}
