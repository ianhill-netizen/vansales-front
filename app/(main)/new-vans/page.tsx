import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { absUrl } from "@/lib/site";
import { getNewVans, groupMakes, newVansPath } from "@/lib/listings/new-vans";
import { hasNarrowing, newVanTitles, parseNewVanFilters, toOfferRow } from "@/lib/listings/new-van-search";
import { NewVanFinder } from "@/components/new-van-finder";
import { CollectionLd, Disclosure, Empty, GroupGrid, PageHead } from "./_shared";

type SP = Promise<Record<string, string | string[] | undefined>>;

export const revalidate = 300; // literal: Next reads segment config statically

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const vans = await getNewVans();
  const f = parseNewVanFilters(await searchParams);
  const { title } = newVanTitles.hub();
  const description = "New van sales from Swiss Vans: new Ford, Volkswagen, Peugeot and more, in stock and on order. Search by make, model, body type and price, with the monthly price and how many are available. Ex VAT.";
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
  const rows = vans.map(toOfferRow);
  const searching = hasNarrowing(f);
  return (
    <Container className="py-8">
      {vans.length > 0 && <CollectionLd name="New van sales from Swiss Vans" vans={vans.slice(0, 24)} crumbs={[{ href: "/", label: "Home" }, { label: "New vans" }]} />}
      <PageHead
        eyebrow="New van sales"
        h1={newVanTitles.hub().h1}
        intro={`${vans.length} new van offers, ${units.toLocaleString("en-GB")} vans available across ${makes.length} makes, in stock and on order. Prices are the monthly contract hire price, ex VAT, on the term, mileage and initial rental shown on each van; where there is none it says Call for price.`}
        crumbs={[{ href: "/", label: "Home" }, { label: "New vans" }]}
      />
      {makes.length === 0 ? <Empty what="new vans" /> : (
        <>
          <NewVanFinder rows={rows} initial={f} />
          {!searching && <GroupGrid groups={makes} hrefOf={(g) => newVansPath(g.slug)} nameOf={(g) => `New ${g.make} vans for sale`} />}
        </>
      )}
      <Disclosure />
    </Container>
  );
}
