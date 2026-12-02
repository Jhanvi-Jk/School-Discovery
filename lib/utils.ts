import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFees(amount: number | null): string {
  if (!amount) return "N/A";
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

export function formatFeesRange(min: number | null, max: number | null): string {
  if (!min && !max) return "Fees N/A";
  if (!max) return formatFees(min);
  if (!min) return formatFees(max);
  const lo = formatFees(min), hi = formatFees(max);
  // "₹1.1L – ₹1.1L" reads like a bug: collapse when both ends round to the same figure
  return lo === hi ? lo : `${lo} – ${hi}`;
}

export function formatRating(rating: number | null): string {
  if (!rating) return "–";
  return rating.toFixed(1);
}

export function getRatingColor(rating: number | null): string {
  if (!rating) return "text-gray-400";
  if (rating >= 4.5) return "text-green-600";
  if (rating >= 4.0) return "text-green-500";
  if (rating >= 3.5) return "text-yellow-500";
  if (rating >= 3.0) return "text-orange-500";
  return "text-red-500";
}

export function formatSchoolHours(start: string | null, end: string | null): string {
  if (!start || !end) return "Hours N/A";
  const fmt = (t: string) => {
    const [h, m] = t.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${m} ${ampm}`;
  };
  return `${fmt(start)} – ${fmt(end)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getVerificationBadge(verified: boolean | null): {
  label: string;
  color: string;
  verified: boolean;
} {
  return verified
    ? { label: "Verified", color: "bg-green-100 text-green-700", verified: true }
    : { label: "Unverified", color: "bg-gray-100 text-gray-500", verified: false };
}

/**
 * Plain-language fee summary for city and board FAQs, with the method stated:
 * "Of the 312 schools that publish fees, the lowest annual fee is ₹2K, the highest ₹10.0L,
 * and the median is about ₹85K (half charge less, half more). Each school counts once, at
 * its lowest published annual fee."
 */
export function feeSummarySentence(lowestFees: number[], scope: string): string | null {
  const fees = lowestFees.filter((f) => Number.isFinite(f) && f > 0).sort((a, b) => a - b);
  if (fees.length === 0) return null;
  const mid = Math.floor(fees.length / 2);
  const median = fees.length % 2 ? fees[mid] : Math.round((fees[mid - 1] + fees[mid]) / 2);
  const n = fees.length;
  return `Of the ${n} ${scope} school${n === 1 ? "" : "s"} that publish fees on SchoolFind360, the lowest annual fee is ${formatFees(fees[0])}, the highest is ${formatFees(fees[n - 1])}, and the median is about ${formatFees(median)} (half of these schools charge less, half charge more). Each school counts once, at its lowest published annual fee for the most recent year we hold.`;
}
