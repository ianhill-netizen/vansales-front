import Link from "next/link";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui";
import type { Listing } from "@/lib/listings/types";
import { listingPath } from "@/lib/listings/slug";
import { toOfferRow, type OfferRow } from "@/lib/listings/new-van-search";
import { formatMonthly } from "@/lib/listings/new-van-format";

/** A new-van offer card: photo, title, "From £X/month", and how many are available (in stock / on order). No cash price, mileage or HPI: none of those exist for these. Works on the slim OfferRow so the client search can render it. */
export function NewVanOfferCard({ row, href, priority = false }: { row: OfferRow; href: string; priority?: boolean }) {
  const inStock = row.availability === "in_stock";
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-border bg-white shadow-[var(--shadow-sm)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
        {row.image && <Photo src={row.image} alt={row.alt} sizes="(min-width: 1280px) 24vw, (min-width: 768px) 33vw, 100vw" first={priority} className="object-cover transition-transform duration-[var(--dur-slow)] group-hover:scale-[1.03]" />}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge tone="brand">New</Badge>
          <Badge tone={inStock ? "success" : "neutral"}>{inStock ? (row.stock > 1 ? `${row.stock} in stock` : "In stock") : "On order"}</Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-[length:var(--text-lg)] font-bold leading-snug text-ink-900">
          <Link href={href} className="after:absolute after:inset-0">{row.title}</Link>
        </h3>
        <p className="font-sans text-[length:var(--text-xl)] font-bold tabular-nums text-ink-900">{formatMonthly(row.monthly)}</p>
        <p className="text-[length:var(--text-xs)] text-ink-500">{row.monthly != null && "ex VAT · "}{inStock ? `${row.stock} available now` : "available to order"}</p>
        {row.monthly != null && row.basis && <p className="text-[length:var(--text-xs)] text-ink-500" data-testid="new-van-basis">{row.basis}</p>}
      </div>
    </article>
  );
}

export function NewVanCard({ listing, priority = false }: { listing: Listing; priority?: boolean }) {
  if (!listing.new_van) return null;
  return <NewVanOfferCard row={toOfferRow(listing)} href={listingPath(listing)} priority={priority} />;
}
