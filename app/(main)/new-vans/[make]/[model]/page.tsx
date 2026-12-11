import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { absUrl } from "@/lib/site";
import { getNewVans, newVansPath, formatMonthly } from "@/lib/listings/new-vans";
import { slugify } from "@/lib/listings/slug";
import { newVanTitles } from "@/lib/listings/new-van-search";
import { CollectionLd, Disclosure, OfferGrid, PageHead } from "../../_shared";

export const revalidate = 300; // literal: Next reads segment config statically

const forModel = async (make: string, model: string) => (await getNewVans()).filter((l) => slugify(l.make) === make && slugify(l.model) === model);

export async function generateMetadata({ params }: { params: Promise<{ make: string; model: string }> }): Promise<Metadata> {
  const { make, model } = await params;
  const vans = await forModel(make, model);
  if (vans.length === 0) return { robots: { index: false, follow: true } };
  const name = `${vans[0].make} ${vans[0].model}`;
  const from = vans.map((l) => l.new_van?.lease_monthly_price ?? null).filter((p): p is number => p != null);
  const { title } = newVanTitles.model(vans[0].make, vans[0].model);
  const description = `New ${name} for sale from Swiss Vans: ${vans.length} ${vans.length === 1 ? "offer" : "offers"}, in stock and on order${from.length ? `, ${formatMonthly(Math.min(...from)).toLowerCase()}` : ""}. Ex VAT.`;
  return { title: { absolute: title }, description, alternates: { canonical: absUrl(newVansPath(make, model)) }, openGraph: { title, description, url: absUrl(newVansPath(make, model)), type: "website" } };
}

export default async function NewVansModelPage({ params }: { params: Promise<{ make: string; model: string }> }) {
  const { make, model } = await params;
  const vans = await forModel(make, model);
  if (vans.length === 0) notFound();
  const name = `${vans[0].make} ${vans[0].model}`;
  const units = vans.reduce((n, l) => n + (l.new_van?.stock_count ?? 0), 0);
  return (
    <Container className="py-8">
      <CollectionLd name={`New ${name}`} vans={vans} crumbs={[{ href: "/", label: "Home" }, { href: newVansPath(), label: "New vans" }, { href: newVansPath(make), label: vans[0].make }, { label: vans[0].model }]} />
      <PageHead
        eyebrow={`New ${name} for sale`}
        h1={newVanTitles.model(vans[0].make, vans[0].model).h1}
        intro={`${vans.length} new ${name} ${vans.length === 1 ? "offer" : "offers"} from Swiss Vans, ${units.toLocaleString("en-GB")} vans available, in stock and on order. Prices are the monthly lease price, ex VAT.`}
        crumbs={[{ href: "/", label: "Home" }, { href: newVansPath(), label: "New vans" }, { href: newVansPath(make), label: vans[0].make }, { label: vans[0].model }]}
      />
      <OfferGrid vans={vans} />
      <Disclosure />
    </Container>
  );
}
