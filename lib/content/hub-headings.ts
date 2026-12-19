/** Pure heading fix for the make hub pages (no imports, so it is unit-testable). Used by lib/content/make-hubs.ts. */
const stripTags = (h: string) => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

/** What a section is about, from its h2, for qualifying a sub-heading that repeats. null when the h2 says nothing we can name. */
function sectionQualifier(h2Text: string): string | null {
  if (/fault|issue|problem|vulnerab|weak/i.test(h2Text)) return "common faults";
  if (/inspect|checklist|check\b/i.test(h2Text)) return "what to check";
  if (/buy|who /i.test(h2Text)) return "who buys it";
  return null;
}

/**
 * The writer sometimes reuses a bare model name as the sub-heading in two sections (the model overview, then its known faults), which gives the page two identical h3s.
 * The second and later repeat gets a qualifier from the h2 it sits under ("Freelander 2 Commercial: common faults"). A repeat under an h2 we cannot name is left alone. The stored content is not changed.
 */
export function qualifyRepeatedSubheadings(html: string): string {
  const seen = new Set<string>();
  let h2 = "";
  return html.replace(/<(h2|h3)>([\s\S]*?)<\/\1>/g, (whole, tag: string, inner: string) => {
    const text = stripTags(inner);
    if (tag === "h2") { h2 = text; return whole; }
    const key = text.toLowerCase();
    if (!seen.has(key)) { seen.add(key); return whole; }
    const q = sectionQualifier(h2);
    if (!q) return whole;
    const next = `${text}: ${q}`;
    seen.add(next.toLowerCase());
    return `<h3>${next.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</h3>`;
  });
}

