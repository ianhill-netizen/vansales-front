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


/** "From £449/month" (whole pounds, no VAT claim: the lease price is what swissvans.com advertises). */
export function formatMonthly(v: number | null): string {
  return v == null ? "Ask for a quote" : `From £${Math.round(v).toLocaleString("en-GB")}/month`;
}

export const LEASE_DISCLOSURE = "Monthly lease price, excluding VAT, subject to status, a written quote and the lease terms. No cash price is advertised for new vans. Vans are supplied by Swiss Vans.";

export function availabilityLabel(l: { new_van?: { availability: string; stock_count: number } }): string {
  const n = l.new_van?.stock_count ?? 0;
  return l.new_van?.availability === "in_stock" ? (n > 1 ? `${n} in stock` : "In stock") : "On order";
}
