"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import type { Listing } from "@/lib/listings/types";
import { getDealerConfigBySeller } from "@/lib/dealers/config";
import { supplierCode } from "@/lib/listings/supplier-code";
import { Button } from "./ui";
import { IconCheck, IconShield, IconArrow, IconStar } from "./icons";
import { Field, NameFields, inputCls } from "./enquiry-fields";
import { PrivateEnquiryForm } from "./private-enquiry-form";
import { PxFields } from "./px/px-fields";
import { OPEN_ENQUIRY_EVENT } from "./listing-actions";
import { EnquiryDialog } from "./enquiry-dialog";

type FormState = "idle" | "open" | "submitting" | "success" | "error";

function dealerInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => (w[0] ?? "").toUpperCase())
    .join("");
}


/** The seller's logo (or initials) is a link to the dealer's page when there is one: a real internal link, not a decorative image. */
function SellerLogoLink({ slug, name, children }: { slug?: string; name: string; children: React.ReactNode }) {
  if (!slug) return <>{children}</>;
  return <Link href={`/dealer/${slug}`} aria-label={`${name} dealer page`} className="shrink-0">{children}</Link>;
}

export function EnquiryPanel({ listing, autoOpen = false }: { listing: Listing; autoOpen?: boolean }) {
  const [state, setState] = useState<FormState>("idle");
  // The form is a popup (components/enquiry-dialog.tsx), not part of the page. It opens from the Enquire button in the listing's button row, from "?enquire=1" (read here, in the browser, so the page itself can be cached) and from autoOpen.
  const [dlg, setDlg] = useState(autoOpen);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("enquire") === "1") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDlg(true);
    }
  }, []);
  const [errorMsg, setErrorMsg] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const open = () => setDlg(true);
    window.addEventListener(OPEN_ENQUIRY_EVENT, open);
    return () => window.removeEventListener(OPEN_ENQUIRY_EVENT, open);
  }, []);
  const sold = listing.status === "sold";
  const isPrivate = listing.seller_type === "private";
  // A private seller's advert (vansales-backend) has its own form: it posts straight to the vansales API, which emails the seller. It must never use the dealer form below,
  // whose enquiries go to a dealer's Dealski inbox (/api/enquiry refuses these adverts as a backstop).
  const privateViaVansales = listing.source === "vansales";

  const apiDealer = listing.dealer_contact; // a vansales-API dealer (dealer portal); config dealers never have this
  const dealerConfig = apiDealer ? null : getDealerConfigBySeller(listing.seller.name);
  const displayName = isPrivate
    ? "Private seller"
    : (apiDealer?.name ?? dealerConfig?.name ?? supplierCode(listing.seller.name));
  const displayLocation = apiDealer
    ? (apiDealer.town || listing.location.town)
    : dealerConfig
    ? `${dealerConfig.location.town}, ${dealerConfig.location.county}`
    : [listing.location.town, listing.location.region].filter(Boolean).join(", ");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "submitting") return;
    setState("submitting");

    const fd = new FormData(e.currentTarget);

    // Capture UTM params from the current page URL so the dealer sees the referral source.
    const utms: Record<string, string> = {};
    try {
      const sp = new URLSearchParams(window.location.search);
      for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
        const v = sp.get(key);
        if (v) utms[key] = v;
      }
    } catch { /* non-fatal */ }

    const px = !fd.get("px_reg") || !fd.get("px_mileage") ? {} : { px_reg: String(fd.get("px_reg")).trim().toUpperCase(), px_mileage: Number(fd.get("px_mileage")) };
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: fd.get("first_name"),
          last_name: fd.get("last_name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          message: fd.get("message"),
          website: fd.get("website"), // honeypot
          make: listing.make,
          model: listing.model,
          derivative: listing.derivative,
          slug: listing.slug,
          location: `${listing.location.town}, ${listing.location.region}`,
          // Marketplace-specific fields; null for native/dealski listings.
          enquiry_url: listing.enquiry_url ?? undefined,
          vehicle_ref: listing.enquiry_route.ref,
          ...px,
          ...utms,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) {
        setState("success");
      } else {
        setErrorMsg(data.error ?? "Something went wrong — please try again.");
        setState("error");
      }
    } catch {
      setErrorMsg("Network error — please call us directly.");
      setState("error");
    }
  }

  return (
    <div ref={panelRef} id="enquire" className="rounded-[var(--radius-xl)] border border-border bg-card p-5 shadow-[var(--shadow-sm)]">
      {/* Seller */}
      <div className="flex items-center gap-3">
        <SellerLogoLink slug={(apiDealer ?? dealerConfig)?.slug} name={displayName}>
        {apiDealer?.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={apiDealer.logo_url} alt={`${displayName} logo`} width={44} height={44} loading="lazy" className="size-11 shrink-0 rounded-[var(--radius-md)] border border-border bg-white object-contain" />
        ) : (
          <span className="grid size-11 shrink-0 place-items-center rounded-[var(--radius-md)] bg-ink-900 font-display text-[length:var(--text-lg)] font-bold text-white">
            {dealerInitials(displayName)}
          </span>
        )}
        </SellerLogoLink>
        <div className="min-w-0">
          <p className="truncate font-display text-[length:var(--text-base)] font-bold text-ink-900">
            {dealerConfig || apiDealer ? (
              <Link href={`/dealer/${(apiDealer ?? dealerConfig)!.slug}`} className="hover:text-brand-600">
                {displayName}
              </Link>
            ) : (
              displayName
            )}
          </p>
          <p className="text-[length:var(--text-sm)] text-ink-500">
            {listing.seller_type === "dealer" ? "Van dealer" : "Private seller"}
          </p>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[length:var(--text-sm)] text-ink-500">
        <IconShield width={15} height={15} className="text-brand-600" />
        {displayLocation}
      </p>
      {(apiDealer ?? dealerConfig) && !isPrivate && (
        <p className="mt-2 text-[length:var(--text-sm)]"><Link href={`/dealer/${(apiDealer ?? dealerConfig)!.slug}`} className="font-semibold text-brand-700 hover:underline">More vans from {displayName}</Link></p>
      )}

      {/* Google rating: only the dealer's stored rating, shown only when they have one (no placeholder, nothing fabricated) */}
      {apiDealer?.google_rating != null && apiDealer.google_rating > 0 && (apiDealer.google_review_count ?? 0) > 0 && (
        <div className="mt-3 flex items-center gap-2 text-[length:var(--text-sm)] text-ink-600">
          <span className="font-display font-bold text-ink-900">{apiDealer.google_rating.toFixed(1)}</span>
          <span className="inline-flex" role="img" aria-label={`${apiDealer.google_rating} out of 5`}>
            {Array.from({ length: 5 }, (_, i) => <IconStar key={i} width={14} height={14} aria-hidden className={i < Math.round(apiDealer.google_rating!) ? "text-amber-400" : "text-ink-300"} />)}
          </span>
          <span>{apiDealer.google_review_count} review{apiDealer.google_review_count === 1 ? "" : "s"} on Google</span>
        </div>
      )}

      {/* Phone CTA — dealer only; never shown for private listings */}
      {!isPrivate && !apiDealer && dealerConfig && (
        <a
          href={`tel:${dealerConfig.phone.replace(/[^\d+]/g, "")}`}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-success-500/30 bg-success-tint px-4 py-3 text-[length:var(--text-base)] font-bold text-success-600 transition-colors hover:bg-success-500 hover:text-white"
        >
          <PhoneIcon />
          <span>{dealerConfig.phone}</span>
          <span className="text-[length:var(--text-sm)] font-normal opacity-75">· Request callback</span>
        </a>
      )}

      {privateViaVansales ? (
        <>
          <Button onClick={() => setDlg(true)} variant="primary" size="lg" className="mt-4 w-full">
            <span>{apiDealer ? "Message the dealer" : "Message the seller"}</span><IconArrow width={16} height={16} />
          </Button>
          <EnquiryDialog open={dlg} onClose={() => setDlg(false)} title={apiDealer ? `Message ${displayName}` : "Message the seller"} subtitle={`About the ${listing.make} ${listing.model}`}>
            <PrivateEnquiryForm listing={listing} inModal />
          </EnquiryDialog>
        </>
      ) : (
        <>
      {/* Divider */}
      <div className="relative my-4 flex items-center gap-3">
        <div className="flex-1 border-t border-border" />
        <span className="text-[length:var(--text-xs)] font-semibold uppercase tracking-[var(--tracking-wide)] text-ink-400">
          {isPrivate ? "message the seller" : "or enquire online"}
        </span>
        <div className="flex-1 border-t border-border" />
      </div>

      {state === "success" && (
        <div className="flex items-start gap-3 rounded-[var(--radius-md)] bg-success-tint p-4">
          <IconCheck width={20} height={20} className="mt-0.5 shrink-0 text-success-600" />
          <div>
            <p className="font-semibold text-success-600">
              {isPrivate ? "Message sent!" : "Enquiry sent!"}
            </p>
            <p className="mt-1 text-[length:var(--text-sm)] text-ink-600">
              {isPrivate
                ? "Your message has been sent. The seller will be in touch shortly."
                : <>
                    {displayName} has your details and will be in touch shortly.
                    {dealerConfig && (
                      <> For a faster reply, call <a href={`tel:${dealerConfig.phone.replace(/[^\d+]/g, "")}`} className="font-bold text-ink-800 underline">{dealerConfig.phone}</a>.</>
                    )}
                  </>
              }
            </p>
          </div>
        </div>
      )}
      {state !== "success" && (
        <Button
          onClick={() => setDlg(true)}
          variant="primary"
          size="lg"
          className="w-full"
          disabled={sold}
        >
          {sold ? "Now sold" : isPrivate ? (
            <><span>Message seller</span><IconArrow width={16} height={16} /></>
          ) : (
            <><span>Enquire about this van</span><IconArrow width={16} height={16} /></>
          )}
        </Button>
      )}
      <EnquiryDialog open={dlg} onClose={() => setDlg(false)} title={isPrivate ? "Message the seller" : `Enquire to ${displayName}`} subtitle={`About the ${listing.make} ${listing.model}`}>
        {state === "success" ? (
        <div className="flex items-start gap-3 rounded-[var(--radius-md)] bg-success-tint p-4">
          <IconCheck width={20} height={20} className="mt-0.5 shrink-0 text-success-600" />
          <div>
            <p className="font-semibold text-success-600">
              {isPrivate ? "Message sent!" : "Enquiry sent!"}
            </p>
            <p className="mt-1 text-[length:var(--text-sm)] text-ink-600">
              {isPrivate
                ? "Your message has been sent. The seller will be in touch shortly."
                : <>
                    {displayName} has your details and will be in touch shortly.
                    {dealerConfig && (
                      <> For a faster reply, call <a href={`tel:${dealerConfig.phone.replace(/[^\d+]/g, "")}`} className="font-bold text-ink-800 underline">{dealerConfig.phone}</a>.</>
                    )}
                  </>
              }
            </p>
          </div>
        </div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {/* Honeypot: invisible to real users */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            aria-hidden="true"
            autoComplete="off"
            className="sr-only"
          />

          <NameFields />

          <Field label="Phone number" required>
            <input
              type="tel"
              name="phone"
              required
              autoComplete="tel"
              placeholder="07700 900 000"
              className={inputCls}
            />
          </Field>

          <Field label="Email address" required>
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className={inputCls}
            />
          </Field>

          <Field label="Message (optional)">
            <textarea
              name="message"
              rows={3}
              defaultValue={`Hi, I'm interested in the ${listing.make} ${listing.model}. Is it still available?`}
              className={inputCls + " h-auto py-2.5"}
            />
          </Field>

          {!isPrivate && <PxFields />}

          {state === "error" && (
            <p className="rounded-[var(--radius-md)] bg-sold-tint px-3 py-2.5 text-[length:var(--text-sm)] font-medium text-sold-600">
              {errorMsg}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={state === "submitting"}
          >
            {state === "submitting" ? "Sending…" : isPrivate ? "Send message" : "Send enquiry"}
          </Button>

          <p className="text-center text-[length:var(--text-xs)] text-ink-400">
            {isPrivate
              ? "Your details go only to the seller. No spam, ever."
              : `Your details go only to ${displayName}. No spam, ever.`
            }
          </p>
        </form>
        )}
      </EnquiryDialog>
        </>
      )}
    </div>
  );
}


function PhoneIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3.1-8.7A2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" />
    </svg>
  );
}
