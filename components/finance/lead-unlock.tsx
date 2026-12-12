"use client";

import { useState, useSyncExternalStore } from "react";

/** The gated-reveal lead form shared by the new-van Finance Lease calculator and the HP calculator: name, email, mobile, sent as an enquiry on the advert (the vansales API forwards it to Dealski as a Swiss Vans lead). */
const API = (process.env.NEXT_PUBLIC_VANSALES_API_URL || "https://api.vansales.com").replace(/\/$/, "");

/** Read once from localStorage on the client (false on the server and in private mode). */
export function useStoredUnlock(key: string): boolean {
  return useSyncExternalStore(() => () => {}, () => { try { return localStorage.getItem(key) === "1"; } catch { return false; } }, () => false);
}

export function UnlockForm({ listingId, title, summary, onDone, intro = "New van payment quote requested for" }: { listingId: string; title: string; summary: string; onDone: () => void; intro?: string }) {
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
        body: JSON.stringify({ first_name: String(fd.get("first_name") ?? "").trim(), last_name: String(fd.get("last_name") ?? "").trim(), email: String(fd.get("email") ?? "").trim(), mobile: String(fd.get("mobile") ?? "").trim() || null, website: fd.get("website"), message: `${intro} ${title}. ${summary}` }),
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
