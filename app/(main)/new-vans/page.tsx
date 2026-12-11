import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { absUrl } from "@/lib/site";
import { getNewVans, groupMakes, newVansPath } from "@/lib/listings/new-vans";
import { CollectionLd, Disclosure, Empty, GroupGrid, OfferGrid, PageHead } from "./_shared";

export const revalidate = 300; // literal: Next reads segment config statically

export async function generateMetadata(): Promise<Metadata> {
  const vans = await getNewVans();
  const title = "New Vans for Lease | Vansales.com";
  const description = "New vans from Swiss Vans, in stock and on order: Ford, Volkswagen, Peugeot and more, with the monthly lease price and how many are available. Ex VAT.";
  return {
    title: { absolute: title }, description,
    alternates: { canonical: absUrl(newVansPath()) },
    openGraph: { title, description, url: absUrl(newVansPath()), type: "website" },
    ...(vans.length === 0 ? { robots: { index: false, follow: true } } : {}),   // nothing to list (not yet synced): never an indexed empty page
  };
}

export default async function NewVansHubPage() {
  const vans = await getNewVans();
  const makes = groupMakes(vans);
  const units = vans.reduce((n, l) => n + (l.new_van?.stock_count ?? 0), 0);
  return (
    <Container className="py-8">
      {vans.length > 0 && <CollectionLd name="New vans from Swiss Vans" vans={vans} crumbs={[{ href: "/", label: "Home" }, { label: "New vans" }]} />}
      <PageHead
        eyebrow="New vans"
        h1="New vans from Swiss Vans"
        intro={`${vans.length} new van offers, ${units.toLocaleString("en-GB")} vans available across ${makes.length} makes, in stock and on order. Prices are the monthly lease price, ex VAT.`}
        crumbs={[{ href: "/", label: "Home" }, { label: "New vans" }]}
      />
      {makes.length === 0 ? <Empty what="new vans" /> : (
        <>
          <GroupGrid groups={makes} hrefOf={(g) => newVansPath(g.slug)} nameOf={(g) => `New ${g.make} vans`} />
          <h2 className="mt-12 font-display text-[length:var(--text-2xl)] font-extrabold text-ink-900">All new van offers</h2>
          <OfferGrid vans={vans} />
        </>
      )}
      <Disclosure />
    </Container>
  );
}
