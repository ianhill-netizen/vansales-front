/**
 * The monthly price of a NEW van, from Dealski's Calculator 2 `best_basis` (the same engine, figure and basis label as swissvans.com and contracthire.tv).
 *
 * Server-side only. A new van here is a swissvans.com PRODUCT; Dealski maps the product to its CAP code on an exact, unambiguous match only and answers
 * GET {DEALSKI_PUBLIC_API}/api/public/products/best-price?tenant=swissvans&slugs=a,b  (public, no key, up to 100 slugs). Anything it cannot price exactly is
 * "Call for price" (a conversion, an ambiguous or unmapped product): the figure is null and nothing is invented, estimated or taken from the old swissvans.com V1 monthly.
 * The figure and label are shown exactly as Dealski states them (rule: 12 upfront first where published, 5k else 10k, cheapest term, cheaper source; floor applied once there, never here).
 *
 * Caching (ISR): the fetch uses the data cache with a revalidate window. Dealski answers a non-200 when the products read itself failed, and Next never stores a non-200, so a failed answer is never cached;
 * this module also THROWS on any failure (network, non-200, malformed body), so a page render fails and ISR keeps its last good copy instead of caching "Call for price" off an outage.
 * Never `cache: "no-store"` here: inside an ISR render that opts the route into dynamic rendering and 500s.
 */
const BASE = (process.env.DEALSKI_PUBLIC_API_URL || "https://api.dealski.co.uk").replace(/\/$/, "");
const CHUNK = 40;   // Dealski allows 100 refs but caps the slugs query at 6000 characters
const SLUG = /^[a-z0-9][a-z0-9-]{0,159}$/;

export interface BestPrice {
  /** £ per month ex VAT, exactly as Dealski states it. */
  monthly: number;
  /** "48 months · 5,000 miles · 12 upfront · factory order": the basis that figure is on. */
  basisDetail: string;
  /** The full line, "£436.52/mo ex VAT · 60 months · ...": what contracthire.tv shows for the same CAP. */
  basisLabel: string;
}

/** One answered item -> a price, or null for "Call for price". Anything not a clean found price is null. */
export function parseItem(it: unknown): BestPrice | null {
  if (!it || typeof it !== "object") return null;
  const o = it as Record<string, unknown>;
  const m = typeof o.monthly_ex_vat === "number" ? o.monthly_ex_vat : typeof o.monthly_ex_vat === "string" ? Number(o.monthly_ex_vat) : NaN;
  if (o.found !== true || !Number.isFinite(m) || m <= 0 || typeof o.basis_label !== "string" || typeof o.basis_detail !== "string" || !o.basis_label || !o.basis_detail) return null;
  return { monthly: Math.round(m * 100) / 100, basisDetail: o.basis_detail, basisLabel: o.basis_label };
}

/** A whole response body -> slug -> price|null. THROWS when the body is not the expected shape (never read as "no prices"). */
export function parseBody(body: unknown, asked: string[]): Map<string, BestPrice | null> {
  const items = (body as { items?: unknown } | null)?.items;
  if (!Array.isArray(items)) throw new Error("Dealski best-price: unexpected response");
  const out = new Map<string, BestPrice | null>();
  for (const it of items) {
    const slug = (it as { ref?: { slug?: unknown } } | null)?.ref?.slug;
    if (typeof slug === "string") out.set(slug, parseItem(it));
  }
  for (const s of asked) if (!out.has(s)) throw new Error(`Dealski best-price: no answer for ${s}`);
  return out;
}

/** Prices for product slugs (de-duplicated, invalid slugs are simply "Call for price"). Throws on any failure. */
export async function fetchBestPrices(slugs: string[]): Promise<Map<string, BestPrice | null>> {
  const out = new Map<string, BestPrice | null>();
  const valid = [...new Set(slugs)].filter((s) => SLUG.test(s));
  for (const s of new Set(slugs)) if (!SLUG.test(s)) out.set(s, null);
  const chunks: string[][] = [];
  for (let i = 0; i < valid.length; i += CHUNK) chunks.push(valid.slice(i, i + CHUNK));
  const answers = await Promise.all(chunks.map(async (chunk) => {
    const res = await fetch(`${BASE}/api/public/products/best-price?tenant=swissvans&slugs=${chunk.join(",")}`, {
      headers: { Accept: "application/json" }, next: { revalidate: 300, tags: ["vansales-new-price"] }, signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Dealski best-price answered HTTP ${res.status}`);
    return parseBody(await res.json(), chunk);
  }));
  for (const a of answers) for (const [k, v] of a) out.set(k, v);
  return out;
}

/** The swissvans.com product slug from a new van's source_url, or null. */
export function productSlug(sourceUrl: string | null | undefined): string | null {
  const m = /^https:\/\/www\.swissvans\.com\/product\/([a-z0-9-]{1,160})\/?$/.exec(sourceUrl ?? "");
  return m ? m[1] : null;
}
