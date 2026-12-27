import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { absUrl } from "@/lib/site";
import { getNewVans, newVansPath, formatMonthly } from "@/lib/listings/new-vans";
import { slugify } from "@/lib/listings/slug";
import { newVanTitles } from "@/lib/listings/new-van-search";
import { guideHubFor } from "@/lib/listings/new-van-guide-hubs";
import { comingSoonFor, usedPageFor } from "@/lib/listings/new-van-coming-soon";
import { NewVanRegisterInterest } from "@/components/new-van-register-interest";
import { CollectionLd, Disclosure, OfferGrid, PageHead } from "../../_shared";

export const revalidate = 300; // literal: Next reads segment config statically

const forModel = async (make: string, model: string) => (await getNewVans()).filter((l) => slugify(l.make) === make && slugify(l.model) === model);

export async function generateMetadata({ params }: { params: Promise<{ make: string; model: string }> }): Promise<Metadata> {
  const { make, model } = await params;
  const vans = await forModel(make, model);
  const soon = comingSoonFor(make, model);
  if (vans.length === 0 && soon && make === "kia" && model === "pv5") {   // round V6: search wording for this page only
    const title = "New Kia PV5 Electric Van UK | Register Interest | Vansales";
    const description = "The Kia PV5 is Kia's new all-electric van. Swiss Vans does not hold one yet, so register your interest and we will tell you when one is available.";
    return { title: { absolute: title }, description, alternates: { canonical: absUrl(newVansPath(make, model)) }, openGraph: { title, description, url: absUrl(newVansPath(make, model)), type: "website" } };
  }
  if (vans.length === 0 && soon) {
    const description = `${soon.blurb} Swiss Vans does not hold one yet: register your interest and we will tell you when a new ${soon.make} ${soon.model} is available.`;
    return { title: { absolute: soon.title }, description, alternates: { canonical: absUrl(newVansPath(make, model)) }, openGraph: { title: soon.title, description, url: absUrl(newVansPath(make, model)), type: "website" } };
  }
  if (vans.length === 0) return { robots: { index: false, follow: true } };
  const name = `${vans[0].make} ${vans[0].model}`;
  const from = vans.map((l) => l.new_van?.lease_monthly_price ?? null).filter((p): p is number => p != null);
  // Search wording for the Ford Transit page only (Search Console, round V1, 2026-12-27); every other model keeps the shared pattern.
  const transit = make === "ford" && model === "transit";
  const sprinter = make === "mercedes-benz" && model === "sprinter";   // round V2
  const kombi = make === "volkswagen" && model === "kombi";   // round V3
  const vw = make === "renault" && model === "kangoo" ? ["New Renault Kangoo Vans for Sale UK | Maxi | Vansales", "Maxi and electric versions"]   // round V6
    : make === "volkswagen" && model === "caddy" ? ["New VW Caddy Vans for Sale UK | Caddy Cargo | Vansales", "the Caddy Cargo and Cargo Commerce Pro"]
    : make === "citroen" && model === "berlingo" ? ["New Citroen Berlingo Vans for Sale UK | Crew Cab | Vansales", "crew cab and electric versions"]   // round V5
    : make === "vauxhall" && model === "vivaro" ? ["New Vauxhall Vivaro Vans for Sale UK | Crew Cab | Vansales", "crew cab and electric versions"]
    : make === "volkswagen" && model === "id-buzz-cargo" ? ["New VW ID. Buzz Cargo for Sale UK | Electric Van | Vansales", ""]
    : make === "volkswagen" ? ({ crafter: ["New VW Crafter Vans for Sale UK | Luton & Tipper | Vansales", "Luton, tipper and dropside models"], transporter: ["New VW Transporter T7 Vans for Sale UK | Kombi | Vansales", "the T7 panel van and Kombi"] } as Record<string, string[]>)[model] : undefined;   // round V4
  const roundV5 = (make === "vauxhall" && model === "vivaro") || (make === "volkswagen" && model === "id-buzz-cargo");   // these two also have a coming-soon title
  const title = (roundV5 ? undefined : soon?.title) ?? (transit ? "New Ford Transit Vans for Sale UK | Vansales" : sprinter ? "New Mercedes Sprinter Vans for Sale UK | Vansales" : kombi ? "New VW Kombi Vans for Sale UK | Transporter | Vansales" : vw ? vw[0] : newVanTitles.model(vans[0].make, vans[0].model).title);
  const count = vans.length >= 3 ? `: ${vans.length} offers, ` : ", ";   // a count under 3 is left out
  const availability = vans.reduce((n, l) => n + (l.new_van?.stock_count ?? 0), 0) === 0 ? "on order" : "in stock and on order";
  const description = `New ${sprinter ? "Mercedes Sprinter" : kombi ? "VW Kombi" : vw ? name.replace("Volkswagen", "VW") : name}${model === "id-buzz-cargo" ? " electric vans" : transit || sprinter || kombi || vw ? " vans" : ""} for sale from Swiss Vans${kombi ? ", including the Transporter Kombi" : vw?.[1] ? `, including ${vw[1]}` : ""}${count}${availability}${from.length ? `, ${formatMonthly(Math.min(...from)).toLowerCase()}` : ""}. Ex VAT.`;
  return { title: { absolute: title }, description, alternates: { canonical: absUrl(newVansPath(make, model)) }, openGraph: { title, description, url: absUrl(newVansPath(make, model)), type: "website" } };
}

export default async function NewVansModelPage({ params }: { params: Promise<{ make: string; model: string }> }) {
  const { make, model } = await params;
  const vans = await forModel(make, model);
  const soon = comingSoonFor(make, model);
  if (vans.length === 0 && soon) {
    const crumbs = [{ href: "/", label: "Home" }, { href: newVansPath(), label: "New vans" }, { label: `${soon.make} ${soon.model}` }];
    return (
      <Container className="py-8">
        <PageHead eyebrow={`New ${soon.make} ${soon.model}`} h1={soon.h1}
          intro={`${soon.blurb} Swiss Vans does not have one in stock or on order yet. Leave your details and they will tell you as soon as a new ${soon.make} ${soon.model} is available.`} crumbs={crumbs} />
        {soon.specs && soon.specs.length > 0 && (
          <section aria-labelledby="specs" className="mt-8 max-w-2xl" data-testid="soon-specs">
            <h2 id="specs" className="font-display text-[length:var(--text-xl)] font-bold text-ink-900">Specifications</h2>
            {[...new Set(soon.specs.map((x) => x.group))].map((g) => (
              <div key={g} className="mt-4">
                <h3 className="font-display text-[length:var(--text-base)] font-bold text-ink-800">{g}</h3>
                <dl className="mt-2 divide-y divide-border rounded-[var(--radius-lg)] border border-border bg-white text-[length:var(--text-sm)]">
                  {soon.specs!.filter((x) => x.group === g).map((x) => (
                    <div key={x.label} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-2.5">
                      <dt className="text-ink-500">{x.label}</dt>
                      <dd className="font-medium text-ink-900">{x.value} <a href={x.sourceUrl} rel="noopener" className="ml-1 text-[length:var(--text-xs)] font-normal text-brand-700 underline">Source: Maxus UK</a></dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
            {soon.specsNote && <p className="mt-3 text-[length:var(--text-xs)] text-ink-500">{soon.specsNote}</p>}
          </section>
        )}
        <section aria-labelledby="ri" className="mt-8 max-w-2xl rounded-[var(--radius-lg)] border border-border bg-white p-5 shadow-[var(--shadow-sm)]">
          <h2 id="ri" className="font-display text-[length:var(--text-xl)] font-bold text-ink-900">Register your interest</h2>
          <div className="mt-4"><NewVanRegisterInterest model={`${soon.make} ${soon.model}`} path={newVansPath(make, model)} /></div>
        </section>
        {usedPageFor(make, model) && <p className="mt-6 text-[length:var(--text-sm)] text-ink-600">Also see <Link href={usedPageFor(make, model)!} className="font-semibold text-brand-700 underline">used {soon.make} {soon.model} for sale</Link>.</p>}
        {guideHubFor(make) && <p className="mt-6 text-[length:var(--text-sm)] text-ink-600">More about the brand: <Link href={guideHubFor(make)!.href} className="font-semibold text-brand-700 underline">{guideHubFor(make)!.label}</Link>.</p>}
        <p className="mt-6 text-[length:var(--text-sm)] text-ink-600">Looking for something available now? <Link href={newVansPath()} className="font-semibold text-brand-700 underline">Browse all new vans from Swiss Vans</Link>.</p>
      </Container>
    );
  }
  if (vans.length === 0) notFound();
  const name = `${vans[0].make} ${vans[0].model}`;
  const units = vans.reduce((n, l) => n + (l.new_van?.stock_count ?? 0), 0);
  return (
    <Container className="py-8">
      <CollectionLd name={`New ${name}`} vans={vans} crumbs={[{ href: "/", label: "Home" }, { href: newVansPath(), label: "New vans" }, { href: newVansPath(make), label: vans[0].make }, { label: vans[0].model }]} />
      <PageHead
        eyebrow={`New ${name} for sale`}
        h1={soon?.h1 ?? newVanTitles.model(vans[0].make, vans[0].model).h1}
        intro={`${vans.length} new ${make === "volkswagen" && model === "kombi" ? "VW Kombi van" : name} ${vans.length === 1 ? "offer" : "offers"} from Swiss Vans, ${units === 0 ? "on order" : `${model === "id-buzz-cargo" && units < 3 ? "" : `${units.toLocaleString("en-GB")} ${units === 1 ? "van" : "vans"} available, `}in stock and on order`}. Prices are the monthly contract hire price, ex VAT, on the term, mileage and initial rental shown on each van; where there is none it says Call for price.`}
        crumbs={[{ href: "/", label: "Home" }, { href: newVansPath(), label: "New vans" }, { href: newVansPath(make), label: vans[0].make }, { label: vans[0].model }]}
      />
      <OfferGrid vans={vans} />
      {guideHubFor(make) && <p className="mt-8 text-[length:var(--text-sm)] text-ink-600">More about the brand: <Link href={guideHubFor(make)!.href} className="font-semibold text-brand-700 underline">{guideHubFor(make)!.label}</Link>.</p>}
      {usedPageFor(make, model) && <p className="mt-8 text-[length:var(--text-sm)] text-ink-600">Also see <Link href={usedPageFor(make, model)!} className="font-semibold text-brand-700 underline">used {vans[0].make} {vans[0].model} for sale</Link> on Vansales.</p>}
      <Disclosure />
    </Container>
  );
}
