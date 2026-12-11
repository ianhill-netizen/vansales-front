import Link from "next/link";
import { filterQuery, hasNarrowing, type NewVanFilters, type Option } from "@/lib/listings/new-van-search";
import { newVansPath } from "@/lib/listings/new-van-format";

const sel = "w-full rounded-[var(--radius-md)] border border-border bg-white px-2.5 py-2 text-[length:var(--text-sm)] text-ink-900";
const lab = "block text-[length:var(--text-xs)] font-semibold uppercase tracking-wide text-ink-500";
const CAPS = [300, 400, 500, 600, 800, 1000, 1500];

/** The new-van search form: a plain GET form (works without JavaScript, every result is a shareable URL), the same fields as the used /vans search that make sense here (make, model, body type, price, availability, sort). */
export function NewVanSearch({ filters, options, total }: { filters: NewVanFilters; options: { makes: Option[]; models: Option[]; bodies: Option[] }; total: number }) {
  return (
    <form method="get" action={newVansPath()} className="mt-8 rounded-[var(--radius-lg)] border border-border bg-white p-4 shadow-[var(--shadow-sm)]" role="search" aria-label="Search new vans">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label><span className={lab}>Make</span>
          <select name="make" defaultValue={filters.make ?? ""} className={sel}><option value="">All makes</option>{options.makes.map((o) => <option key={o.value} value={o.value}>{o.label} ({o.count})</option>)}</select></label>
        <label><span className={lab}>Model</span>
          <select name="model" defaultValue={filters.model ?? ""} className={sel}><option value="">All models</option>{options.models.map((o) => <option key={o.value} value={o.value}>{o.label} ({o.count})</option>)}</select></label>
        <label><span className={lab}>Body type</span>
          <select name="body" defaultValue={filters.body ?? ""} className={sel}><option value="">Any body type</option>{options.bodies.map((o) => <option key={o.value} value={o.value}>{o.label} ({o.count})</option>)}</select></label>
        <label><span className={lab}>Max monthly (ex VAT)</span>
          <select name="maxMonthly" defaultValue={filters.maxMonthly ? String(filters.maxMonthly) : ""} className={sel}><option value="">Any price</option>{CAPS.map((c) => <option key={c} value={c}>Up to £{c.toLocaleString("en-GB")}/month</option>)}</select></label>
        <label><span className={lab}>Availability</span>
          <select name="availability" defaultValue={filters.availability ?? ""} className={sel}><option value="">In stock and on order</option><option value="in_stock">In stock</option><option value="on_order">On order</option></select></label>
        <label><span className={lab}>Sort</span>
          <select name="sort" defaultValue={filters.sort} className={sel}><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="stock">Most in stock</option></select></label>
        <div className="flex items-end gap-3 sm:col-span-2">
          <button className="rounded-[var(--radius-md)] bg-brand-600 px-5 py-2 font-semibold text-white hover:bg-brand-700">Search {total.toLocaleString("en-GB")} new {total === 1 ? "van" : "vans"}</button>
          {(hasNarrowing(filters) || filters.sort !== "price-asc") && <Link href={newVansPath()} className="text-[length:var(--text-sm)] font-semibold text-ink-600 underline">Clear</Link>}
        </div>
      </div>
    </form>
  );
}

export function Pager({ filters, page, pages }: { filters: NewVanFilters; page: number; pages: number }) {
  if (pages <= 1) return null;
  const href = (p: number) => `${newVansPath()}${filterQuery(filters, { page: p })}`;
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4 text-[length:var(--text-sm)] font-semibold">
      {page > 1 ? <Link href={href(page - 1)} rel="prev" className="underline">← Previous</Link> : <span className="text-ink-400">← Previous</span>}
      <span className="text-ink-600">Page {page} of {pages}</span>
      {page < pages ? <Link href={href(page + 1)} rel="next" className="underline">Next →</Link> : <span className="text-ink-400">Next →</span>}
    </nav>
  );
}
