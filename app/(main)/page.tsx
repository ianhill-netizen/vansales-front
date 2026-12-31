import { MakeLogo } from "@/components/make-logo";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { HomeSearch } from "@/components/home-search";
import { HomeMapPanel } from "@/components/home-map-panel";
import Image from "next/image";
import { WhyVansales } from "@/components/home/why-vansales";
import { UsedVanSalesCopy } from "@/components/home/used-van-sales-copy";
import { HomeFaq } from "@/components/home/home-faq";
import { VanBuyingGuide } from "@/components/home/van-buying-guide";
import { spreadBySeller } from "@/lib/listings/spread";
import { getLiveModelPageSlugs } from "@/lib/content/model-pages";
import { getLiveBodyTypeSlugs } from "@/lib/content/body-type-pages";
import { ListingCard } from "@/components/listing-card";
import { JsonLd } from "@/components/json-ld";
import { IconArrow } from "@/components/icons";
import { getListings, getFacets } from "@/lib/listings/client";
import { getPickerData } from "@/lib/listings/picker";
import { ContentLinks } from "@/components/content-links";
import { getAllGuides } from "@/lib/content/all-guides";
import { getVanNewsArticles } from "@/lib/content/van-news";
import { sortNewestFirst, latest } from "@/lib/content/related";
import { getMakeByName } from "@/lib/taxonomy/van-makes";
import { slugify } from "@/lib/listings/slug";
import { mergeMakesByName } from "@/lib/listings/merge-makes";
import { SITE, absUrl, siteUrl, DEFAULT_OG_IMAGES, ORGANIZATION_SCHEMA, HOME_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Vansales.com | Van Sales UK | Used Vans for Sale" },   // absolute: this exact string, the layout's " · Vansales" template is not appended
  description:
    "Van sales across the UK. Search used vans for sale from dealers and private sellers. HPI-checked, real photos, no hidden fees. Private sellers list free.",
  openGraph: {
    images: DEFAULT_OG_IMAGES,
    title: "Vansales.com | Van Sales UK | Used Vans for Sale",
    description: "Van sales across the UK: used vans from dealers and private sellers. HPI-checked, real photos, no hidden fees.",
    url: absUrl("/"),
    type: "website",
  },
};

export default async function HomePage() {
  const picker = await getPickerData();
  // The newest guides and van news, as plain links: the home page is the page crawlers visit most, so a new article is found from here within a day instead of waiting for the next /blog crawl.
  const [guides, newsItems] = await Promise.all([
    getAllGuides().catch(() => []),
    getVanNewsArticles().catch(() => []),
  ]);
  const newestGuides = latest(guides, 6);
  const newestNews = latest(sortNewestFirst(newsItems.map((n) => ({ slug: n.slug, title: n.title, date: n.publishedAt }))), 4);
  const [{ listings: newest, total }, facets, all, liveModelSlugs, liveBodyTypeSlugs] = await Promise.all([
    getListings({ sort: "newest", limit: 60 }),
    getFacets(),
    getListings({}),
    getLiveModelPageSlugs().catch(() => new Set<string>()),
    getLiveBodyTypeSlugs().catch(() => new Set<string>()),
  ]);
  // Four cards spread across different sellers where the newest stock allows it (see spreadBySeller); otherwise the four newest, as before.
  // A feed can carry the same advert twice (same title and price from one seller), which showed as a repeated card heading: keep the first of each.
  const seenAdverts = new Set<string>();
  const distinctNewest = newest.filter((l) => {
    const k = `${l.seller.name.trim().toLowerCase()}|${`${l.make} ${l.model} ${l.derivative ?? ""}`.trim().toLowerCase()}|${l.price ?? ""}|${l.year ?? ""}|${l.mileage ?? ""}`;
    if (seenAdverts.has(k)) return false;
    seenAdverts.add(k);
    return true;
  });
  const listings = spreadBySeller(distinctNewest, 4);

  // Real counts from the same sources the search uses.
  const dealerNames = new Set(all.listings.filter((l) => l.seller_type === "dealer").map((l) => l.seller.name));
  const privateCount = all.listings.filter((l) => l.seller_type === "private").length;
  const stats = [
    { value: all.total, label: "Vans in stock" },
    { value: dealerNames.size, label: dealerNames.size === 1 ? "Dealer" : "Dealers" },
    { value: privateCount, label: "Private adverts" },
    { value: mergeMakesByName(facets.makes).length, label: "Makes in stock" },
  ];

  // Only makes with real stock; guard against junk make strings from the feeds.
  const JUNK_MAKES = new Set(["van", ""]);
  const topMakes = mergeMakesByName(facets.makes)
    .filter((m) => m.count >= 2 && m.value && !JUNK_MAKES.has(m.value.toLowerCase()))
    .slice(0, 16);
  const base = siteUrl();

  const orgSchema = { "@context": "https://schema.org", ...ORGANIZATION_SCHEMA };
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Vansales.com",
    alternateName: ["Vansales", "Van Sales"],
    url: absUrl("/"),
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${base}/vans?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      {/* Written here, not in metadata: Next strips the trailing slash from a bare-origin canonical. */}
      <link rel="canonical" href={HOME_URL} />
      <JsonLd data={[orgSchema, websiteSchema]} />

      {/* ── HERO: the search is the hero ─────────────────────────────────── */}
      <section className="relative isolate flex min-h-[440px] items-center overflow-hidden bg-ink-900 md:min-h-[520px]">
        <Image
          src="/hero.webp"
          alt="Used vans for sale across the UK"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[85%_center] md:object-right"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-[rgba(15,23,42,0.55)] to-[rgba(15,23,42,0.75)]" />
        <Container className="relative w-full pb-8 pt-10 sm:pt-12">
          <h1 className="font-display text-[length:28px] font-extrabold leading-[1.05] tracking-[var(--tracking-display)] text-white md:text-[length:clamp(1.9rem,1.2rem+3vw,3rem)]">
            Van Sales UK – Used Vans for Sale from Dealers and Private Sellers
          </h1>
          <p className="mt-2 max-w-2xl text-[length:var(--text-md)] text-white/85">
            Find the right van. No nonsense.
          </p>
          <p className="mt-2 max-w-2xl text-[length:var(--text-md)] text-white/85">
            Vansales.com is the UK&apos;s independent van sales marketplace. Looking for a van for sale near you? Browse used vans from dealers, independent specialists and private sellers across the UK. Real photos, honest listings, and an HPI badge on every van that has been checked.
          </p>

          {/* Two halves: the search (unchanged) and a map preview. Stacked on mobile, side by side from lg. */}
          <div className="mt-5 grid gap-4 lg:grid-cols-2 lg:items-stretch">
            <div className="min-w-0">
              <HomeSearch total={total} picker={picker} />
            </div>
            <HomeMapPanel className="h-64 sm:h-80 lg:h-auto lg:min-h-[320px]" />
          </div>

          {/* Trust row */}
          <ul className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[length:var(--text-sm)] text-white/90">
            {[
              { label: "HPI-checked vans are marked", d: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z M9 12l2 2 4-4" },
              { label: "Private sellers list free", d: "M12 3v18 M16.5 7.5c-.8-1.2-2.4-2-4.5-2-2.5 0-4 1.2-4 3 0 4 8.5 2 8.5 6.2 0 1.8-1.7 3-4.5 3-2.2 0-3.9-.9-4.7-2.3" },
              { label: "No hidden fees", d: "M5 12.5l4.5 4.5L19 7.5" },
            ].map((t) => (
              <li key={t.label} className="inline-flex items-center gap-2">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d={t.d} /></svg>
                {t.label}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ── LATEST VANS (real vans only: nothing at all if there are none) ──── */}
      {listings.length > 0 && (
      <Container className="pt-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-[length:var(--text-xl)] font-bold text-ink-900">Latest vans</h2>
          <Link href="/vans" className="text-[length:var(--text-sm)] font-semibold text-brand-700 hover:underline">{all.total >= 20 ? `View all ${all.total.toLocaleString("en-GB")}` : "View all vans"} →</Link>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((l, i) => (
            <ListingCard key={l.id} listing={l} priority={i < 3} cardIndex={i} />
          ))}
        </div>
      </Container>
      )}

      <UsedVanSalesCopy liveModelSlugs={liveModelSlugs} liveBodyTypeSlugs={liveBodyTypeSlugs} />
      <WhyVansales />
      <VanBuyingGuide liveModelSlugs={liveModelSlugs} liveBodyTypeSlugs={liveBodyTypeSlugs} />

      {/* ── STATS ────────────────────────────────────────────────────────── */}
      {all.total >= 10 && (
      <Container className="pt-8">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-xl)] border border-border bg-border sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white px-5 py-4 text-center">
              <dd className="font-mono text-[length:var(--text-2xl)] font-bold text-ink-900">{s.value.toLocaleString("en-GB")}</dd>
              <dt className="mt-0.5 text-[length:var(--text-xs)] font-semibold uppercase tracking-wider text-ink-400">{s.label}</dt>
            </div>
          ))}
        </dl>
      </Container>
      )}


      {/* ── POPULAR MAKES ────────────────────────────────────────────────── */}
      {topMakes.length > 0 && (
        <Container className="pt-8">
          <h2 className="font-display text-[length:var(--text-lg)] font-bold text-ink-900">Popular makes</h2>
          <div className="-mx-[var(--gutter)] mt-3 overflow-x-auto px-[var(--gutter)] pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <ul className="flex w-max gap-2">
              {topMakes.map((m) => {
                const slug = getMakeByName(m.value)?.slug ?? slugify(m.value);
                return (
                  <li key={m.value}>
                    <Link
                      href={`/vans?v=${slug}`}
                      className="group inline-flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-pill)] border border-border bg-white py-1.5 pl-2 pr-4 text-[length:var(--text-sm)] font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-700"
                    >
                      <MakeLogo make={slug} name={m.value} size={28} />
                      {m.value}
                      <span className="font-mono text-[length:var(--text-xs)] font-normal text-ink-400">{m.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </Container>
      )}


      {/* ── LATEST NEWS AND GUIDES ───────────────────────────────────────── */}
      {(newestNews.length > 0 || newestGuides.length > 0) && (
        <Container className="grid gap-10 pt-10 md:grid-cols-2">
          <ContentLinks title="Latest van news" links={newestNews.map((n) => ({ href: `/van-news/${n.slug}`, label: n.title }))} />
          <ContentLinks title="Latest van guides" links={newestGuides.map((g) => ({ href: `/blog/${g.slug}`, label: g.title }))} />
        </Container>
      )}

      <HomeFaq />

      {/* ── SEARCH BY MAP ────────────────────────────────────────────────── */}
      <Container className="py-10">
        <Link
          href="/vans?view=map"
          className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-[var(--radius-2xl)] border border-border bg-ink-900 p-6 text-white shadow-[var(--shadow-md)] transition-transform hover:-translate-y-0.5 sm:p-8"
        >
          <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden style={{ backgroundImage: "radial-gradient(circle at 80% 40%, #f47c1e 0, transparent 38%), radial-gradient(circle, rgba(255,255,255,.18) 1px, transparent 1px)", backgroundSize: "auto, 26px 26px" }} />
          <div className="relative">
            <p className="font-display text-[length:var(--text-xl)] font-extrabold sm:text-[length:var(--text-2xl)]">Search by map</p>
            <p className="mt-1 max-w-md text-[length:var(--text-sm)] text-white/70">Find vans near you on a map. Drag it around and the list follows.</p>
          </div>
          <span className="relative inline-flex shrink-0 items-center gap-2 rounded-[var(--radius-md)] bg-white px-4 py-2.5 text-[length:var(--text-sm)] font-bold text-ink-900 group-hover:bg-accent-50">
            Open map <IconArrow width={14} height={14} />
          </span>
        </Link>
      </Container>

    </>
  );
}
