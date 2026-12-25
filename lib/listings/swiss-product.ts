import { sanitizeGuideHtml } from "../content/sanitize.ts";

/**
 * The swissvans.com product behind a new-van offer (swissvans-backend `GET /api/product/{slug}`, the same source swissvans.com's own /product page and lease calculator read).
 * Server-side only. The offer's slug is the last segment of its swissvans.com URL (new_van.source_url), which the importer built from the product slug.
 */
const BASE = (process.env.SWISSVANS_API_URL || "https://app.swissvans.com/api").replace(/\/$/, "");

export const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,199}$/;

export function productSlugFromUrl(sourceUrl: string | null | undefined): string | null {
  const m = /^https:\/\/www\.swissvans\.com\/product\/([a-z0-9-]{1,200})\/?$/.exec(sourceUrl ?? "");
  return m ? m[1] : null;
}

export interface SwissProduct { descriptionHtml: string | null; specs: { label: string; value: string }[]; reviewCount: number; rating: number | null; balloonAvailable: boolean }

/** The CMS writes its internal links root-relative ("/vw-t7"), which only mean something on swissvans.com: on vansales.com they 404. Point them at the site the copy came from. */
export function absolutiseSwissLinks(html: string): string {
  return html.replace(/(\shref\s*=\s*["'])\/(?!\/)/gi, "$1https://www.swissvans.com/");
}

/** No links between Ian's own sites (2026-12-25): an anchor to one of them keeps its words and loses the link. */
export function unlinkOwnSites(html: string): string {
  return html.replace(/<a\b[^>]*\bhref\s*=\s*["'](?:https?:)?\/\/(?:[\w-]+\.)*(?:swissvans\.com|contracthire\.tv|dealski\.co\.uk|autosecuretechnologies\.com)(?=[/"'?#:])[^>]*>([\s\S]*?)<\/a>/gi, "$1");
}

/** The site's own internal-link paragraphs (data-silo) are swissvans.com navigation, not product copy: dropped, and what is left is sanitised. */
export function cleanDescription(html: string | null | undefined): string | null {
  if (!html) return null;
  const noSilo = html.replace(/<p[^>]*data-silo[^>]*>[\s\S]*?<\/p>/gi, "");
  const clean = unlinkOwnSites(sanitizeGuideHtml(absolutiseSwissLinks(noSilo))).trim();
  return clean.replace(/<[^>]*>/g, "").trim().length >= 40 ? clean : null;   // a one-line title repeat is not a description
}

/** Specifications come in whatever shape the CMS stored: a list of {label|name|title, value|description} rows, or a {label: value} map. Anything else is not shown. */
export function parseSpecs(raw: unknown): { label: string; value: string }[] {
  const out: { label: string; value: string }[] = [];
  const add = (l: unknown, v: unknown) => {
    const label = typeof l === "string" ? l.trim() : "";
    const value = typeof v === "string" || typeof v === "number" ? String(v).replace(/<[^>]*>/g, "").trim() : "";
    if (label && value) out.push({ label: label.slice(0, 80), value: value.slice(0, 200) });
  };
  if (Array.isArray(raw)) {
    for (const r of raw) {
      if (r && typeof r === "object") { const o = r as Record<string, unknown>; add(o.label ?? o.name ?? o.title ?? o.key, o.value ?? o.description ?? o.text); }
    }
  } else if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw)) add(k, v);
  }
  return out.slice(0, 40);
}

export async function fetchSwissProduct(slug: string): Promise<SwissProduct | null> {
  if (!SLUG_RE.test(slug)) return null;
  try {
    const res = await fetch(`${BASE}/product/${slug}`, { headers: { Accept: "application/json" }, next: { revalidate: 3600, tags: ["swiss-product"] }, signal: AbortSignal.timeout(6_000) });
    if (!res.ok) return null;
    const d = (await res.json())?.data;
    if (!d || typeof d !== "object") return null;
    const reviews = Array.isArray(d.reviews) ? d.reviews : [];
    const ratings = reviews.map((r: { rating?: unknown }) => Number(r?.rating)).filter((n: number) => Number.isFinite(n) && n > 0);
    return {
      descriptionHtml: cleanDescription(typeof d.description === "string" ? d.description : null),
      specs: parseSpecs(d.specifications),
      reviewCount: ratings.length,
      rating: ratings.length ? Math.round((ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length) * 10) / 10 : null,
      balloonAvailable: d.balloon_percent != null,
    };
  } catch {
    return null;   // the page renders without the extra content; never fails on it
  }
}
