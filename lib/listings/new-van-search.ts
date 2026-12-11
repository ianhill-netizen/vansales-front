import type { Listing } from "./types";
import { slugify } from "./slug.ts";

/**
 * Search over the new-van offers (the /new-vans pages): the same shape as the used /vans search (make, model, price, body type, sort, pages), run over the in-memory offer list.
 * There is NO location filter: every new van is supplied by Swiss Vans (one site), so a location would filter nothing.
 * Pure: no server imports.
 */
export const PAGE_SIZE = 24;
export type NewVanSort = "price-asc" | "price-desc" | "stock";

export interface NewVanFilters { make?: string; model?: string; body?: string; availability?: "in_stock" | "on_order"; maxMonthly?: number; sort: NewVanSort; page: number }

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Query params -> filters; anything unrecognised or out of range is ignored (never an error). */
export function parseNewVanFilters(sp: Record<string, string | string[] | undefined>): NewVanFilters {
  const s = (k: string) => { const v = one(sp[k])?.trim().toLowerCase(); return v && /^[a-z0-9-]{1,80}$/.test(v) ? v : undefined; };
  const max = Number(one(sp.maxMonthly));
  const sort = one(sp.sort);
  const page = Math.floor(Number(one(sp.page)));
  return {
    make: s("make"), model: s("model"), body: s("body"),
    availability: one(sp.availability) === "in_stock" ? "in_stock" : one(sp.availability) === "on_order" ? "on_order" : undefined,
    maxMonthly: Number.isFinite(max) && max >= 50 && max <= 5000 ? Math.round(max) : undefined,
    sort: sort === "price-desc" || sort === "stock" ? sort : "price-asc",
    page: Number.isFinite(page) && page >= 1 && page <= 100 ? page : 1,
  };
}

/** True when any narrowing filter (not sort or page) is set. */
export const hasNarrowing = (f: NewVanFilters) => !!(f.make || f.model || f.body || f.availability || f.maxMonthly);

export function filterNewVans(vans: Listing[], f: NewVanFilters): Listing[] {
  let out = vans.filter((l) =>
    (!f.make || slugify(l.make) === f.make) && (!f.model || slugify(l.model) === f.model) && (!f.body || slugify(l.van_spec.body_style) === f.body) &&
    (!f.availability || l.new_van?.availability === f.availability) &&
    (!f.maxMonthly || (l.new_van?.lease_monthly_price != null && l.new_van.lease_monthly_price <= f.maxMonthly)));
  const price = (l: Listing) => l.new_van?.lease_monthly_price ?? null;
  const cmp = (a: Listing, b: Listing) => {
    if (f.sort === "stock") return (b.new_van?.stock_count ?? 0) - (a.new_van?.stock_count ?? 0);
    const pa = price(a), pb = price(b);
    if (pa == null || pb == null) return pa == null && pb == null ? 0 : pa == null ? 1 : -1;   // an unpriced offer ("ask for a quote") sorts last both ways
    return f.sort === "price-desc" ? pb - pa : pa - pb;
  };
  out = [...out].sort(cmp);
  return out;
}

export function paginate<T>(items: T[], page: number, size = PAGE_SIZE): { items: T[]; page: number; pages: number; total: number } {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const p = Math.min(Math.max(1, page), pages);
  return { items: items.slice((p - 1) * size, p * size), page: p, pages, total: items.length };
}

export interface Option { value: string; label: string; count: number }
function tally(vans: Listing[], key: (l: Listing) => [string, string] | null): Option[] {
  const m = new Map<string, Option>();
  for (const l of vans) { const k = key(l); if (!k) continue; const o = m.get(k[0]) ?? { value: k[0], label: k[1], count: 0 }; o.count += 1; m.set(k[0], o); }
  return [...m.values()].sort((a, b) => a.label.localeCompare(b.label));
}
/** Dropdown options. Models narrow to the chosen make; each list is counted over the offers matching the OTHER filters' make only (simple and predictable). */
export function searchOptions(vans: Listing[], f: NewVanFilters) {
  return {
    makes: tally(vans, (l) => [slugify(l.make), l.make]),
    models: tally(f.make ? vans.filter((l) => slugify(l.make) === f.make) : vans, (l) => [slugify(l.model), f.make ? l.model : `${l.make} ${l.model}`]),
    bodies: tally(vans, (l) => (l.van_spec.body_style ? [slugify(l.van_spec.body_style), l.van_spec.body_style] : null)),
  };
}

/** Query string for a filter set (page omitted at 1, sort omitted at the default). */
export function filterQuery(f: NewVanFilters, over: Partial<NewVanFilters> = {}): string {
  const g = { ...f, ...over };
  const q = new URLSearchParams();
  if (g.make) q.set("make", g.make); if (g.model) q.set("model", g.model); if (g.body) q.set("body", g.body);
  if (g.availability) q.set("availability", g.availability); if (g.maxMonthly) q.set("maxMonthly", String(g.maxMonthly));
  if (g.sort !== "price-asc") q.set("sort", g.sort); if (g.page > 1) q.set("page", String(g.page));
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** Title / H1 patterns (keyword-led): hub "new van sales", make "... Vans for Sale", model "... for Sale". */
export const newVanTitles = {
  hub: () => ({ title: "New Van Sales UK | Vansales.com", h1: "New van sales UK: new vans from Swiss Vans" }),
  make: (make: string) => ({ title: `New ${make} Vans for Sale | Vansales`, h1: `New ${make} vans for sale` }),
  model: (make: string, model: string) => ({ title: `New ${make} ${model} for Sale | Vansales`, h1: `New ${make} ${model} for sale` }),
};
