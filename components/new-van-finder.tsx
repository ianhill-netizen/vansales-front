"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { NewVanOfferCard } from "@/components/new-van-card";
import { filterNewVans, filterQuery, hasNarrowing, MAX_FLEET, MILEAGES, PAGE_SIZE, quoteQuery, searchOptions, TERMS, type Delivery, type NewVanFilters, type NewVanSort, type OfferRow } from "@/lib/listings/new-van-search";
import { slugify } from "@/lib/listings/slug";

/**
 * The /new-vans search: the Swiss Vans /find-a-van search bar ported to this stock. Same pattern: field buttons (Manufacturer, Models with several picks, Delivery, Mileage, Term, Fleet size)
 * that open option panels, a Search button, and a chips bar where each chip's x removes that filter from the form and the results together. The search runs in the browser over the
 * slim offer list (no round trip) and the address bar follows it, so every search is a shareable URL. Mileage, term and fleet size are quote settings: they ride on the link to the van you open.
 */
type FieldKey = "make" | "model" | "delivery" | "mileage" | "term" | "fleet";
const DELIVERY_LABEL: Record<Exclude<Delivery, "">, string> = { in_stock: "In stock now", on_order: "On order" };
const CAPS = [300, 400, 500, 600, 800, 1000, 1500];
const box = "relative";
const fieldBtn = "flex w-full flex-col rounded-[var(--radius-md)] border border-border bg-white px-3 py-2 text-left hover:border-ink-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";
const lab = "text-[length:var(--text-2xs)] font-bold uppercase tracking-wider text-ink-400";
const pop = "absolute left-0 top-full z-30 mt-1 w-full min-w-[220px] rounded-[var(--radius-md)] border border-border bg-white p-2 shadow-[var(--shadow-lg)]";
const opt = (on: boolean) => `block w-full rounded-[var(--radius-sm)] px-3 py-2 text-left text-[length:var(--text-sm)] ${on ? "bg-brand-600 font-semibold text-white" : "text-ink-800 hover:bg-surface-2"}`;

export function NewVanFinder({ rows, initial }: { rows: OfferRow[]; initial: NewVanFilters }) {
  const [form, setForm] = useState<NewVanFilters>(initial);
  const [applied, setApplied] = useState<NewVanFilters>(initial);
  const [open, setOpen] = useState<FieldKey | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE * initial.page);
  const panel = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const down = (e: MouseEvent) => { if (panel.current && !panel.current.contains(e.target as Node)) setOpen(null); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, []);

  const options = useMemo(() => searchOptions(rows, form), [rows, form]);
  const results = useMemo(() => filterNewVans([...rows], applied), [rows, applied]);
  const patchForm = (p: Partial<NewVanFilters>) => setForm((f) => ({ ...f, ...p }));
  /** A chip's x: dropped from the form and the live results together. */
  const patchBoth = (p: Partial<NewVanFilters>) => { patchForm(p); commit({ ...applied, ...p }); };
  function commit(next: NewVanFilters) {
    setApplied(next); setLimit(PAGE_SIZE);
    window.history.replaceState(null, "", `${window.location.pathname}${filterQuery({ ...next, page: 1 })}`);
  }
  const search = (e?: React.FormEvent) => { e?.preventDefault(); commit({ ...form, sort: applied.sort }); setOpen(null); };

  const makeLabel = (slug?: string) => options.makes.find((m) => m.value === slug)?.label ?? slug ?? "";
  const modelLabel = (slug: string) => rows.find((r) => slugify(r.model) === slug)?.model ?? slug;
  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (applied.make) chips.push({ key: "make", label: makeLabel(applied.make), remove: () => patchBoth({ make: undefined, models: [] }) });
  applied.models.forEach((m) => chips.push({ key: `m-${m}`, label: modelLabel(m), remove: () => patchBoth({ models: applied.models.filter((x) => x !== m) }) }));
  if (applied.delivery) chips.push({ key: "d", label: DELIVERY_LABEL[applied.delivery], remove: () => patchBoth({ delivery: "" }) });
  if (applied.body) chips.push({ key: "b", label: options.bodies.find((b) => b.value === applied.body)?.label ?? applied.body, remove: () => patchBoth({ body: undefined }) });
  if (applied.maxMonthly) chips.push({ key: "p", label: `Up to £${applied.maxMonthly}/month`, remove: () => patchBoth({ maxMonthly: undefined }) });
  if (applied.mileage) chips.push({ key: "mi", label: `${applied.mileage.toLocaleString("en-GB")} miles a year`, remove: () => patchBoth({ mileage: undefined }) });
  if (applied.term) chips.push({ key: "t", label: `${applied.term} months`, remove: () => patchBoth({ term: undefined }) });
  if (applied.fleet > 1) chips.push({ key: "f", label: `${applied.fleet} vans`, remove: () => patchBoth({ fleet: 1 }) });

  const toggleField = (k: FieldKey) => setOpen((o) => (o === k ? null : k));
  const shown = results.slice(0, limit);
  const q = quoteQuery(applied);

  return (
    <div className="mt-8">
      <form ref={panel} onSubmit={search} role="search" aria-label="Search new vans" className="rounded-[var(--radius-lg)] border border-border bg-surface-2 p-3">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <div className={box}><button type="button" className={fieldBtn} aria-expanded={open === "make"} onClick={() => toggleField("make")}><span className={lab}>Manufacturer</span><span className="text-[length:var(--text-sm)] text-ink-900">{form.make ? makeLabel(form.make) : <span className="text-ink-400">Any make</span>}</span></button>
            {open === "make" && <div className={pop} role="listbox"><button type="button" className={opt(!form.make)} onClick={() => { patchForm({ make: undefined, models: [] }); setOpen(null); }}>Any make</button>
              {options.makes.map((m) => <button key={m.value} type="button" className={opt(form.make === m.value)} onClick={() => { patchForm({ make: m.value, models: [] }); setOpen("model"); }}>{m.label} <span className="opacity-60">({m.count})</span></button>)}</div>}</div>
          <div className={box}><button type="button" className={fieldBtn} aria-expanded={open === "model"} onClick={() => toggleField("model")}><span className={lab}>Models</span><span className="truncate text-[length:var(--text-sm)] text-ink-900">{form.models.length ? form.models.map(modelLabel).join(", ") : <span className="text-ink-400">Any model</span>}</span></button>
            {open === "model" && <div className={`${pop} max-h-72 overflow-y-auto`} role="listbox" aria-multiselectable>{options.models.map((m) => { const on = form.models.includes(m.value); return <button key={m.value} type="button" role="option" aria-selected={on} className={opt(on)} onClick={() => patchForm({ models: on ? form.models.filter((x) => x !== m.value) : [...form.models, m.value] })}>{on ? "✓ " : ""}{m.label} <span className="opacity-60">({m.count})</span></button>; })}</div>}</div>
          <div className={box}><button type="button" className={fieldBtn} aria-expanded={open === "delivery"} onClick={() => toggleField("delivery")}><span className={lab}>Delivery</span><span className="text-[length:var(--text-sm)] text-ink-900">{form.delivery ? DELIVERY_LABEL[form.delivery] : <span className="text-ink-400">Any time</span>}</span></button>
            {open === "delivery" && <div className={pop}>{(["", "in_stock", "on_order"] as Delivery[]).map((d) => <button key={d || "any"} type="button" className={opt(form.delivery === d)} onClick={() => { patchForm({ delivery: d }); setOpen(null); }}>{d ? DELIVERY_LABEL[d] : "Any time"}</button>)}</div>}</div>
          <div className={box}><button type="button" className={fieldBtn} aria-expanded={open === "mileage"} onClick={() => toggleField("mileage")}><span className={lab}>Mileage</span><span className="text-[length:var(--text-sm)] text-ink-900">{form.mileage ? `${form.mileage.toLocaleString("en-GB")} a year` : <span className="text-ink-400">Any</span>}</span></button>
            {open === "mileage" && <div className={pop}><button type="button" className={opt(!form.mileage)} onClick={() => { patchForm({ mileage: undefined }); setOpen(null); }}>Any</button>{MILEAGES.map((m) => <button key={m} type="button" className={opt(form.mileage === m)} onClick={() => { patchForm({ mileage: m }); setOpen(null); }}>{m.toLocaleString("en-GB")} miles a year</button>)}</div>}</div>
          <div className={box}><button type="button" className={fieldBtn} aria-expanded={open === "term"} onClick={() => toggleField("term")}><span className={lab}>Term</span><span className="text-[length:var(--text-sm)] text-ink-900">{form.term ? `${form.term} months` : <span className="text-ink-400">Any</span>}</span></button>
            {open === "term" && <div className={pop}><button type="button" className={opt(!form.term)} onClick={() => { patchForm({ term: undefined }); setOpen(null); }}>Any</button>{TERMS.map((t) => <button key={t} type="button" className={opt(form.term === t)} onClick={() => { patchForm({ term: t }); setOpen(null); }}>{t} months</button>)}</div>}</div>
          <div className={box}><button type="button" className={fieldBtn} aria-expanded={open === "fleet"} onClick={() => toggleField("fleet")}><span className={lab}>Fleet size</span><span className="text-[length:var(--text-sm)] text-ink-900">{form.fleet} {form.fleet === 1 ? "van" : "vans"}</span></button>
            {open === "fleet" && <div className={`${pop} flex items-center justify-between`}><button type="button" aria-label="Fewer vans" disabled={form.fleet <= 1} onClick={() => patchForm({ fleet: Math.max(1, form.fleet - 1) })} className="h-9 w-9 rounded-full border border-border text-lg disabled:opacity-40">−</button><span className="font-semibold">{form.fleet}</span><button type="button" aria-label="More vans" disabled={form.fleet >= MAX_FLEET} onClick={() => patchForm({ fleet: Math.min(MAX_FLEET, form.fleet + 1) })} className="h-9 w-9 rounded-full border border-border text-lg disabled:opacity-40">+</button></div>}</div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-[length:var(--text-sm)] text-ink-700">Max monthly
            <select value={form.maxMonthly ?? ""} onChange={(e) => patchForm({ maxMonthly: e.target.value ? Number(e.target.value) : undefined })} className="rounded-[var(--radius-md)] border border-border bg-white px-2 py-1.5"><option value="">Any (ex VAT)</option>{CAPS.map((c) => <option key={c} value={c}>£{c.toLocaleString("en-GB")}/month</option>)}</select></label>
          <label className="flex items-center gap-2 text-[length:var(--text-sm)] text-ink-700">Body
            <select value={form.body ?? ""} onChange={(e) => patchForm({ body: e.target.value || undefined })} className="rounded-[var(--radius-md)] border border-border bg-white px-2 py-1.5"><option value="">Any</option>{options.bodies.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}</select></label>
          <button className="ml-auto rounded-[var(--radius-md)] bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700">Search</button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2" aria-live="polite">
        <span className="text-[length:var(--text-sm)] font-semibold text-ink-700">{results.length} new {results.length === 1 ? "van" : "vans"}{hasNarrowing(applied) ? " match" : ""}</span>
        {chips.map((c) => <span key={c.key} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-[length:var(--text-sm)] text-ink-800">{c.label}<button type="button" aria-label={`Remove ${c.label}`} onClick={c.remove} className="text-ink-500 hover:text-ink-900">✕</button></span>)}
        <label className="ml-auto flex items-center gap-2 text-[length:var(--text-sm)] text-ink-700">Sort
          <select value={applied.sort} onChange={(e) => { const sort = e.target.value as NewVanSort; setForm((f) => ({ ...f, sort })); commit({ ...applied, sort }); }} className="rounded-[var(--radius-md)] border border-border bg-white px-2 py-1.5"><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="stock">Most in stock</option></select></label>
      </div>

      {shown.length === 0 ? (
        <p className="mt-6 rounded-[var(--radius-lg)] border border-border bg-surface-2 p-5 text-ink-700">No new vans match those filters. Try removing a chip above.</p>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((r, i) => <NewVanOfferCard key={r.id} row={r} href={`${r.slug.startsWith("/") ? r.slug : `/listing/${r.slug}`}${q}`} priority={i < 3} />)}</div>
      )}
      {results.length > limit && <div className="mt-6 text-center"><button type="button" onClick={() => setLimit((l) => l + PAGE_SIZE)} className="rounded-[var(--radius-md)] border border-border bg-white px-5 py-2.5 font-semibold text-ink-800 hover:border-ink-400">Show more ({results.length - limit} left)</button></div>}
    </div>
  );
}
