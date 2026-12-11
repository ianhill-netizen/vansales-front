import Link from "next/link";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui";
import type { Listing } from "@/lib/listings/types";
import { listingPath } from "@/lib/listings/slug";
import { listingTitle } from "@/lib/listings/format";
import { availabilityLabel, formatMonthly } from "@/lib/listings/new-vans";

/** A new-van offer card: photo, title, "From £X/month", and how many are available (in stock / on order). No cash price, mileage or HPI: none of those exist for these. */
export function NewVanCard({ listing, priority = false }: { listing: Listing; priority?: boolean }) {
  const v = listing.new_van;
  if (!v) return null;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-border bg-white shadow-[var(--shadow-sm)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
        <Photo src={listing.images[0].url} alt={listing.images[0].alt} sizes="(min-width: 1280px) 24vw, (min-width: 768px) 33vw, 100vw" first={priority} className="object-cover transition-transform duration-[var(--dur-slow)] group-hover:scale-[1.03]" />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge tone="brand">New</Badge>
          <Badge tone={v.availability === "in_stock" ? "success" : "neutral"}>{availabilityLabel(listing)}</Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-[length:var(--text-lg)] font-bold leading-snug text-ink-900">
          <Link href={listingPath(listing)} className="after:absolute after:inset-0">{listingTitle(listing)}</Link>
        </h3>
        <p className="font-sans text-[length:var(--text-xl)] font-bold tabular-nums text-ink-900">{formatMonthly(v.lease_monthly_price)}</p>
        <p className="text-[length:var(--text-xs)] text-ink-500">ex VAT · {v.availability === "in_stock" ? `${v.stock_count} available now` : "available to order"}</p>
      </div>
    </article>
  );
}
