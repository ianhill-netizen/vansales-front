"use client";

import { useState } from "react";
import { ContactModal } from "@/components/contact-modal";
import { IconPhone } from "@/components/icons";

/**
 * A dealer page's Call button. The dealer's own number is never published (a buyer who dialled it would skip the vansales number: no log, no recording, no billing), so this opens the masked flow:
 * the buyer gives their mobile, is shown the vansales number, and the call is routed to the dealer through it. The flow hangs on an advert, so it is given one of the dealer's (the API's call_listing_id).
 */
export function DealerCallButton({ dealerName, listingId, variant = "button" }: { dealerName: string; listingId: number; variant?: "button" | "inline" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {variant === "inline" ? (
        <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-1.5 hover:text-white">
          <IconPhone width={15} height={15} />
          Call {dealerName}
        </button>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-border bg-white text-[length:var(--text-base)] font-semibold text-ink-800 transition-colors hover:border-ink-400 hover:bg-surface-1">
          <IconPhone width={18} height={18} aria-hidden />
          Call
        </button>
      )}
      {open && <ContactModal listingId={String(listingId)} dealerName={dealerName} label="van" channel="call" callIntent open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
