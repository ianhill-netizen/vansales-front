import Link from "next/link";
import { Container, Eyebrow } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { absUrl } from "@/lib/site";
import { listingPath } from "@/lib/listings/slug";
import { listingTitle } from "@/lib/listings/format";
import { NewVanCard } from "@/components/new-van-card";
import { LEASE_DISCLOSURE, formatMonthly, newVansPath, type NewVanGroup, type NewVanModelGroup } from "@/lib/listings/new-vans";
import type { Listing } from "@/lib/listings/types";


export function PageHead({ eyebrow, h1, intro, crumbs }: { eyebrow: string; h1: string; intro: string; crumbs: { href?: string; label: string }[] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[length:var(--text-sm)] text-ink-500">
        {crumbs.map((c, i) => (
          <span key={c.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {c.href ? <Link href={c.href} className="hover:text-ink-900">{c.label}</Link> : <span className="text-ink-900">{c.label}</span>}
          </span>
        ))}
      </nav>
      <Eyebrow className="mt-4">{eyebrow}</Eyebrow>
      <h1 className="mt-2 font-display text-[length:var(--text-3xl)] font-extrabold leading-tight text-ink-900">{h1}</h1>
      <p className="mt-3 max-w-3xl text-[length:var(--text-base)] text-ink-600">{intro}</p>
    </>
  );
}

export function GroupGrid({ groups, hrefOf, nameOf }: { groups: (NewVanGroup | NewVanModelGroup)[]; hrefOf: (g: NewVanGroup | NewVanModelGroup) => string; nameOf: (g: NewVanGroup | NewVanModelGroup) => string }) {
  return (
    <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => (
        <li key={g.slug}>
          <Link href={hrefOf(g)} className="flex h-full flex-col rounded-[var(--radius-lg)] border border-border bg-white p-4 shadow-[var(--shadow-sm)] transition-colors hover:border-brand-500">
            <span className="font-display text-[length:var(--text-lg)] font-bold text-ink-900">{nameOf(g)}</span>
            <span className="mt-1 text-[length:var(--text-sm)] text-ink-600">{g.offers} {g.offers === 1 ? "offer" : "offers"} · {g.inStock} in stock</span>
            <span className="mt-2 text-[length:var(--text-sm)] font-semibold text-ink-900">{formatMonthly(g.fromMonthly)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function OfferGrid({ vans }: { vans: Listing[] }) {
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {vans.map((l, i) => <NewVanCard key={l.id} listing={l} priority={i < 3} />)}
    </div>
  );
}

export function Disclosure() {
  return <p className="mt-8 text-[length:var(--text-xs)] text-ink-500">{LEASE_DISCLOSURE}</p>;
}

export function Empty({ what }: { what: string }) {
  return (
    <div className="mt-8 rounded-[var(--radius-lg)] border border-border bg-surface-2 p-6 text-ink-700">
      <p className="font-semibold">No {what} to show right now.</p>
      <p className="mt-1 text-[length:var(--text-sm)]">New vans are supplied by Swiss Vans and change often. <Link className="underline" href="/vans">Browse used vans</Link> or <Link className="underline" href={newVansPath()}>see all new vans</Link>.</p>
    </div>
  );
}

export { Container };

/** BreadcrumbList + an ItemList of the offers on the page (names and URLs only: no price claims in the list schema; the listing pages carry the Offer). */
export function CollectionLd({ crumbs, vans, name }: { crumbs: { href?: string; label: string }[]; vans: Listing[]; name: string }) {
  return (
    <JsonLd
      data={[
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href ? { item: absUrl(c.href) } : {}) })) },
        { "@context": "https://schema.org", "@type": "ItemList", name, numberOfItems: vans.length, itemListElement: vans.slice(0, 50).map((l, i) => ({ "@type": "ListItem", position: i + 1, name: `New ${listingTitle(l)}`, url: absUrl(listingPath(l)) })) },
      ]}
    />
  );
}
