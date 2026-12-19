/* Pure helpers for new-van offers (formatting + grouping): no server imports, so client components (components/ui.tsx) and node tests can use it. */

import type { Listing } from "./types";
import { slugify } from "./slug.ts";

export interface NewVanGroup { make: string; slug: string; offers: number; units: number; inStock: number; fromMonthly: number | null }
export interface NewVanModelGroup extends NewVanGroup { model: string; makeSlug: string }

const units = (l: Listing) => l.new_van?.stock_count ?? 0;
const min = (a: number | null, b: number | null) => (a == null ? b : b == null ? a : Math.min(a, b));

export function groupMakes(vans: Listing[]): NewVanGroup[] {
  const m = new Map<string, NewVanGroup>();
  for (const l of vans) {
    const slug = slugify(l.make);
    const g = m.get(slug) ?? { make: l.make, slug, offers: 0, units: 0, inStock: 0, fromMonthly: null };
    g.offers += 1; g.units += units(l); g.inStock += l.new_van?.availability === "in_stock" ? 1 : 0;
    g.fromMonthly = min(g.fromMonthly, l.new_van?.lease_monthly_price ?? null);
    m.set(slug, g);
  }
  return [...m.values()].sort((a, b) => b.offers - a.offers || a.make.localeCompare(b.make));
}

export function groupModels(vans: Listing[], makeSlug: string): NewVanModelGroup[] {
  const m = new Map<string, NewVanModelGroup>();
  for (const l of vans.filter((x) => slugify(x.make) === makeSlug)) {
    const slug = slugify(l.model);
    const g = m.get(slug) ?? { make: l.make, makeSlug, model: l.model, slug, offers: 0, units: 0, inStock: 0, fromMonthly: null };
    g.offers += 1; g.units += units(l); g.inStock += l.new_van?.availability === "in_stock" ? 1 : 0;
    g.fromMonthly = min(g.fromMonthly, l.new_van?.lease_monthly_price ?? null);
    m.set(slug, g);
  }
  return [...m.values()].sort((a, b) => b.offers - a.offers || a.model.localeCompare(b.model));
}

export const newVansPath = (makeSlug?: string, modelSlug?: string) => `/new-vans${makeSlug ? `/${makeSlug}${modelSlug ? `/${modelSlug}` : ""}` : ""}`;


/** "From £436.52/month": the exact figure Dealski states (pence kept, so it is the same number swissvans.com and contracthire.tv show), or "Call for price" when Dealski has no exact price. Never a rounded or invented figure. */
export function formatMonthly(v: number | null): string {
  return v == null ? "Call for price" : `From £${v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/month`;
}

export const LEASE_DISCLOSURE = "Monthly contract hire price, excluding VAT, on the term, mileage and initial rental stated for each van, subject to status, a written quote and the agreement terms. Call for price where none is shown. No cash price is advertised for new vans. Vans are supplied by Swiss Vans.";

export function availabilityLabel(l: { new_van?: { availability: string; stock_count: number } }): string {
  const n = l.new_van?.stock_count ?? 0;
  return l.new_van?.availability === "in_stock" ? (n > 1 ? `${n} in stock` : "In stock") : "On order";
}

/**
 * SEO for a new-van LISTING page (the hub, make and model pages stay indexed: they are new content with no swissvans.com equivalent).
 * A listing whose same van already has a swissvans.com page canonicalises to it (cross-domain canonical: that page is the one to rank; this one stays reachable for users).
 * With no such page it keeps a self canonical, unless it is a near-duplicate of another offer (same make, model and spec; only the stock/colour differs), which is noindex,follow.
 */
export function newVanSeo(l: Listing, all: Listing[], selfPath: string, resolved?: string | null): { canonical: string; noindex: boolean } {
  // `resolved` is the stored swissvans.com URL after following its redirects (resolve-swiss-url.ts): null = it no longer leads to this van's page. Left out, the stored URL is used as it is.
  const stored = l.new_van?.source_url?.startsWith("https://www.swissvans.com/") ? l.new_van.source_url : null;
  const equivalent = resolved === undefined ? stored : stored ? resolved : null;
  if (equivalent) return { canonical: equivalent, noindex: false };
  const key = (x: Listing) => `${slugify(x.make)}|${slugify(x.model)}|${slugify(x.derivative ?? "")}`;
  const dup = all.some((x) => x.id !== l.id && key(x) === key(l) && x.id < l.id);
  return { canonical: selfPath, noindex: dup };
}

/** schema.org availability for an offer: in stock, or orderable (not yet in stock). */
export const newVanAvailabilityLd = (a: "in_stock" | "on_order") => (a === "in_stock" ? "https://schema.org/InStock" : "https://schema.org/BackOrder");

/** The Swiss Vans catalogue spells a few makes two ways ("VW" and "Volkswagen", "Mercedes" and "Mercedes-Benz"): one make, so one hub with its true combined stock. Display layer only: the source rows are not changed. */
const MAKE_CANONICAL: Record<string, string> = { vw: "Volkswagen", volkswagen: "Volkswagen", mercedes: "Mercedes-Benz", "mercedes-benz": "Mercedes-Benz", "mercedes benz": "Mercedes-Benz" };
export const canonicalNewVanMake = (make: string): string => MAKE_CANONICAL[make.trim().toLowerCase()] ?? make;
