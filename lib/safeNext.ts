// Post-login redirect targets come from the URL, so only same-site paths are allowed
// ("//evil.com" and "/\evil.com" are treated by browsers as other origins).
export function safeNextPath(next: string | null | undefined, fallback = "/dashboard"): string {
  // Browsers drop tabs/newlines in URLs, so "/\t/evil.com" would become "//evil.com"
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\") || /[\u0000-\u001f\u007f]/.test(next)) return fallback;
  return next;
}
