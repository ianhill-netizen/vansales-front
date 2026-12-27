import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { leadError } from "@/lib/lead-errors";
import { MOBILE_ERROR, cleanPhone } from "@/lib/uk-mobile";
import { readPersonName } from "@/lib/person-name";

/* Rate limit: 5 submissions per IP per 15 min (same policy as /api/enquiry). */
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX = 5;
const ipMap = new Map<string, { count: number; resetAt: number }>();

function rateCheck(ip: string): boolean {
  const now = Date.now();
  const entry = ipMap.get(ip);
  if (!entry || now > entry.resetAt) {
    ipMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_MAX) return true;
  entry.count++;
  return false;
}

/* Forwards to the same Dealski leads endpoint used by /api/enquiry.
   Payload shape: { first_name, last_name, name, email, source, notes, page_url, page_name }
   Endpoint: POST https://swissvans.dealski.co.uk/api/leads/website */
const DEALSKI_LEADS_URL = "https://swissvans.dealski.co.uk/api/leads/website";

export async function POST(req: Request) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (rateCheck(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests — please try again later." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot — silently accept bots
  if (body.website) return NextResponse.json({ ok: true });

  const { first_name, last_name, name } = readPersonName(body);
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();
  // Optional, used by the /van-finance form: a UK-style mobile (at least 10 digits) and a budget band.
  const mobile = cleanPhone(body.mobile).slice(0, 20);
  const budget = String(body.budget ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 40);
  const rawType = body.enquiry_type;
  const enquiryType: "retail" | "trade" | null =
    rawType === "retail" || rawType === "trade" ? rawType : null;

  if (!first_name || !last_name) {
    return NextResponse.json(
      { ok: false, error: "Please enter your first and last name." },
      { status: 400 },
    );
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  // The lead service refuses anything without a UK number (mobile, or a landline on the finance form).
  if (!/^(\+?447\d{9}|07\d{9}|\+?44[123]\d{9}|0[123]\d{9})$/.test(mobile)) {
    return NextResponse.json({ ok: false, error: MOBILE_ERROR }, { status: 400 });
  }
  if (!enquiryType) {
    return NextResponse.json(
      { ok: false, error: "Please select whether you're retail or trade." },
      { status: 400 },
    );
  }

  const context = String(body.context ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 120);
  const rawPath = String(body.page_path ?? "").trim();
  const pagePath = /^\/[a-z0-9\-/]{0,150}$/.test(rawPath) ? rawPath : "";

  const enquiryLabel = enquiryType === "retail" ? "Retail (buying a van)" : "Trade (dealer)";
  const notes = [
    `Enquiry type: ${enquiryLabel}`,
    ...(context ? [`Page: ${context}${pagePath ? ` (${pagePath})` : ""}`] : []),
    ...(mobile ? [`Mobile: ${mobile}`] : []),
    ...(budget ? [`Budget: ${budget}`] : []),
    message || (context ? "No message left." : "Registered interest via vansales.com opening banner."),
  ].join("\n");

  const payload = {
    first_name,
    last_name,
    name,
    email,
    mobile: mobile || undefined,
    source: "vansales-register-interest",
    enquiry_type: enquiryType,
    notes,
    // Optional context from a page that reuses this endpoint (e.g. /used-vans/{make}/{model}): a short label and a same-site path. Without them the original banner values stand.
    page_url: pagePath ? `https://vansales.com${pagePath}` : "https://vansales.com",
    page_name: context ? (context.startsWith("Van finance") ? context : `Wanted: ${context}`) : "Register Interest — Opening August 2026",
  };

  try {
    const res = await fetch(DEALSKI_LEADS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error(`[register-interest] Dealski ${res.status}:`, text.slice(0, 200));
      // Log full lead so no submission is lost if Dealski is temporarily down.
      console.error("[register-interest] LEAD_FALLBACK", JSON.stringify(payload));
      const refusal = leadError(res.status, text);
      return NextResponse.json({ ok: false, error: refusal.error }, { status: refusal.status });
    }

    const data = (await res.json().catch(() => ({}))) as { lead_id?: number };
    return NextResponse.json({ ok: true, leadId: data.lead_id });
  } catch (err) {
    console.error("[register-interest] fetch failed:", err);
    console.error("[register-interest] LEAD_FALLBACK", JSON.stringify(payload));
    return NextResponse.json(
      { ok: false, error: "Network error — please try again in a moment." },
      { status: 502 },
    );
  }
}
