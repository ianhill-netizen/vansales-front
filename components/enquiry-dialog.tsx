"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconX } from "./icons";

/**
 * The popup shell for the listing "Message the dealer / seller" form: the same native <dialog> pattern as the contact and part-exchange modals (focus trap, Esc, page behind inert, click outside closes).
 * Under 640px it is a bottom sheet that grows to nearly the full screen height and scrolls inside; from 640px up it is a centred card. The children stay mounted while it is closed, so a half-written message
 * and a "Sent" confirmation survive closing and reopening.
 */
export function EnquiryDialog({ open, onClose, title, subtitle, children }: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref} aria-labelledby={titleId}
      onClose={() => { if (open) onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="m-0 mt-auto max-h-[calc(100dvh-0.75rem)] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[var(--radius-xl)] rounded-b-none border border-border bg-card p-0 text-ink-800 shadow-[var(--shadow-lg)] backdrop:bg-ink-900/60 sm:m-auto sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:max-w-md sm:rounded-[var(--radius-xl)]"
    >
      <div className="p-5 pb-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="font-display text-[length:var(--text-lg)] font-bold text-ink-900">{title}</h2>
            {subtitle && <p className="mt-1 text-[length:var(--text-sm)] text-ink-500">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-m-1 rounded-[var(--radius-sm)] p-2 text-ink-500 hover:bg-surface-2 hover:text-ink-900"><IconX width={18} height={18} aria-hidden /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
