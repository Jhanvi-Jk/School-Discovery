/**
 * JSON for an inline <script type="application/ld+json">. JSON.stringify alone is not safe
 * there: a school description or review containing "</script>" would end the script tag and
 * let the rest run as HTML. Escaping <, > and & (and the two JS line separators) keeps the
 * JSON identical for parsers while making it impossible to break out of the tag.
 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
