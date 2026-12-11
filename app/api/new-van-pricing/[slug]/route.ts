import { NextResponse, type NextRequest } from "next/server";
import { SLUG_RE } from "@/lib/listings/swiss-product";

/**
 * GET /api/new-van-pricing/{product slug}?deposit&term&mileage&balloon&lease_type : the Finance Lease quote swissvans.com's own calculator shows, from the same source
 * (swissvans-backend `GET /api/product/{slug}`). Server-to-server (that API's CORS only allows swissvans.com), the parameters are allow-listed and clamped, and only the
 * `calculation` is returned (never the whole product). Cached 5 min per distinct query so a busy page cannot trip the backend's rate limit ("exceed").
 */
const BASE = (process.env.SWISSVANS_API_URL || "https://app.swissvans.com/api").replace(/\/$/, "");
const int = (v: string | null, min: number, max: number, d: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d; };

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) return NextResponse.json({ status: false }, { status: 404 });
  const q = req.nextUrl.searchParams;
  const query = new URLSearchParams({
    deposit: String(int(q.get("deposit"), 0, 200_000, 5000)),
    term: String(int(q.get("term"), 12, 60, 48)),
    mileage: String(int(q.get("mileage"), 5000, 30_000, 10_000)),
    balloon: q.get("balloon") === "yes" ? "yes" : "no",
    lease_type: "business",
  });
  try {
    const res = await fetch(`${BASE}/product/${slug}?${query}`, { headers: { Accept: "application/json" }, next: { revalidate: 300, tags: ["swiss-pricing"] }, signal: AbortSignal.timeout(8_000) });
    if (!res.ok) return NextResponse.json({ status: false }, { status: 502 });
    const d = (await res.json())?.data;
    if (!d || d.exceed) return NextResponse.json({ status: false, exceed: !!d?.exceed }, { status: d?.exceed ? 429 : 502 });
    const c = d.calculation;
    if (!c || typeof c.monthly_inc_vat !== "number") return NextResponse.json({ status: false }, { status: 502 });
    return NextResponse.json({ status: true, calculation: { vehicle_price: Number(c.vehicle_price), deposit_ex_vat: Number(c.deposit_ex_vat), term: Number(c.term), mileage: Number(c.mileage), balloon_amount: Number(c.balloon_amount), monthly_inc_vat: c.monthly_inc_vat, balloon_available: c.balloon_available !== false } });
  } catch {
    return NextResponse.json({ status: false }, { status: 502 });
  }
}
