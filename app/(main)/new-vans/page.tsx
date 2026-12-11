import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { absUrl } from "@/lib/site";
import { getNewVans, groupMakes, newVansPath } from "@/lib/listings/new-vans";
import { filterNewVans, hasNarrowing, newVanTitles, paginate, parseNewVanFilters, searchOptions } from "@/lib/listings/new-van-search";
import { NewVanSearch, Pager } from "@/components/new-van-search";
import { CollectionLd, Disclosure, Empty, GroupGrid, OfferGrid, PageHead } from "./_shared";

type SP = Promise<Record<string, string | string[] | undefined>>;

export const revalidate = 300; // literal: Next reads segment config statically

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const vans = await getNewVans();
  const f = parseNewVanFilters(await searchParams);
  const { title } = newVanTitles.hub();
  const description = "New van sales from Swiss Vans: new Ford, Volkswagen, Peugeot and more, in stock and on order. Search by make, model, body type and price, with the monthly lease price and how many are available. Ex VAT.";
  // A filtered, sorted or later page is a search result, not a landing page: noindex,follow, canonical to the hub. The unfiltered hub is indexed unless there is nothing to list.
  const searchy = hasNarrowing(f) || f.sort !== "price-asc" || f.page > 1;
  return {
    title: { absolute: title }, description,
    alternates: { canonical: absUrl(newVansPath()) },
    openGraph: { title, description, url: absUrl(newVansPath()), type: "website" },
    ...(vans.length === 0 || searchy ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function NewVansHubPage({ searchParams }: { searchParams: SP }) {
  const vans = await getNewVans();
  const f = parseNewVanFilters(await searchParams);
  const makes = groupMakes(vans);
  const units = vans.reduce((n, l) => n + (l.new_van?.stock_count ?? 0), 0);
  const matches = filterNewVans(vans, f);
  const pg = paginate(matches, f.page);
  const searching = hasNarrowing(f);
  return (
    <Container className="py-8">
      {vans.length > 0 && <CollectionLd name="New van sales from Swiss Vans" vans={pg.items} crumbs={[{ href: "/", label: "Home" }, { label: "New vans" }]} />}
      <PageHead
        eyebrow="New van sales"
        h1={newVanTitles.hub().h1}
        intro={`${vans.length} new van offers, ${units.toLocaleString("en-GB")} vans available across ${makes.length} makes, in stock and on order. Prices are the monthly lease price, ex VAT.`}
        crumbs={[{ href: "/", label: "Home" }, { label: "New vans" }]}
      />
      {makes.length === 0 ? <Empty what="new vans" /> : (
        <>
          <NewVanSearch filters={f} options={searchOptions(vans, f)} total={matches.length} />
          {!searching && f.page === 1 && <GroupGrid groups={makes} hrefOf={(g) => newVansPath(g.slug)} nameOf={(g) => `New ${g.make} vans for sale`} />}
          <h2 className="mt-12 font-display text-[length:var(--text-2xl)] font-extrabold text-ink-900">{searching ? `${matches.length} new ${matches.length === 1 ? "van" : "vans"} found` : "All new van offers"}</h2>
          {pg.items.length === 0 ? <Empty what="new vans matching your search" /> : <OfferGrid vans={pg.items} />}
          <Pager filters={f} page={pg.page} pages={pg.pages} />
        </>
      )}
      <Disclosure />
    </Container>
  );
}
