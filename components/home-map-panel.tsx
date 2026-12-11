"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Map as LeafletMap, CircleMarker } from "leaflet";
import { DEFAULT_RADIUS, formatPostcode, isUkPostcode, locationParams, lookupPostcode, readLoc, type Place } from "@/lib/location";

/**
 * HOME MAP PREVIEW: the right half of the hero. A light Leaflet map (the same library and OpenStreetMap tiles as the /vans map view and PinMap) centred on the postcode, with a small
 * postcode box top-left and "View full map" along the bottom, which opens the full map view (/vans?view=map) with that postcode carried over (the same location params the hero search sends).
 * The map is only built after the page is idle, so it never competes with the hero for first paint. It starts from the postcode the visitor last searched on this device, if any.
 */
const UK_CENTER: [number, number] = [53.2, -2.0];

export function HomeMapPanel({ className = "" }: { className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const dotRef = useRef<CircleMarker | null>(null);
  const [postcode, setPostcode] = useState("");
  const [place, setPlace] = useState<Place | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  // Start from the last postcode used on this device (localStorage: client only).
  useEffect(() => {
    const t = setTimeout(() => {
      const s = readLoc();
      if (!s) return;
      setPostcode(s.postcode);
      if (s.lat != null && s.lng != null) setPlace({ postcode: s.postcode, town: s.town ?? "", lat: s.lat, lng: s.lng });
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // Build the map when the browser is idle.
  useEffect(() => {
    let cancelled = false;
    const build = async () => {
      const L = (await import("leaflet")).default as unknown as typeof import("leaflet");
      if (cancelled || !el.current || mapRef.current) return;
      const map = L.map(el.current, { center: UK_CENTER, zoom: 6, scrollWheelZoom: false, attributionControl: true });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: '© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 18 }).addTo(map);
      mapRef.current = map;
      dotRef.current = L.circleMarker(UK_CENTER, { radius: 9, color: "#fff", weight: 3, fillColor: "#f47c1e", fillOpacity: 1 });
      setReady(true);
    };
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void };
    const h = w.requestIdleCallback ? w.requestIdleCallback(() => void build(), { timeout: 2500 }) : window.setTimeout(() => void build(), 800);
    return () => { cancelled = true; if (w.cancelIdleCallback && w.requestIdleCallback) w.cancelIdleCallback(h); else clearTimeout(h); mapRef.current?.remove(); mapRef.current = null; dotRef.current = null; };
  }, []);

  // Centre on the postcode once both the map and a place exist.
  useEffect(() => {
    const map = mapRef.current, dot = dotRef.current;
    if (!ready || !map || !dot || !place) return;
    dot.setLatLng([place.lat, place.lng]).addTo(map);
    map.setView([place.lat, place.lng], 11, { animate: true });
  }, [ready, place]);

  async function go(e?: React.FormEvent) {
    e?.preventDefault();
    const pc = postcode.trim();
    if (!pc || busy) return;
    if (!isUkPostcode(pc)) { setError("Enter a full UK postcode"); return; }
    setError(""); setBusy(true);
    try { setPlace(await lookupPostcode(pc)); setPostcode(formatPostcode(pc)); } catch (err) { setError((err as Error).message); }
    setBusy(false);
  }

  const q = new URLSearchParams({ view: "map", ...(place ? locationParams(place, DEFAULT_RADIUS) : postcode.trim() ? { near: postcode.trim() } : {}) });

  return (
    <div className={`relative isolate overflow-hidden rounded-[var(--radius-2xl)] border border-border bg-surface-2 shadow-[var(--shadow-lg)] ${className}`}>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <div ref={el} className="absolute inset-0 z-0" aria-label="Map preview" role="region" />
      {!ready && <div aria-hidden className="absolute inset-0 z-0 animate-pulse bg-surface-2" />}
      <form onSubmit={go} className="absolute left-3 top-3 z-[500] flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-[var(--radius-lg)] bg-white p-1.5 shadow-[var(--shadow-md)]">
        <label className="sr-only" htmlFor="home-map-postcode">Postcode</label>
        <input id="home-map-postcode" value={postcode} onChange={(e) => { setPostcode(e.target.value); setError(""); }} placeholder="Postcode" autoComplete="postal-code" maxLength={9}
          className="w-28 rounded-[var(--radius-md)] border border-border px-2.5 py-1.5 text-[length:var(--text-sm)] uppercase text-ink-900 placeholder:normal-case" />
        <button type="submit" disabled={busy} className="rounded-[var(--radius-md)] bg-ink-900 px-2.5 py-1.5 text-[length:var(--text-sm)] font-semibold text-white disabled:opacity-60">{busy ? "…" : "Go"}</button>
      </form>
      {error && <p role="alert" className="absolute left-3 top-[3.6rem] z-[500] rounded-[var(--radius-md)] bg-white px-2.5 py-1 text-[length:var(--text-xs)] text-red-600 shadow-[var(--shadow-md)]">{error}</p>}
      <Link href={`/vans?${q.toString()}`} className="absolute inset-x-3 bottom-3 z-[500] inline-flex h-11 items-center justify-center rounded-[var(--radius-xl)] bg-ink-900 px-5 text-[length:var(--text-base)] font-bold text-white shadow-[var(--shadow-md)] hover:bg-ink-800">
        View full map →
      </Link>
    </div>
  );
}
