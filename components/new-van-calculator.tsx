"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FinanceDisclosureText } from "@/components/finance/finance-disclosure-text";

/**
 * The Finance Lease calculator for a new van: a port of swissvans.com's product-page calculator (src/components/Product/LeaseCalculator.tsx + FinanceResultBox), same inputs and same
 * quote source (swissvans-backend, through /api/new-van-pricing). Same gate too: a guest sees the headline blurred and gets the figures after "Show my payment", which sends the
 * buyer's details as an enquiry on this advert; the vansales API forwards it to Dealski as a Swiss Vans lead (the advert's dealer is wired to the swissvans tenant).
 * Volkswagen: 48 months at most (swissvans.com rule). All figures are + VAT (a business lease).
 */
const API = (process.env.NEXT_PUBLIC_VANSALES_API_URL || "https://api.vansales.com").replace(/\/$/, "");
const DEPOSITS = [1000, 2000, 3000, 4000, 5000];
const UNLOCK_KEY = "vs:new-van-payment-unlocked";
/** Read once from localStorage on the client (false on the server and in private mode). */
function useStoredUnlock(): boolean {
  return useSyncExternalStore(() => () => {}, () => { try { return localStorage.getItem(UNLOCK_KEY) === "1"; } catch { return false; } }, () => false);
}
const gbp = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n);
const gbp2 = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

interface Calc { vehicle_price: number; deposit_ex_vat: number; term: number; mileage: number; balloon_amount: number; monthly_inc_vat: number; balloon_available: boolean }

export function NewVanCalculator({ productSlug, listingId, title, make }: { productSlug: string; listingId: string; title: string; make: string }) {
  const vw = /volkswagen/i.test(make);
  const terms = [12, 24, 36, 48, 60].filter((t) => !vw || t <= 48);
  const [deposit, setDeposit] = useState(5000);
  const [depositText, setDepositText] = useState("5000");
  const [term, setTerm] = useState(Math.min(48, terms[terms.length - 1]));
  const [mileage, setMileage] = useState(10000);
  const [balloon, setBalloon] = useState<"yes" | "no">("no");
  // The latest answer, tagged with the settings it priced: "loading" is simply "the answer is for older settings", so no state is set synchronously inside the effect.
  const [res, setRes] = useState<{ key: string; calc: Calc | null; err: string | null } | null>(null);
  const key = `${productSlug}|${deposit}|${term}|${mileage}|${balloon}`;
  const loading = res?.key !== key;
  const calc = res?.calc ?? null;
  const err = res && res.key === key ? res.err : null;
  const [unlockedNow, setUnlocked] = useState(false);
  const storedUnlock = useStoredUnlock();
  const unlocked = unlockedNow || storedUnlock;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [fleet, setFleet] = useState(1);

  // Quote settings carried from the /new-vans search (?mileage=&term=&fleet=): applied once on arrival, only when they are values this calculator offers.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = new URLSearchParams(window.location.search);
      const m = Number(q.get("mileage")), tm = Number(q.get("term")), fl = Math.floor(Number(q.get("fleet")));
      if (m >= 5000 && m <= 30000 && m % 5000 === 0) setMileage(m);
      if (terms.includes(tm)) setTerm(tm);
      if (fl >= 2 && fl <= 20) setFleet(fl);
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  useEffect(() => {
    const ctl = new AbortController();
    const q = new URLSearchParams({ deposit: String(deposit), term: String(term), mileage: String(mileage), balloon });
    fetch(`/api/new-van-pricing/${productSlug}?${q}`, { signal: ctl.signal })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (r.status === 429) throw new Error("Too many requests: please pause and try again.");
        if (!r.ok || !j.status) throw new Error("Pricing unavailable: please call us.");
        setRes({ key, calc: j.calculation as Calc, err: null });
      })
      .catch((e: Error) => { if (e.name !== "AbortError") setRes({ key, calc: null, err: e.message }); });
    return () => ctl.abort();
  }, [key, productSlug, deposit, term, mileage, balloon]);

  const onDepositText = (v: string) => {
    setDepositText(v.replace(/[^\d]/g, ""));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { const n = Math.round(Number(v.replace(/[^\d]/g, ""))); if (Number.isFinite(n)) setDeposit(Math.min(n, 200000)); }, 300);
  };
  const chip = (on: boolean) => `rounded-[var(--radius-md)] border px-3 py-1.5 text-[length:var(--text-sm)] font-semibold transition-colors ${on ? "border-brand-600 bg-brand-600 text-white" : "border-border bg-white text-ink-700 hover:border-ink-400"}`;
  const summary = `Finance Lease quote: ${gbp(deposit)} initial rental + VAT, ${term} months, ${mileage.toLocaleString("en-GB")} miles a year, ${balloon === "yes" ? "with" : "no"} final payment option.${fleet > 1 ? ` Fleet enquiry: ${fleet} vans.` : ""}`;

  return (
    <section className="rounded-[var(--radius-lg)] border border-border bg-white p-4" aria-labelledby="nv-calc-h" data-testid="new-van-calculator">
      <h2 id="nv-calc-h" className="font-display text-[length:var(--text-lg)] font-bold text-ink-900">Finance Lease calculator</h2>
      <fieldset className="mt-3"><legend className="text-[length:var(--text-xs)] font-semibold uppercase tracking-wide text-ink-500">Initial rental (+ VAT)</legend>
        <div className="mt-1.5 flex flex-wrap gap-1.5">{DEPOSITS.map((d) => <button key={d} type="button" className={chip(deposit === d)} onClick={() => { setDeposit(d); setDepositText(String(d)); }}>{gbp(d)}</button>)}</div>
        <input inputMode="numeric" aria-label="Custom initial rental" value={depositText} onChange={(e) => onDepositText(e.target.value)} onBlur={() => setDepositText(String(deposit))} className="mt-2 w-32 rounded-[var(--radius-md)] border border-border px-2 py-1.5 text-[length:var(--text-sm)]" />
      </fieldset>
      <fieldset className="mt-3"><legend className="text-[length:var(--text-xs)] font-semibold uppercase tracking-wide text-ink-500">Term</legend>
        <div className="mt-1.5 flex flex-wrap gap-1.5">{terms.map((t) => <button key={t} type="button" className={chip(term === t)} onClick={() => setTerm(t)}>{t} months</button>)}</div></fieldset>
      <fieldset className="mt-3"><legend className="text-[length:var(--text-xs)] font-semibold uppercase tracking-wide text-ink-500">Annual mileage: {mileage.toLocaleString("en-GB")}</legend>
        <input type="range" min={5000} max={30000} step={5000} value={mileage} onChange={(e) => setMileage(Number(e.target.value))} aria-label="Annual mileage" className="mt-1.5 w-full" /></fieldset>
      <fieldset className="mt-3"><legend className="text-[length:var(--text-xs)] font-semibold uppercase tracking-wide text-ink-500">Final payment</legend>
        <div className="mt-1.5 flex gap-1.5"><button type="button" className={chip(balloon === "no")} onClick={() => setBalloon("no")}>None</button><button type="button" className={chip(balloon === "yes")} onClick={() => setBalloon("yes")}>Lower monthly</button></div></fieldset>

      <div className="mt-4 rounded-[var(--radius-lg)] bg-ink-900 p-4 text-white" aria-live="polite" style={{ minHeight: 140 }}>
        {err ? <p className="text-[length:var(--text-sm)]">{err}</p> : !calc ? <p className="text-[length:var(--text-sm)] opacity-80">Pricing…</p> : unlocked ? (
          <div className={loading ? "opacity-60" : ""}>
            <p className="text-[length:var(--text-xs)] uppercase tracking-wide opacity-80">Finance Lease</p>
            <p className="mt-1 font-sans text-[length:var(--text-2xl)] font-bold tabular-nums">{calc.term - 1} × {gbp2(calc.monthly_inc_vat)} <span className="text-[length:var(--text-sm)] font-medium opacity-80">+ VAT</span></p>
            <dl className="mt-3 space-y-1 text-[length:var(--text-sm)]">
              <div className="flex justify-between"><dt>Initial rental</dt><dd>{gbp2(calc.deposit_ex_vat)} + VAT</dd></div>
              <div className="flex justify-between"><dt>Final payment</dt><dd>{gbp2(calc.balloon_amount)} + VAT</dd></div>
              <div className="flex justify-between"><dt>Vehicle price</dt><dd>{gbp2(calc.vehicle_price)} + RFL + VAT</dd></div>
            </dl>
            {balloon === "yes" && !calc.balloon_available && <p className="mt-2 text-[length:var(--text-xs)] opacity-80">A lower-monthly option is not available for this van at these settings.</p>}
          </div>
        ) : (
          <div>
            <p className="text-[length:var(--text-xs)] uppercase tracking-wide opacity-80">Finance Lease</p>
            {/* Dummy digits, not the real figure: blurred real digits would still be in the page. */}
            <p className="mt-1 font-sans text-[length:var(--text-2xl)] font-bold">from <span aria-hidden style={{ filter: "blur(5px)", userSelect: "none" }}>£888</span>/mo</p>
            <p className="mt-1 text-[length:var(--text-xs)] opacity-80">Free · 20 seconds</p>
            <UnlockForm listingId={listingId} title={title} summary={summary} onDone={() => { try { localStorage.setItem(UNLOCK_KEY, "1"); } catch { /* ignore */ } setUnlocked(true); }} />
          </div>
        )}
      </div>
      <FinanceDisclosureText className="mt-3" />
    </section>
  );
}

function UnlockForm({ listingId, title, summary, onDone }: { listingId: string; title: string; summary: string; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="mt-3 w-full rounded-[var(--radius-md)] bg-white px-4 py-2.5 font-semibold text-ink-900">Show my payment →</button>;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending"); setError("");
    try {
      const res = await fetch(`${API}/api/public/listings/${encodeURIComponent(listingId)}/enquire`, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ first_name: String(fd.get("first_name") ?? "").trim(), last_name: String(fd.get("last_name") ?? "").trim(), email: String(fd.get("email") ?? "").trim(), mobile: String(fd.get("mobile") ?? "").trim() || null, website: fd.get("website"), message: `New van payment quote requested for ${title}. ${summary}` }),
      });
      if (res.status === 201) { onDone(); return; }
      const b = (await res.json().catch(() => ({}))) as { errors?: Record<string, string[]> };
      setError(res.status === 422 ? (Object.values(b.errors ?? {})[0]?.[0] ?? "Please check your details.") : res.status === 429 ? "Please try again in a little while." : res.status === 404 ? "Sorry, this van is no longer available." : "Something went wrong. Please try again.");
      setState("error");
    } catch { setError("We could not reach the server. Please try again."); setState("error"); }
  }
  const inp = "w-full rounded-[var(--radius-md)] border border-border px-2.5 py-2 text-[length:var(--text-sm)] text-ink-900";
  return (
    <form onSubmit={submit} className="mt-3 space-y-2">
      <div className="grid grid-cols-2 gap-2"><input name="first_name" required placeholder="First name" autoComplete="given-name" className={inp} /><input name="last_name" required placeholder="Last name" autoComplete="family-name" className={inp} /></div>
      <input name="email" type="email" required placeholder="Email" autoComplete="email" className={inp} />
      <input name="mobile" type="tel" required placeholder="Mobile" autoComplete="tel" className={inp} />
      <input type="text" name="website" tabIndex={-1} aria-hidden="true" autoComplete="off" className="sr-only" />
      <button disabled={state === "sending"} className="w-full rounded-[var(--radius-md)] bg-white px-4 py-2.5 font-semibold text-ink-900 disabled:opacity-60">{state === "sending" ? "Sending…" : "Show my payment"}</button>
      <p className="text-[length:var(--text-xs)] opacity-80">Swiss Vans will contact you about this van. {error && <span role="alert" className="font-semibold">{error}</span>}</p>
    </form>
  );
}
