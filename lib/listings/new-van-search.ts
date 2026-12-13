import type { Listing } from "./types";
import { slugify } from "./slug.ts";

/**
 * Search over the new-van offers (/new-vans), the same fields as Swiss Vans' /find-a-van search: manufacturer, several models, delivery timeframe, mileage, term, fleet size.
 * In find-a-van those last four price a lease; here the list has one headline monthly price per offer, so: delivery filters the list (in stock now / on order), and mileage, term and
 * fleet size are quote settings carried onto the van you open (they preset its calculator and go into the enquiry). Plus body type, max monthly, sort.
 * No location filter: every new van is Swiss Vans' single site. Pure: no server imports (the client search component uses it too).
 */
export const PAGE_SIZE = 24;
export type NewVanSort = "price-asc" | "price-desc" | "stock";
export type Delivery = "" | "in_stock" | "on_order";

/** The slim, serialisable shape the client search works on (a Listing is far too big to ship for ~340 offers). */
export interface OfferRow { id: string; slug: string; title: string; make: string; model: string; body: string; monthly: number | null; basis: string | null; availability: "in_stock" | "on_order"; stock: number; image: string; alt: string }

export function toOfferRow(l: Listing): OfferRow {
  return {
    id: l.id, slug: l.slug, title: [l.make, l.model, l.derivative].filter(Boolean).join(" ").trim(), make: l.make, model: l.model, body: l.van_spec.body_style || "",
    monthly: l.new_van?.lease_monthly_price ?? null, basis: l.new_van?.basis_detail ?? null, availability: l.new_van?.availability ?? "on_order", stock: l.new_van?.stock_count ?? 0,
    image: l.images[0]?.url ?? "", alt: l.images[0]?.alt ?? `${l.make} ${l.model}`,
  };
}

export const MILEAGES = [5000, 10000, 15000, 20000, 25000, 30000];
export const TERMS = [12, 24, 36, 48, 60];
export const MAX_FLEET = 20;

export interface NewVanFilters {
  make?: string; models: string[]; body?: string; delivery: Delivery; maxMonthly?: number; sort: NewVanSort; page: number;
  mileage?: number; term?: number; fleet: number;
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const slug = (v: string | undefined) => { const x = v?.trim().toLowerCase(); return x && /^[a-z0-9-]{1,80}$/.test(x) ? x : undefined; };

/** Query params -> filters; anything unrecognised or out of range is ignored (never an error). `model` is a comma list. */
export function parseNewVanFilters(sp: Record<string, string | string[] | undefined>): NewVanFilters {
  const max = Number(one(sp.maxMonthly));
  const sort = one(sp.sort);
  const page = Math.floor(Number(one(sp.page)));
  const mileage = Number(one(sp.mileage)), term = Number(one(sp.term)), fleet = Math.floor(Number(one(sp.fleet)));
  const d = one(sp.delivery) ?? one(sp.availability);
  return {
    make: slug(one(sp.make)),
    models: [...new Set((one(sp.model) ?? "").split(",").map((m) => slug(m)).filter((m): m is string => !!m))].slice(0, 10),
    body: slug(one(sp.body)),
    delivery: d === "in_stock" ? "in_stock" : d === "on_order" ? "on_order" : "",
    maxMonthly: Number.isFinite(max) && max >= 50 && max <= 5000 ? Math.round(max) : undefined,
    sort: sort === "price-desc" || sort === "stock" ? sort : "price-asc",
    page: Number.isFinite(page) && page >= 1 && page <= 100 ? page : 1,
    mileage: MILEAGES.includes(mileage) ? mileage : undefined,
    term: TERMS.includes(term) ? term : undefined,
    fleet: Number.isFinite(fleet) && fleet >= 1 && fleet <= MAX_FLEET ? fleet : 1,
  };
}

/** True when a filter that narrows the LIST is set (sort, page and the quote settings do not). */
export const hasNarrowing = (f: NewVanFilters) => !!(f.make || f.models.length || f.body || f.delivery || f.maxMonthly);

export function filterNewVans(rows: OfferRow[], f: NewVanFilters): OfferRow[] {
  const out = rows.filter((l) =>
    (!f.make || slugify(l.make) === f.make) && (f.models.length === 0 || f.models.includes(slugify(l.model))) && (!f.body || slugify(l.body) === f.body) &&
    (!f.delivery || l.availability === f.delivery) && (!f.maxMonthly || (l.monthly != null && l.monthly <= f.maxMonthly)));
  return out.sort((a, b) => {
    if (f.sort === "stock") return b.stock - a.stock;
    if (a.monthly == null || b.monthly == null) return a.monthly == null && b.monthly == null ? 0 : a.monthly == null ? 1 : -1;   // an unpriced offer sorts last both ways
    return f.sort === "price-desc" ? b.monthly - a.monthly : a.monthly - b.monthly;
  });
}

export function paginate<T>(items: T[], page: number, size = PAGE_SIZE): { items: T[]; page: number; pages: number; total: number } {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const p = Math.min(Math.max(1, page), pages);
  return { items: items.slice((p - 1) * size, p * size), page: p, pages, total: items.length };
}

export interface Option { value: string; label: string; count: number }
function tally(rows: OfferRow[], key: (l: OfferRow) => [string, string] | null): Option[] {
  const m = new Map<string, Option>();
  for (const l of rows) { const k = key(l); if (!k) continue; const o = m.get(k[0]) ?? { value: k[0], label: k[1], count: 0 }; o.count += 1; m.set(k[0], o); }
  return [...m.values()].sort((a, b) => a.label.localeCompare(b.label));
}
/** Dropdown options: models narrow to the chosen make (all makes' models, labelled with the make, when none is chosen). */
export function searchOptions(rows: OfferRow[], f: Pick<NewVanFilters, "make">) {
  return {
    makes: tally(rows, (l) => [slugify(l.make), l.make]),
    models: tally(f.make ? rows.filter((l) => slugify(l.make) === f.make) : rows, (l) => [slugify(l.model), f.make ? l.model : `${l.make} ${l.model}`]),
    bodies: tally(rows, (l) => (l.body ? [slugify(l.body), l.body] : null)),
  };
}

/** Query string for a filter set (defaults omitted). */
export function filterQuery(f: NewVanFilters, over: Partial<NewVanFilters> = {}): string {
  const g = { ...f, ...over };
  const q = new URLSearchParams();
  if (g.make) q.set("make", g.make); if (g.models.length) q.set("model", g.models.join(",")); if (g.body) q.set("body", g.body);
  if (g.delivery) q.set("delivery", g.delivery); if (g.maxMonthly) q.set("maxMonthly", String(g.maxMonthly));
  if (g.mileage) q.set("mileage", String(g.mileage)); if (g.term) q.set("term", String(g.term)); if (g.fleet > 1) q.set("fleet", String(g.fleet));
  if (g.sort !== "price-asc") q.set("sort", g.sort); if (g.page > 1) q.set("page", String(g.page));
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** The quote settings (mileage, term, fleet) as a query string for a listing link: they preset that van's calculator and enquiry. */
export function quoteQuery(f: Pick<NewVanFilters, "mileage" | "term" | "fleet">): string {
  const q = new URLSearchParams();
  if (f.mileage) q.set("mileage", String(f.mileage)); if (f.term) q.set("term", String(f.term)); if (f.fleet > 1) q.set("fleet", String(f.fleet));
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** Title / H1 patterns (keyword-led): hub "new van sales", make "... Vans for Sale", model "... for Sale". */
export const newVanTitles = {
  hub: () => ({ title: "New Van Sales UK | Vansales.com", h1: "New van sales UK: new vans from Swiss Vans" }),
  make: (make: string) => ({ title: `New ${make} Vans for Sale | Vansales`, h1: `New ${make} vans for sale` }),
  model: (make: string, model: string) => ({ title: `New ${make} ${model} for Sale | Vansales`, h1: `New ${make} ${model} for sale` }),
};
