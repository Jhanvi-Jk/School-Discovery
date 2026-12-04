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
