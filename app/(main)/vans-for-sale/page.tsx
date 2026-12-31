import Link from "next/link";
import { Container, Eyebrow, Button } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { ListingCard } from "@/components/listing-card";
import { LinkList } from "@/components/geo/geo-parts";
import { getListings } from "@/lib/listings/client";
import { loadCatalogue, makeStat } from "@/lib/seo/catalogue";
import { getMakeBySlug } from "@/lib/taxonomy/van-makes";
import { makeVansPath } from "@/lib/seo/make-url";
import { getLiveGeoKeys } from "@/lib/content/geo";
import { getLiveBodyTypeSlugs } from "@/lib/content/body-type-pages";
import { BODY_TYPE_PAGES, bodyTypePath } from "@/lib/used-vans/body-types";
import { NATIONS, REGIONS, geoPath } from "@/lib/geo/tree";
import { pageMeta } from "@/lib/seo";
import { HOME_URL, absUrl } from "@/lib/site";
import { listingPath } from "@/lib/listings/slug";

// /vans-for-sale: the hub of the vans-for-sale silo (the regions live under /vans-for-sale/{key}). Live stock, then every way into it: make, body type, region, finance. No copy that is not a fact about the stock.
export const revalidate = 300;

const TITLE = "Vans by Region | Browse UK Van Dealers";
export const metadata = {
  ...pageMeta({
  title: TITLE,
  description: "Used vans for sale across the UK from dealers: browse the newest stock, then by make, body type or region. Finance and leasing guides alongside.",
  path: "/vans-for-sale",
  }),
  title: { absolute: TITLE },
};

export default async function VansForSaleHub() {
  const [stock, idx, liveTypes] = await Promise.all([getListings({ pageSize: 12 }), loadCatalogue(), getLiveBodyTypeSlugs().catch(() => new Set<string>())]);
  const all = [...NATIONS, ...REGIONS].filter((x, i, a) => a.findIndex((y) => y.key === x.key) === i);
  const liveGeo = await getLiveGeoKeys(all.map((x) => x.key)).catch(() => new Set<string>());
  const makes = [...idx.byMake.keys()]
    .map((slug) => ({ slug, name: getMakeBySlug(slug)?.name ?? slug, count: makeStat(idx, slug).count }))
    .filter((m) => m.count > 0)
    .sort((a, b) => b.count - a.count);
  const bodyTypes = BODY_TYPE_PAGES.filter((b) => liveTypes.has(b.slug));
  const regions = all.filter((x) => liveGeo.has(x.key));
  const collection = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: "Vans for sale in the UK", url: absUrl("/vans-for-sale"), inLanguage: "en-GB",
    mainEntity: { "@type": "ItemList", numberOfItems: stock.total, itemListElement: stock.listings.map((v, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(listingPath(v)) })) },
  };
  const breadcrumb = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") }, { "@type": "ListItem", position: 2, name: "Vans for sale", item: absUrl("/vans-for-sale") }],
  };
  return (
    <>
      <JsonLd data={[collection, breadcrumb]} />
      <section className="border-b border-border bg-surface-1">
        <Container className="py-10">
          <Eyebrow>Vans for sale</Eyebrow>
          <h1 className="mt-2 font-display text-[length:var(--text-3xl)] font-extrabold leading-tight text-ink-900">Vans by Region</h1>
          <p className="mt-3 max-w-2xl text-[length:var(--text-md)] leading-relaxed text-ink-600">
            <span className="font-mono text-brand-700">{stock.total}</span> used {stock.total === 1 ? "van" : "vans"} for sale from dealers right now. The newest are below; filter everything by price, year and fuel in the full search. Prefer the front page? <Link href={HOME_URL} className="font-semibold text-brand-700 hover:underline">Used vans for sale UK</Link>-wide, guides and news are all there.
          </p>
          <div className="mt-6 flex flex-wrap gap-3"><Button href="/vans" variant="primary" size="lg">Search all vans</Button></div>
        </Container>
      </section>
      <Container className="space-y-12 py-10">
        <section>
          <h2 className="font-display text-[length:var(--text-xl)] font-bold text-ink-900">Newest used vans for sale</h2>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {stock.listings.map((l, i) => <ListingCard key={l.id} listing={l} priority={i < 3} cardIndex={i} />)}
          </div>
        </section>
        <LinkList title="Vans for sale by make" items={makes.map((m) => ({ href: makeVansPath(m.slug), label: `${m.name} vans for sale (${m.count})` }))} />
        <LinkList title="Vans for sale by body type" items={bodyTypes.map((b) => ({ href: bodyTypePath(b), label: `Used ${b.label} for sale` }))} />
        <LinkList title="Vans for sale by region" items={regions.map((r) => ({ href: geoPath(r.key), label: `Vans for sale in ${r.label}` }))} />
        <section>
          <h2 className="font-display text-[length:var(--text-xl)] font-bold text-ink-900">Paying for a van</h2>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
            <li><Link href="/van-finance" className="text-brand-700 hover:underline">Van finance</Link></li>
            <li><Link href="/van-lease-deals" className="text-brand-700 hover:underline">Van lease deals</Link></li>
            <li><Link href="/vans-for-sale-under-10000" className="text-brand-700 hover:underline">Vans under £10,000</Link></li>
            <li><Link href="/used-vans" className="text-brand-700 hover:underline">Used vans by make and model</Link></li>
          </ul>
        </section>
      </Container>
    </>
  );
}
