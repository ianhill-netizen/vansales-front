/**
 * The standalone landing pages (including the two finance_sub guides). Pure data, no I/O. H1, meta title, meta description and canonical are fixed here; the body is vansales-backend's content_pages row (page_type guide), written by Gemini.
 * Keep the backend slugs in step with vansales-backend App\Support\LandingPageDefs.
 * `kind: "buying"` pages carry an ItemList of live stock; `kind: "guide"` pages carry an Article.
 * A landing page is a guide row in content_pages, so the blog would list it too: LANDING_BACKEND_SLUGS keeps it out of /blog and its sitemap, and /blog/{slug} is a 301 to the real URL (next.config.ts).
 */
export interface LandingLink { href: string; label: string }

export interface LandingDef {
  /** URL-safe key used by the route. */
  key: string;
  /** content_pages.slug in vansales-backend. */
  backendSlug: string;
  path: string;
  h1: string;
  title: string;
  description: string;
  kind: "buying" | "guide";
  eyebrow: string;
  /** Links UP to money pages (at least two each). */
  related: readonly LandingLink[];
  /** Buying pages only: which live listings belong on the page. */
  /** Buying pages only: the listings API price cap (GBP, inclusive). */
  maxPrice?: number;
  match?: (l: { fuel: string; location: { town: string; region: string; postcode_area?: string } }) => boolean;
}

const FINANCE: LandingLink = { href: "/van-finance", label: "Van finance" };

export const LANDING_PAGES: readonly LandingDef[] = [
  {
    key: "van-lease-deals", backendSlug: "van-lease-deals", path: "/van-lease-deals", kind: "guide", eyebrow: "Van leasing",
    h1: "Van Lease Deals: What You're Actually Getting",
    title: "Van Lease Deals UK | Vansales.com",
    description: "Straight talk on van lease deals in the UK — what to look for, what to avoid, and whether leasing beats buying for your business.",
    related: [FINANCE, { href: "/hire-purchase-vans", label: "Hire purchase vans" }, { href: "/used-vans/ford/transit-for-sale", label: "Used Ford Transit for sale" }, { href: "/used-vans/volkswagen/transporter-for-sale", label: "Used VW Transporter for sale" }],
  },
  {
    key: "electric-vans", backendSlug: "electric-vans", path: "/electric-vans", kind: "buying", eyebrow: "Electric vans",
    h1: "Electric Vans For Sale UK",
    title: "Used Electric Vans For Sale UK | Vansales.com",
    description: "Browse used electric vans for sale in the UK. Honest guide to range, charging, costs and which models are worth buying.",
    related: [FINANCE, { href: "/used-vans/vauxhall/vivaro-for-sale", label: "Used Vauxhall Vivaro for sale" }, { href: "/used-vans/mercedes-benz/sprinter-for-sale", label: "Used Mercedes Sprinter for sale" }, { href: "/vans/ulez", label: "ULEZ-compliant vans" }],
    match: (l) => /electric/i.test(l.fuel),
  },
  {
    key: "london", backendSlug: "vans-for-sale-london", path: "/vans-for-sale/london", kind: "buying", eyebrow: "Vans by region",
    h1: "Used Vans For Sale in London",
    title: "Vans For Sale London | Used Commercial Vans | Vansales.com",
    description: "Used vans for sale in London. ULEZ-compliant stock, Euro 6 diesel and electric vans from verified dealers. Honest London van buying guide.",
    related: [FINANCE, { href: "/used-vans/ford/transit-custom-for-sale", label: "Used Ford Transit Custom for sale" }, { href: "/used-vans/vauxhall/vivaro-for-sale", label: "Used Vauxhall Vivaro for sale" }, { href: "/vans/ulez", label: "ULEZ-compliant vans" }],
    match: (l) => /london/i.test(`${l.location.region} ${l.location.town}`),
  },
  {
    key: "hire-purchase-vans", backendSlug: "hire-purchase-vans", path: "/hire-purchase-vans", kind: "guide", eyebrow: "Van finance",
    h1: "Hire Purchase Vans UK",
    title: "Hire Purchase Vans | Van Finance | Vansales.com",
    description: "Hire purchase vans explained. Fixed monthly payments, you own it at the end. How HP van finance works and what to expect.",
    related: [FINANCE, { href: "/van-lease-deals", label: "Van lease deals" }, { href: "/used-vans/ford/transit-custom-for-sale", label: "Used Ford Transit Custom for sale" }],
  },
  {
    key: "wales", backendSlug: "vans-for-sale-wales", path: "/vans-for-sale/wales", kind: "buying", eyebrow: "Vans by region",
    h1: "Used Vans For Sale in Wales",
    title: "Vans For Sale Wales | Used Commercial Vans | Vansales.com",
    description: "Used vans for sale in Wales. Browse stock from verified dealers. Local buying guide covering Cardiff, Swansea, Newport and beyond.",
    related: [FINANCE, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "/used-vans/ford/transit-custom-for-sale", label: "Used Ford Transit Custom for sale" }, { href: "/used-vans/body-type/4x4-for-sale", label: "Used 4x4 vans for sale" }],
    match: (l) => /wales|cardiff|swansea|newport|wrexham/i.test(`${l.location.region} ${l.location.town}`) || ["CF", "SA", "NP", "LL"].includes((l.location.postcode_area ?? "").toUpperCase()),
  },
  {
    key: "bristol", backendSlug: "vans-for-sale-bristol", path: "/vans-for-sale/bristol", kind: "buying", eyebrow: "Vans by region",
    h1: "Used Vans For Sale in Bristol",
    title: "Vans For Sale Bristol | Used Commercial Vans | Vansales.com",
    description: "Used vans for sale in Bristol. CAZ-compliant stock, Euro 6 diesel and electric vans. Honest Bristol van buying guide.",
    related: [FINANCE, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "/used-vans/vauxhall/vivaro-for-sale", label: "Used Vauxhall Vivaro for sale" }, { href: "/vans/ulez", label: "ULEZ-compliant vans" }],
    match: (l) => /bristol/i.test(`${l.location.region} ${l.location.town}`) || (l.location.postcode_area ?? "").toUpperCase() === "BS",
  },
  {
    key: "vans-for-sale-under-5000", backendSlug: "vans-for-sale-under-5000", path: "/vans-for-sale-under-5000", kind: "buying", eyebrow: "Budget", maxPrice: 4999,
    h1: "Used Vans For Sale Under £5,000",
    title: "Vans For Sale Under £5000 | Used Vans UK | Vansales.com",
    description: "Used vans for sale under £5,000. Browse affordable stock and read our honest guide to what your budget actually gets you.",
    related: [FINANCE, { href: "/vans-for-sale-under-10000", label: "Used vans under £10,000" }, { href: "/used-vans/ford/transit-connect-for-sale", label: "Used Ford Transit Connect for sale" }, { href: "/used-vans/ford/transit-for-sale", label: "Used Ford Transit for sale" }],
  },
  {
    key: "vans-for-sale-under-10000", backendSlug: "vans-for-sale-under-10000", path: "/vans-for-sale-under-10000", kind: "buying", eyebrow: "Budget", maxPrice: 9999,
    h1: "Used Vans For Sale Under £10,000",
    title: "Vans For Sale Under £10000 | Used Vans UK | Vansales.com",
    description: "Used vans for sale under £10,000. Browse stock and read our guide to the best used vans at this budget in 2026.",
    related: [FINANCE, { href: "/vans-for-sale-under-15000", label: "Used vans under £15,000" }, { href: "/used-vans/ford/transit-custom-for-sale", label: "Used Ford Transit Custom for sale" }, { href: "/used-vans/volkswagen/transporter-for-sale", label: "Used VW Transporter for sale" }],
  },
  {
    key: "vans-for-sale-under-15000", backendSlug: "vans-for-sale-under-15000", path: "/vans-for-sale-under-15000", kind: "buying", eyebrow: "Budget", maxPrice: 14999,
    h1: "Used Vans For Sale Under £15,000",
    title: "Vans For Sale Under £15000 | Used Vans UK | Vansales.com",
    description: "Used vans for sale under £15,000. The sweet spot budget. Browse stock and read our guide to the best used van value in 2026.",
    related: [FINANCE, { href: "/van-lease-deals", label: "Van lease deals" }, { href: "/used-vans/ford/transit-custom-for-sale", label: "Used Ford Transit Custom for sale" }, { href: "/used-vans/mercedes-benz/sprinter-for-sale", label: "Used Mercedes Sprinter for sale" }],
  },
  {
    key: "bad-credit-van-finance", backendSlug: "bad-credit-van-finance", path: "/bad-credit-van-finance", kind: "guide", eyebrow: "Van finance",
    h1: "Bad Credit Van Finance",
    title: "Bad Credit Van Finance UK | Vansales.com",
    description: "Van finance with a poor credit history: how it works, who can apply, what to watch for and how to apply. A plain guide for tradespeople.",
    related: [FINANCE, { href: "/hire-purchase-vans", label: "Hire purchase vans" }, { href: "/van-lease-deals", label: "Van lease deals" }, { href: "/van-finance-calculator", label: "Van finance calculator" }],
  },
  {
    key: "van-finance-calculator", backendSlug: "van-finance-calculator", path: "/van-finance-calculator", kind: "guide", eyebrow: "Van finance",
    h1: "Van Finance Calculator",
    title: "Van Finance Calculator UK | Vansales.com",
    description: "How a van finance calculator works, what to put in it and how to read the result. A plain guide for tradespeople and small businesses.",
    related: [FINANCE, { href: "/hire-purchase-vans", label: "Hire purchase vans" }, { href: "/bad-credit-van-finance", label: "Bad credit van finance" }, { href: "/used-vans/ford/transit-custom-for-sale", label: "Used Ford Transit Custom for sale" }],
  },
  {
    key: "manchester", backendSlug: "vans-for-sale-manchester", path: "/vans-for-sale/manchester", kind: "buying", eyebrow: "Vans by region",
    h1: "Used Vans For Sale in Manchester",
    title: "Vans For Sale Manchester | Used Vans | Vansales.com",
    description: "Used vans for sale in Manchester. Browse stock from verified dealers. Local buying guide covering Manchester, Salford, Stockport and Bolton.",
    related: [FINANCE, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "/used-vans/ford/transit-custom-for-sale", label: "Used Ford Transit Custom for sale" }, { href: "/vans-for-sale/leeds", label: "Used vans for sale in Leeds" }],
    match: (l) => /\b(manchester|salford|stockport|oldham|bolton|rochdale|wigan|trafford|tameside|greater manchester)\b/i.test(`${l.location.region} ${l.location.town}`) || ["M", "SK", "OL", "BL", "WN"].includes((l.location.postcode_area ?? "").toUpperCase()),
  },
  {
    key: "birmingham", backendSlug: "vans-for-sale-birmingham", path: "/vans-for-sale/birmingham", kind: "buying", eyebrow: "Vans by region",
    h1: "Used Vans For Sale in Birmingham",
    title: "Vans For Sale Birmingham | Used Vans | Vansales.com",
    description: "Used vans for sale in Birmingham. Browse stock from verified dealers. Local buying guide covering Birmingham, Wolverhampton, Solihull and the Black Country.",
    related: [FINANCE, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "/used-vans/ford/transit-for-sale", label: "Used Ford Transit for sale" }, { href: "/vans-for-sale/manchester", label: "Used vans for sale in Manchester" }],
    match: (l) => /\b(birmingham|solihull|wolverhampton|walsall|dudley|west bromwich|sandwell|west midlands)\b/i.test(`${l.location.region} ${l.location.town}`) || ["B", "WV", "DY", "WS"].includes((l.location.postcode_area ?? "").toUpperCase()),
  },
  {
    key: "leeds", backendSlug: "vans-for-sale-leeds", path: "/vans-for-sale/leeds", kind: "buying", eyebrow: "Vans by region",
    h1: "Used Vans For Sale in Leeds",
    title: "Vans For Sale Leeds | Used Commercial Vans | Vansales.com",
    description: "Used vans for sale in Leeds. Browse stock from verified dealers. Local buying guide covering Leeds, Bradford, Wakefield and Huddersfield.",
    related: [FINANCE, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "/used-vans/vauxhall/vivaro-for-sale", label: "Used Vauxhall Vivaro for sale" }, { href: "/vans-for-sale/manchester", label: "Used vans for sale in Manchester" }],
    match: (l) => /\b(leeds|bradford|wakefield|huddersfield|halifax|west yorkshire)\b/i.test(`${l.location.region} ${l.location.town}`) || ["LS", "BD", "WF", "HX", "HD"].includes((l.location.postcode_area ?? "").toUpperCase()),
  },
  {
    key: "scotland", backendSlug: "vans-for-sale-scotland", path: "/vans-for-sale/scotland", kind: "buying", eyebrow: "Vans by region",
    h1: "Used Vans For Sale in Scotland",
    title: "Vans For Sale Scotland | Used Commercial Vans | Vansales.com",
    description: "Used vans for sale in Scotland. Browse stock from verified dealers. Local buying guide covering Glasgow, Edinburgh, Aberdeen and Dundee.",
    related: [FINANCE, { href: "/used-vans/body-type/4x4-for-sale", label: "Used 4x4 vans for sale" }, { href: "/used-vans/toyota/hilux-for-sale", label: "Used Toyota Hilux for sale" }, { href: "/electric-vans", label: "Used electric vans for sale" }],
    match: (l) => /\b(scotland|glasgow|edinburgh|aberdeen|dundee|inverness|stirling|perth|fife|lanarkshire|ayrshire)\b/i.test(`${l.location.region} ${l.location.town}`) || ["AB", "DD", "DG", "EH", "FK", "G", "HS", "IV", "KA", "KW", "KY", "ML", "PA", "PH", "TD", "ZE"].includes((l.location.postcode_area ?? "").toUpperCase()),
  },
  {
    key: "byd-vans-uk", backendSlug: "byd-vans-uk", path: "/byd-vans-uk", kind: "guide", eyebrow: "Van brands",
    h1: "BYD Vans UK",
    title: "BYD Vans UK | Vansales.com",
    description: "BYD vans in the UK: the range, who buys them, how they compare with established rivals, warranty and parts, and finance options.",
    related: [FINANCE, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "/used-vans/byd", label: "Used BYD vans for sale" }, { href: "https://vansales.com/", label: "Used vans for sale" }],
  },
  {
    key: "maxus-vans-uk", backendSlug: "maxus-vans-uk", path: "/maxus-vans-uk", kind: "guide", eyebrow: "Van brands",
    h1: "Maxus Vans UK",
    title: "Maxus Vans UK | Vansales.com",
    description: "Maxus vans in the UK: the range, who buys them, how they compare with established rivals, warranty and parts, and finance options.",
    related: [FINANCE, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "/used-vans/maxus", label: "Used Maxus vans for sale" }, { href: "https://vansales.com/", label: "Used vans for sale" }],
  },
  {
    key: "leapmotor-vans-uk", backendSlug: "leapmotor-vans-uk", path: "/leapmotor-vans-uk", kind: "guide", eyebrow: "Van brands",
    h1: "Leapmotor Vans UK",
    title: "Leapmotor Vans UK | Vansales.com",
    description: "Leapmotor vans in the UK: the range, who buys them, how they compare with established rivals, warranty and parts, and finance options.",
    related: [FINANCE, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "https://vansales.com/", label: "Used vans for sale" }],
  },
  {
    key: "changan-vans-uk", backendSlug: "changan-vans-uk", path: "/changan-vans-uk", kind: "guide", eyebrow: "Van brands",
    h1: "Changan Vans UK",
    title: "Changan Vans UK | Vansales.com",
    description: "Changan vans in the UK: the range, who buys them, how they compare with established rivals, warranty and parts, and finance options.",
    related: [FINANCE, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "https://vansales.com/", label: "Used vans for sale" }],
  },
  {
    key: "sell-van-quickly", backendSlug: "sell-van-quickly", path: "/sell-van-quickly", kind: "guide", eyebrow: "Selling your van",
    h1: "Sell My Van Quickly",
    title: "Sell My Van Quickly UK | Vansales.com",
    description: "Need to sell your van fast? The quickest routes in the UK, realistic timelines, what speed costs you and the red flags to avoid.",
    related: [FINANCE, { href: "/sell-my-van", label: "Sell my van" }, { href: "/van-valuation", label: "Van valuation" }, { href: "/part-exchange-van", label: "Part exchange van" }, { href: "https://vansales.com/", label: "Used vans for sale" }],
  },
  {
    key: "part-exchange-van", backendSlug: "part-exchange-van", path: "/part-exchange-van", kind: "guide", eyebrow: "Selling your van",
    h1: "Part Exchange Van",
    title: "Part Exchange Van UK | Vansales.com",
    description: "Part exchange a van: how it works, how dealers value it, when it makes sense, how to negotiate and what happens to finance.",
    related: [FINANCE, { href: "/sell-my-van", label: "Sell my van" }, { href: "/van-valuation", label: "Van valuation" }, { href: "/sell-van-quickly", label: "Sell my van quickly" }, { href: "https://vansales.com/", label: "Used vans for sale" }],
  },
  {
    key: "van-news-uk", backendSlug: "van-news-uk", path: "/van-news-uk", kind: "guide", eyebrow: "Van news",
    h1: "Van News",
    title: "Van News UK: Latest Commercial Van News | Vansales.com",
    description: "UK van news hub: new launches, electric van rules, ULEZ and clean air zones, fuel costs, van theft and DVLA changes, and what they mean for buying and selling.",
    related: [FINANCE, { href: "/van-news", label: "Latest van news articles" }, { href: "/van-reviews", label: "Van reviews" }, { href: "/new-vans", label: "New vans from Swiss Vans" }, { href: "/new-vans-2026", label: "New vans 2026" }, { href: "https://vansales.com/", label: "Used vans for sale" }],
  },
  {
    key: "new-vans-2026", backendSlug: "new-vans-2026", path: "/new-vans-2026", kind: "guide", eyebrow: "New vans",
    h1: "New Vans 2026",
    title: "New Vans 2026: Launches, Electric and Value | Vansales.com",
    description: "New vans in 2026: the big launches, who is investing in their ranges, the shift to electric, new safety rules, best value and whether to buy new or used.",
    related: [FINANCE, { href: "/van-reviews", label: "Van reviews" }, { href: "/van-news-uk", label: "Van news" }, { href: "/electric-vans", label: "Used electric vans for sale" }, { href: "https://vansales.com/", label: "Used vans for sale" }],
  },
];

/**
 * Guide rows whose real page is a hand-built route that is NOT a landing page: /van-reviews (app/(main)/van-reviews/page.tsx, in the nav and the sitemap already) shows the backend `van-reviews` body under its own
 * content. They stay out of /blog and /blog/{slug} is a 301 to the real URL (next.config.ts), exactly like the landing pages.
 */
// The accessory pages' backend rows (lib/accessories.ts) are hand-built routes too: kept out of /blog, /blog/{slug} is a 301 to the real URL.
const ACCESSORY_REDIRECTS: Record<string, string> = Object.fromEntries([
  ["van-accessories", "/van-accessories"],
  ...["transit-custom", "transit", "transporter", "caddy", "vivaro", "sprinter"].map((s) => [`accessory-van-alloy-wheels-${s}`, `/van-accessories/van-alloy-wheels/${s}`]),
  ...["van-racking", "van-ply-lining", "van-roof-racks", "van-bulkheads", "van-tool-storage", "van-security", "van-seat-covers-and-mats", "van-alloy-wheels", "van-dash-cams", "van-conversions"].map((s) => [`accessory-${s}`, `/van-accessories/${s}`]),
]);

// The insurance rows' backend slugs (lib/insurance.ts): hub "insurance-hub" and "insurance-{slug}" are hand-built routes too.
const INSURANCE_REDIRECTS: Record<string, string> = Object.fromEntries([
  ["insurance-hub", "/van-insurance"],
  ...["fleet", "commercial", "short-term", "classic", "electric", "insurance-groups", "tools-in-transit", "transporter", "transit", "transit-custom", "vivaro", "sprinter", "caddy"].map((s) => [`insurance-${s}`, `/van-insurance/${s}`]),
]);

// The old accessory blog posts, folded into /van-accessories (2026-11-13). Their text was not merged: the facts they state are inconsistent or unsourced (see the PR), so the new pages stand on their own. used-campervan-conversion-buying-guide stays.
const ACCESSORY_BLOG_REDIRECTS: Record<string, string> = {
  "van-racking-and-conversions": "/van-accessories/van-racking",
  "transit-custom-sport-accessories": "/van-accessories",
  "top-vw-crafter-accessories-for-enhanced-van-styling": "/van-accessories",
  "top-ford-ranger-accessories-for-the-ultimate-wildtrak-experience": "/van-accessories",
  "top-ford-ranger-canopy-options-for-your-wildtrak": "/van-accessories",
  "mercedes-vito-alloy-wheels": "/van-accessories/van-alloy-wheels",
  "best-citroen-berlingo-van-roof-rack-options-for-2023": "/van-accessories/van-roof-racks",
  "vw-crafter-conversion-turn-your-van-into-a-dream-camper": "/van-accessories/van-conversions",
};

// The 33 thin or overlapping posts folded into the page that answers the same search (2026-11-13, 61 posts -> 28 live). Held (not touched): anything with more than 20 Search Console clicks in the last 90 days (only the Defender tax post, 34).
const CONSOLIDATED_BLOG_REDIRECTS: Record<string, string> = {
  "chart-your-own-course-van-finance-for-self-employed-entrepreneurs": "/van-finance",
  "exclusive-new-van-deals-0-finance-ford-promotions": "/van-finance",
  "ford-transit-finance": "/van-finance",
  "ford-van-finance-custom-plans-for-your-needs": "/van-finance",
  "ford-transit-custom-sport-finance": "/van-finance",
  "vw-transporter-finance-offers": "/van-finance",
  "short-term-business-loan": "/van-finance",
  "van-finance-options-explained": "/van-finance",   // 2026-12-02: this post, not /van-finance, was the page Google ranked for "van finance" (pos 20.6)
  "cheap-van-leasing-no-deposit-best-deals-compared": "/van-lease-deals",
  "how-much-to-lease-a-van-per-month-a-comprehensive-guide": "/van-lease-deals",
  "top-business-van-lease-deals-for-2024-affordable-options": "/van-lease-deals",
  "vw-van-lease-best-deals-for-business-and-personal-use": "/van-lease-deals",
  "new-van-deals": "/van-lease-deals",
  "reliable-luton-box-van-hire-with-tail-lift-available-now": "/used-vans/body-type/luton-for-sale",
  "is-a-land-rover-defender-a-commercial-vehicle-find-out-here": "/used-vans/land-rover/defender-for-sale",
  "land-rover-defender-commercial-interior": "/used-vans/land-rover/defender-for-sale",
  "land-rover-defender-commercial-price-guide": "/used-vans/land-rover/defender-for-sale",
  "where-are-land-rovers-made-uncovering-the-defenders-origin": "/used-vans/land-rover/defender-for-sale",
  "2024-ford-transit-custom-sport-whats-new-and-improved": "/used-vans/ford/transit-custom-for-sale",
  "ford-transit-custom-sport-colours": "/used-vans/ford/transit-custom-for-sale",
  "ford-transit-custom-sport-interior": "/used-vans/ford/transit-custom-for-sale",
  "ford-transit-custom-interior": "/used-vans/ford/transit-custom-for-sale",
  "ford-transit-custom-length": "/blog/complete-guide-to-ford-transit-custom-dimensions",
  "roof-height-options-for-ford-transit-custom-which-one-is-right-for-you": "/blog/complete-guide-to-ford-transit-custom-dimensions",
  "id-buzz-cargo-the-future-of-electric-commercial-vans": "/used-vans/volkswagen/id-buzz-cargo-for-sale",
  "ford-transit-center-your-one-stop-shop-for-vans": "/used-vans/ford/transit-for-sale",
  "vw-bridgend-your-destination-for-quality-volkswagen-cars": "/dealers/bridgend",
  "berlingo-van-for-sale-great-prices-and-selection": "/used-vans/citroen/berlingo-for-sale",
  "affordable-dropside-vans-for-sale": "/used-vans/body-type/dropside-for-sale",
  "find-your-vw-transporter-sportline-black-edition-for-sale-today": "/used-vans/volkswagen/transporter-for-sale",
  "vans-for-sale-near-me": "/vans",
  "a-guide-to-buying-vans-for-sale-no-vat": "/used-vans/body-type/no-vat-vans-for-sale",
  "who-makes-maxus-vans": "/maxus-vans-uk",
  "ford-ranger-raptor-ultimate-4x4-off-road-experience": "/used-vans/ford/ranger-for-sale",
};

export const HAND_BUILT_GUIDE_SLUGS: Readonly<Record<string, string>> = {
  "van-reviews": "/van-reviews",
  "used-van-warranty-options": "/van-warranty",
  "used-van-warranty-guide-uk": "/van-warranty",
  // The insurance posts are folded into the information-only insurance hub (2026-11-13); /blog/{slug} is a 301.
  "van-insurance-explained": "/van-insurance",
  "used-van-insurance-tips": "/van-insurance",
  "used-van-insurance-guide-uk": "/van-insurance",
  "get-temporary-van-insurance-quotes-save-today": "/van-insurance/short-term",
  ...ACCESSORY_REDIRECTS,
  ...ACCESSORY_BLOG_REDIRECTS,
  ...CONSOLIDATED_BLOG_REDIRECTS,
  ...INSURANCE_REDIRECTS,
};

export const LANDING_BACKEND_SLUGS: ReadonlySet<string> = new Set([...LANDING_PAGES.map((p) => p.backendSlug), ...Object.keys(HAND_BUILT_GUIDE_SLUGS)]);

/** /vans-for-sale/{region}: the regions that have a page. */
export const REGION_KEYS: readonly string[] = ["london", "wales", "bristol", "manchester", "birmingham", "leeds", "scotland"];

export const findLanding = (key: string) => LANDING_PAGES.find((p) => p.key === key);
export const findRegion = (region: string) => (REGION_KEYS.includes(region) ? findLanding(region) : undefined);
