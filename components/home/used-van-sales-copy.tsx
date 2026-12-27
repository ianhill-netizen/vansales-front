import Link from "next/link";
import { Container } from "@/components/ui";
import { findUsedVanModel, usedVanPath } from "@/lib/used-vans/models";
import { bodyTypePath, findBodyType } from "@/lib/used-vans/body-types";

type Anchor = { label: string; href: string };

// Anchor text -> the real page. A model or body-type anchor renders only when its page is published (live set); the rest are fixed routes that exist in the app.
const MODEL_ANCHORS: ReadonlyArray<readonly [string, string, string]> = [
  ["Ford Transit for sale", "ford", "transit"],
  ["Ford Transit Custom for sale", "ford", "transit-custom"],
  ["VW Transporter for sale", "volkswagen", "transporter"],
  ["VW Caddy for sale", "volkswagen", "caddy"],
  ["Vauxhall Vivaro for sale", "vauxhall", "vivaro"],
  ["Mercedes Sprinter for sale", "mercedes-benz", "sprinter"],
  ["Renault Trafic for sale", "renault", "trafic"],
  ["Ford Ranger for sale", "ford", "ranger"],
  ["Toyota Hilux for sale", "toyota", "hilux"],
  ["VW Crafter for sale", "volkswagen", "crafter"],
];
const BODY_ANCHORS: ReadonlyArray<readonly [string, string]> = [
  ["crew cab vans", "crew-van"],
  ["tipper vans", "tipper"],
  ["dropside vans", "dropside"],
  ["Luton vans", "luton"],
];
// "small vans" and "automatic vans" have no page in the app, so they are not linked.
const FIXED_ANCHORS: readonly Anchor[] = [
  { label: "electric vans", href: "/electric-vans" },
  { label: "pickup trucks", href: "/used-vans/body-type/pickup-for-sale" },
];

function List({ items }: { items: Anchor[] }) {
  return (
    <>
      {items.map((a, i) => (
        <span key={a.href}>
          <Link href={a.href} className="font-semibold text-brand-700 hover:underline">{a.label}</Link>
          {i < items.length - 2 ? ", " : i === items.length - 2 ? " and " : ""}
        </span>
      ))}
    </>
  );
}

/** ~300 words of plain copy above the three Why Vansales cards, with internal links to the model and body-type pages. */
export function UsedVanSalesCopy({ liveModelSlugs, liveBodyTypeSlugs }: { liveModelSlugs: ReadonlySet<string>; liveBodyTypeSlugs: ReadonlySet<string> }) {
  const models: Anchor[] = MODEL_ANCHORS.flatMap(([label, make, model]) => {
    const m = findUsedVanModel(make, model);
    return m && liveModelSlugs.has(m.pageSlug) ? [{ label, href: usedVanPath(m) }] : [];
  });
  const bodies: Anchor[] = [
    ...BODY_ANCHORS.flatMap(([label, slug]) => {
      const b = findBodyType(slug);
      return b && liveBodyTypeSlugs.has(slug) ? [{ label, href: bodyTypePath(b) }] : [];
    }),
    ...FIXED_ANCHORS,
  ];
  return (
    <Container className="pt-10">
      <section aria-labelledby="used-van-sales-heading" className="max-w-3xl space-y-4 text-[length:var(--text-md)] leading-relaxed text-ink-600">
        <h2 id="used-van-sales-heading" className="font-display text-[length:var(--text-xl)] font-bold text-ink-900">Van sales and used vans for sale UK-wide</h2>
        <p>
          Vansales.com brings used vans for sale from franchised dealers, independent commercial van sales specialists and private sellers into one place. Dealers send us their stock feed and private sellers list for free, so you can see used commercial vans UK wide in one search instead of checking a dozen sites.
        </p>
        <p>
          We cover used vans UK wide. Search by town or postcode, or open the map to see vans near you and drag it around while the list follows. You can sort by distance and set a search radius, so you see what is actually close enough to go and look at. That works whether you want vans for sale in England, Scotland or Wales.
        </p>
        <p>
          Search the way a working van buyer thinks, not just by price. Filter by ULEZ compliance, mileage, body type and automatic gearbox, then narrow it down by make, model, fuel and year. If you want nearly new vans for sale, filter by year and mileage. Every advert shows real photos, and a van that has been HPI checked carries an HPI badge, so you can tell at a glance which ones have a history check behind them.
        </p>
        <p>
          Want to buy a new van instead? Our New vans section is where new van sales and new vans for sale sit, separate from the used listings.
        </p>
        {models.length > 0 && (
          <p>
            Looking for a particular model? Start with the <List items={models} />.
          </p>
        )}
        {bodies.length > 0 && (
          <p>
            Need a specific body? Browse <List items={bodies} />.
          </p>
        )}
        <p>
          There are no hidden fees for buyers, and private sellers list free. Whatever you are buying or selling, the aim is the same: honest listings, straight answers and no nonsense.
        </p>
      </section>
    </Container>
  );
}
