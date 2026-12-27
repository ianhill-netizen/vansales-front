import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { absUrl } from "@/lib/site";
import { getNewVans, groupModels, newVansPath } from "@/lib/listings/new-vans";
import { slugify } from "@/lib/listings/slug";
import { newVanTitles } from "@/lib/listings/new-van-search";
import Link from "next/link";
import { guideHubFor } from "@/lib/listings/new-van-guide-hubs";
import { CollectionLd, Disclosure, GroupGrid, OfferGrid, PageHead } from "../_shared";

export const revalidate = 300; // literal: Next reads segment config statically

const forMake = async (make: string) => (await getNewVans()).filter((l) => slugify(l.make) === make);

export async function generateMetadata({ params }: { params: Promise<{ make: string }> }): Promise<Metadata> {
  const { make } = await params;
  const vans = await forMake(make);
  if (vans.length === 0) return { robots: { index: false, follow: true } };
  const name = vans[0].make;
  if (guideHubFor(make)) return { title: { absolute: newVanTitles.make(name).title }, robots: { index: false, follow: true }, alternates: { canonical: absUrl(newVansPath(make)) } };   // the brand hub carries this make's rankings
  // Search wording for the Ford make page only (Search Console, round V2, 2026-12-27); every other make keeps the shared pattern.
  const ford = make === "ford";
  const merc = make === "mercedes-benz";   // round V3
  const range = ({ peugeot: ["Boxer, Expert", "Partner, Expert and Boxer"], renault: ["Master, Trafic", "Kangoo, Trafic and Master"] } as Record<string, string[]>)[make];   // round V4
  const vw = make === "volkswagen";   // round V5
  const title = vw ? "New VW Vans for Sale UK | Transporter & Crafter | Vansales" : ford ? "New Ford Vans for Sale UK | Transit & Ranger | Vansales" : merc ? "New Mercedes Vans for Sale UK | Vito, Sprinter | Vansales" : range ? `New ${name} Vans for Sale UK | ${range[0]} | Vansales` : newVanTitles.make(name).title;
  const count = vans.length >= 3 ? `: ${vans.length} offers, ` : ", ";   // a count under 3 is left out
  const units = vans.reduce((n, l) => n + (l.new_van?.stock_count ?? 0), 0);
  const availability = units === 0 ? "on order" : "in stock and on order";
  const description = `New ${merc ? "Mercedes" : vw ? "VW" : name} vans ${ford || vw ? "for sale " : ""}from Swiss Vans${vw ? ", including the Transporter, Caddy and Crafter" : ford ? ", including the new Ford Transit" : merc ? ", including the Vito and Sprinter" : range ? `, including the ${range[1]}` : ""}${count}${availability}, with the monthly price. Ex VAT.`;
  return { title: { absolute: title }, description, alternates: { canonical: absUrl(newVansPath(make)) }, openGraph: { title, description, url: absUrl(newVansPath(make)), type: "website" } };
}

export default async function NewVansMakePage({ params }: { params: Promise<{ make: string }> }) {
  const { make } = await params;
  const vans = await forMake(make);
  if (vans.length === 0) notFound();   // an unknown make (or an old /new-vans/{guide} URL) is a real 404, never a redirect
  const name = vans[0].make;
  const models = groupModels(vans, make);
  return (
    <Container className="py-8">
      <CollectionLd name={`New ${name} vans`} vans={vans} crumbs={[{ href: "/", label: "Home" }, { href: newVansPath(), label: "New vans" }, { label: name }]} />
      <PageHead
        eyebrow={`New ${name} vans`}
        h1={newVanTitles.make(name).h1}
        intro={`${vans.length} new ${make === "mercedes-benz" ? "Mercedes van" : name} ${vans.length === 1 ? "offer" : "offers"} from Swiss Vans across ${models.length} ${models.length === 1 ? "model" : "models"}. Prices are the monthly contract hire price, ex VAT, on the term, mileage and initial rental shown on each van; where there is none it says Call for price.`}
        crumbs={[{ href: "/", label: "Home" }, { href: newVansPath(), label: "New vans" }, { label: name }]}
      />
      {guideHubFor(make) && <p className="mt-4 text-[length:var(--text-sm)] text-ink-600">Read the <Link href={guideHubFor(make)!.href} className="font-semibold text-brand-700 underline">{guideHubFor(make)!.label}</Link>.</p>}
      <GroupGrid groups={models} hrefOf={(g) => newVansPath(make, g.slug)} nameOf={(g) => `New ${g.make} ${"model" in g ? g.model : ""} for sale`.trim()} />
      <h2 className="mt-12 font-display text-[length:var(--text-2xl)] font-extrabold text-ink-900">All new {name}{make === "mercedes-benz" ? " van" : ""} offers</h2>
      <OfferGrid vans={vans} />
      <Disclosure />
    </Container>
  );
}
