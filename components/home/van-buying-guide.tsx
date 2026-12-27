import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/ui";
import { findUsedVanModel, usedVanPath } from "@/lib/used-vans/models";
import { bodyTypePath, findBodyType } from "@/lib/used-vans/body-types";
import { SELL_SIGNUP_URL } from "@/lib/site";

const link = "font-semibold text-brand-700 hover:underline";
const h2 = "font-display text-[length:var(--text-xl)] font-bold text-ink-900";
const h3 = "font-display text-[length:var(--text-md)] font-bold text-ink-900";

/** A model page link when that page is published, plain text otherwise (the same rule the copy above uses). */
function ModelLink({ make, model, live, children }: { make: string; model: string; live: ReadonlySet<string>; children: ReactNode }) {
  const m = findUsedVanModel(make, model);
  return m && live.has(m.pageSlug) ? <Link href={usedVanPath(m)} className={link}>{children}</Link> : <>{children}</>;
}

/** A body-type page link when that page is published, plain text otherwise. */
function BodyLink({ slug, live, children }: { slug: string; live: ReadonlySet<string>; children: ReactNode }) {
  const b = findBodyType(slug);
  return b && live.has(slug) ? <Link href={bodyTypePath(b)} className={link}>{children}</Link> : <>{children}</>;
}

/**
 * Home page depth: how the marketplace works, what an HPI badge means, how to choose a body type and a make, a buying checklist and why people use the site.
 * Plain, factual copy only. No invented figures and no invented reviews: every claim here is something the site actually does or a general fact about buying a used van.
 */
export function VanBuyingGuide({ liveModelSlugs, liveBodyTypeSlugs }: { liveModelSlugs: ReadonlySet<string>; liveBodyTypeSlugs: ReadonlySet<string> }) {
  const M = liveModelSlugs;
  const B = liveBodyTypeSlugs;
  return (
    <Container className="pt-10">
      <div className="max-w-3xl space-y-10 text-[length:var(--text-md)] leading-relaxed text-ink-600">
        <section aria-labelledby="how-it-works-heading" className="space-y-4">
          <h2 id="how-it-works-heading" className={h2}>How Vansales.com works</h2>
          <p>
            Vansales.com is a marketplace, not a van dealer. For most vans on the site we do not own the van, set the price or take a cut. Swiss Vans also lists its own stock here, and every advert shows whether it is from a dealer or a private seller. The seller on each advert is the person you deal with, which keeps the process short and the price honest.
          </p>
          <h3 className={h3}>Finding and enquiring</h3>
          <p>
            Start with a make, a body type or a postcode. Each advert shows the price, the mileage, the year and the seller, plus the photos the seller took. It shows the VAT status too where the seller has given it. When a van looks right, send an enquiry from the advert and it goes straight to the seller. You can save vans to come back to, and sort by distance if you would rather not drive across the country.
          </p>
          <h3 className={h3}>Listing a van privately</h3>
          <p>
            If you are selling your own van, <a href={SELL_SIGNUP_URL} className={link}>create a free advert</a> in about five minutes. Add the details, the photos and a price, and enquiries come to you directly. We never share your phone number, and there is no fee to list.
          </p>
          <h3 className={h3}>Sending a dealer stock feed</h3>
          <p>
            Dealers do not have to re-key a single van. Send the feed you already have, from AutoTrader, eBay Motors, Pinewood, Dragon2000, Click Dealer, GForces or a plain CSV, and your stock appears on your own dealer page, kept in step as vans sell. Read more on the <Link href="/stock-feeds" className={link}>supported feeds page</Link> or see how to <Link href="/advertise" className={link}>advertise your stock</Link>.
          </p>
        </section>

        <section aria-labelledby="hpi-heading" className="space-y-4">
          <h2 id="hpi-heading" className={h2}>What does HPI-checked mean?</h2>
          <p>
            An HPI check is a vehicle history report built from the registration number. It is the quickest way to find out whether a van has a past that the seller has not mentioned. A van marked HPI-checked on Vansales.com has had that history check run, and you can see the badge on the advert and on the search results.
          </p>
          <p>A history check typically tells you:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>whether there is outstanding finance on the van, which would give a finance company a claim over it even after you have paid;</li>
            <li>whether it has been recorded as stolen;</li>
            <li>whether it has ever been written off, and in which category (Category S for structural damage and Category N for non-structural damage are the two that can be repaired and returned to the road);</li>
            <li>whether the registration number has changed, and whether the colour has changed from the one on record;</li>
            <li>whether the mileage history is consistent, so a clocked van stands out;</li>
            <li>whether it has been imported, exported or recorded as scrapped.</li>
          </ul>
          <p>
            Not every van carries the badge. If an advert has none, ask the seller for a history check before you hand over any money, or run one yourself from the registration. A clean report is not a mechanical inspection, so still look at the van, drive it and check the service history.
          </p>
        </section>

        <section aria-labelledby="body-types-heading" className="space-y-4">
          <h2 id="body-types-heading" className={h2}>Choosing the right type of van</h2>
          <p>
            The best van is the one that suits the work. Before you compare prices, decide on the body, the payload you need and the size you can park, insure and drive.
          </p>
          <h3 className={h3}>Panel vans</h3>
          <p>
            The default choice in UK panel van sales for trades, couriers and delivery work: a fully enclosed load area, a steel bulkhead and sizes from compact to large. Look at the load length, the roof height and the payload, which is the weight you can legally carry on top of the van itself. See the current <BodyLink slug="panel-van" live={B}>panel vans</BodyLink>.
          </p>
          <h3 className={h3}>Crew vans</h3>
          <p>
            A second row of seats and a smaller load bay, for a team that travels together and carries tools with them. A <BodyLink slug="crew-van" live={B}>crew cab van</BodyLink> keeps the crew and the kit in one vehicle.
          </p>
          <h3 className={h3}>Tippers, dropsides and Lutons</h3>
          <p>
            Builders, landscapers and removals firms tend to want a purpose-built body. <BodyLink slug="tipper" live={B}>Tippers</BodyLink> unload bulk material without a shovel, <BodyLink slug="dropside" live={B}>dropsides</BodyLink> take long and awkward loads, and <BodyLink slug="luton" live={B}>Luton vans</BodyLink> give a tall, box-shaped load area for furniture and parcels. Check the body for corrosion and the tipping gear for leaks.
          </p>
          <h3 className={h3}>Pickups and electric vans</h3>
          <p>
            A <Link href="/used-vans/body-type/pickup-for-sale" className={link}>pickup</Link> suits rough ground and open loads. An <Link href="/electric-vans" className={link}>electric van</Link> suits predictable daily routes, low running costs and city centres, and it meets the ULEZ standard, so there is no ULEZ charge to pay. For diesel vans in London, look for Euro 6, which is the standard the Ultra Low Emission Zone requires of diesels.
          </p>
        </section>

        <section aria-labelledby="makes-heading" className="space-y-4">
          <h2 id="makes-heading" className={h2}>Popular van makes and models</h2>
          <p>
            A handful of names account for most used vans in the UK, and each has a reputation worth knowing before you search.
          </p>
          <p>
            <Link href="/vans?v=ford" className={link}>Ford</Link> is the best seller. The <ModelLink make="ford" model="transit-custom" live={M}>Transit Custom</ModelLink> is the one-tonne favourite and the larger Transit covers everything from panel vans to minibuses. <Link href="/vans?v=volkswagen" className={link}>Volkswagen</Link> builds the <ModelLink make="volkswagen" model="transporter" live={M}>Transporter</ModelLink> and the <ModelLink make="volkswagen" model="caddy" live={M}>Caddy</ModelLink>, which hold their value and cost more to buy. <Link href="/vans?v=mercedes-benz" className={link}>Mercedes-Benz</Link> is known for the <ModelLink make="mercedes-benz" model="sprinter" live={M}>Sprinter</ModelLink> at the heavy end and the Vito in the middle.
          </p>
          <p>
            <Link href="/vans?v=vauxhall" className={link}>Vauxhall</Link> offers the <ModelLink make="vauxhall" model="vivaro" live={M}>Vivaro</ModelLink> and <Link href="/vans?v=renault" className={link}>Renault</Link> the <ModelLink make="renault" model="trafic" live={M}>Trafic</ModelLink>, often at sharper prices. Citroën, Peugeot and Fiat sell versions of the same large van, so compare them side by side. Whatever the make, a sensible shortlist has three vans, all within your budget and mileage, not just the first cheap one you find.
          </p>
        </section>

        <section aria-labelledby="checklist-heading" className="space-y-4">
          <h2 id="checklist-heading" className={h2}>Buying a used van: a quick checklist</h2>
          <ol className="list-decimal space-y-2 pl-6">
            <li><strong className="text-ink-900">Check the paperwork.</strong> In a private sale, the V5C logbook should show the seller as the registered keeper, and the VIN on it should match the van.</li>
            <li><strong className="text-ink-900">Run a history check.</strong> Look for the HPI badge, or request a report, to rule out finance, theft and write-offs.</li>
            <li><strong className="text-ink-900">Read the MOT history.</strong> It is free to check online and shows past failures, advisories and recorded mileage.</li>
            <li><strong className="text-ink-900">Ask for the service history.</strong> Regular servicing matters more on a van that works for a living.</li>
            <li><strong className="text-ink-900">Inspect the load area.</strong> Check the floor, the bulkhead and the door seals for damage from heavy use.</li>
            <li><strong className="text-ink-900">Take a test drive.</strong> Listen for gearbox and clutch noise, check the brakes and make sure every warning light goes out.</li>
            <li><strong className="text-ink-900">Confirm the VAT status.</strong> Many vans are sold with VAT on the price and some without, which changes what you actually pay.</li>
          </ol>
          <p>
            Want more detail? Our <Link href="/blog" className={link}>van buying guides</Link> go through each step.
          </p>
        </section>

        <section aria-labelledby="trust-heading" className="space-y-4">
          <h2 id="trust-heading" className={h2}>Why buyers and sellers use Vansales.com</h2>
          <p>
            We built the site around the way vans are actually bought: by tradespeople and fleet buyers who want the specification, the history and the price in front of them, and who do not want to be chased. Photos are the seller&apos;s own, adverts say what the van is, and there are no hidden fees for buyers.
          </p>
          <p>
            Sellers get the same plain deal. Private sellers list for nothing, and dealers keep their own stock page and their own enquiries. Every van sale is between the buyer and the seller.
          </p>
        </section>
      </div>
    </Container>
  );
}
