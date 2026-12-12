/* New-van monthly prices come from ONE place: Dealski's finance-lease route (Calculator 1), read on the server.

   POST https://app.dealski.co.uk/api/public/ch/finance-lease/batch   {items:[{derivative_id, price, term, mileage, deposit, make, key}]}   (max 100 items, header X-API-Key)
   Each result is the single route's body: {found, monthly_ex_vat, monthly_inc_vat, price_label, ...}. The profit floor is applied once, inside the engine; this site never adds it.

   The key is DEALSKI_RATEBOOK_API_KEY, read here on the server only: never sent to the browser, logged or put in a URL. With no key, or when Dealski has no price for a van, the price is
   null and the advert reads "Ask for a quote": there is no fallback figure. Basis shown to the visitor: finance lease, 48 months, 10,000 miles a year, GBP 5,000 deposit, ex VAT. */

const URL_BATCH = "https://app.dealski.co.uk/api/public/ch/finance-lease/batch";
const BATCH_MAX = 100;
const TIMEOUT_MS = 20_000;
const TTL_MS = 10 * 60 * 1000;

export const FL_TERM_MONTHS = 48;
export const FL_ANNUAL_MILEAGE = 10_000;
export const FL_DEPOSIT = 5_000;

export interface FlItem { derivative: string; vehicleValueExVat: number; make: string }

interface FlResult { key?: string; index?: number; found?: boolean; monthly_ex_vat?: number | string | null; price_label?: string | null; error?: unknown }

const cache = new Map<string, { at: number; price: number | null }>();
const cacheKey = (it: FlItem) => `${it.derivative}|${it.vehicleValueExVat}|${it.make}`;

/** A finance-lease result read as a monthly price ex VAT: only a found, positive figure with no "call for price" label counts. */
export function parseFl(r: FlResult | null | undefined): number | null {
  if (!r || r.error || r.found !== true || r.price_label) return null;
  const v = Number(r.monthly_ex_vat);
  return Number.isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : null;
}

/** Monthly finance-lease price ex VAT for each item (same order), null where Dealski has none or no key is set. Never throws. */
export async function fetchFinanceLeasePrices(items: readonly FlItem[]): Promise<(number | null)[]> {
  const key = process.env.DEALSKI_RATEBOOK_API_KEY;
  const out: (number | null)[] = new Array(items.length).fill(null);
  if (!key) return out;
  const now = Date.now();
  const todo: number[] = [];
  items.forEach((it, i) => {
    if (!/^[0-9]{1,12}$/.test(it.derivative) || !(it.vehicleValueExVat > 0)) return;
    const hit = cache.get(cacheKey(it));
    if (hit && now - hit.at < TTL_MS) out[i] = hit.price;
    else todo.push(i);
  });
  for (let from = 0; from < todo.length; from += BATCH_MAX) {
    const slice = todo.slice(from, from + BATCH_MAX);
    try {
      const res = await fetch(URL_BATCH, {
        method: "POST",
        headers: { "X-API-Key": key, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          items: slice.map((i) => ({ derivative_id: items[i].derivative, price: items[i].vehicleValueExVat, term: FL_TERM_MONTHS, mileage: FL_ANNUAL_MILEAGE, deposit: FL_DEPOSIT, make: items[i].make, key: String(i) })),
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) continue;
      const body = (await res.json()) as { results?: FlResult[] };
      for (const r of body.results ?? []) {
        const i = r.key !== undefined ? Number(r.key) : r.index !== undefined ? slice[r.index] : NaN;
        if (!Number.isInteger(i) || !slice.includes(i)) continue;
        const price = parseFl(r);
        out[i] = price;
        cache.set(cacheKey(items[i]), { at: Date.now(), price });
      }
    } catch {
      // this slice stays "Ask for a quote"
    }
  }
  return out;
}
