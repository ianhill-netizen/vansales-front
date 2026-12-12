import { findUsedVanModel, usedVanPath } from "../used-vans/models.ts";
/**
 * New-van models with their own keyword title (and, when Swiss Vans holds none yet, a "coming soon, register interest" page). A model that is stocked uses this title too.
 * Originally: new-van models we publish a page for BEFORE Swiss Vans holds stock (it is the demand-capture page: "coming soon, register interest"). Pure data, no server imports.
 * Once the daily sync brings a matching van in, the same URL turns into the normal stock page (the title below still applies, it is the keyword title for that model).
 * Slugs are the /new-vans/{make}/{model} path segments.
 */
/** One published specification line: every one carries the page it was read from (Maxus UK's own site), so nothing is stated without a source. */
export interface SpecLine { group: string; label: string; value: string; sourceUrl: string }
export interface ComingSoonModel { make: string; makeSlug: string; model: string; modelSlug: string; title: string; h1: string; blurb: string; specs?: SpecLine[]; specsNote?: string }

export const COMING_SOON_MODELS: ComingSoonModel[] = [
  { make: "Kia", makeSlug: "kia", model: "PV5", modelSlug: "pv5", title: "Kia PV5 for sale | New Vans | Vansales", h1: "Kia PV5 for sale",
    blurb: "The Kia PV5 is Kia's new all-electric van, built on a dedicated platform for business use." },
  { make: "Kia", makeSlug: "kia", model: "PV5 Cargo", modelSlug: "pv5-cargo", title: "Kia PV5 Cargo for sale | New Vans | Vansales", h1: "Kia PV5 Cargo for sale",
    blurb: "The Kia PV5 Cargo is the panel-van version of Kia's new all-electric PV5, with a load area built for trade and fleet work." },
  { make: "Vauxhall", makeSlug: "vauxhall", model: "Vivaro", modelSlug: "vivaro", title: "New Vauxhall Vivaro for sale | New Vans | Vansales", h1: "New Vauxhall Vivaro for sale",
    blurb: "The Vauxhall Vivaro is a mid-size panel van, a common choice for trades and fleets." },
  { make: "Citroen", makeSlug: "citroen", model: "Dispatch", modelSlug: "dispatch", title: "New Citroen Dispatch for sale | New Vans | Vansales", h1: "New Citroen Dispatch for sale",
    blurb: "The Citroen Dispatch is a mid-size panel van, a common choice for trades and fleets." },
  { make: "Toyota", makeSlug: "toyota", model: "Proace", modelSlug: "proace", title: "New Toyota Proace for sale | New Vans | Vansales", h1: "New Toyota Proace for sale",
    blurb: "The Toyota Proace is a mid-size panel van, a common choice for trades and fleets." },
  { make: "Peugeot", makeSlug: "peugeot", model: "Expert", modelSlug: "expert", title: "New Peugeot Expert for sale | New Vans | Vansales", h1: "New Peugeot Expert for sale",
    blurb: "The Peugeot Expert is a mid-size panel van, a common choice for trades and fleets." },
  { make: "Volkswagen", makeSlug: "volkswagen", model: "ID. Buzz Cargo", modelSlug: "id-buzz-cargo", title: "New Volkswagen ID. Buzz Cargo for sale | New Vans | Vansales", h1: "New Volkswagen ID. Buzz Cargo for sale",
    blurb: "The Volkswagen ID. Buzz Cargo is VW's all-electric panel van." },
  // Specs: read directly from Maxus UK's own Deliver 9 / eDeliver 9 pages on 2026-12-12. Figures where those pages disagree with themselves or with another source (cargo volume, battery kWh) are left out on purpose.
  { make: "Maxus", makeSlug: "maxus", model: "Deliver 9", modelSlug: "deliver-9", title: "Maxus Deliver 9 for sale | New Vans | Vansales", h1: "Maxus Deliver 9 for sale",
    blurb: "The Maxus Deliver 9 is a van from Maxus, sold as a diesel and, as the eDeliver 9, an electric.",
    specsNote: "Specifications as published by Maxus UK, checked 12 December 2026. Figures are the maximum across the range; they vary by version, so check the exact van with Swiss Vans.",
    specs: [
      { group: "Deliver 9 (diesel)", label: "Engine", value: "2.0-litre turbo diesel", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/deliver-9/" },
      { group: "Deliver 9 (diesel)", label: "Maximum payload", value: "1,520 kg", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/deliver-9/" },
      { group: "Deliver 9 (diesel)", label: "Towing capacity", value: "2,800 kg", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/deliver-9/" },
      { group: "Deliver 9 (diesel)", label: "Body types", value: "Panel van (three lengths, four roof heights) and chassis cab (two lengths)", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/deliver-9/" },
      { group: "Deliver 9 (diesel)", label: "Drive", value: "Front- or rear-wheel drive", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/deliver-9/" },
      { group: "Deliver 9 (diesel)", label: "Warranty", value: "5-year factory warranty", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/deliver-9/" },
      { group: "eDeliver 9 (electric)", label: "Maximum WLTP range", value: "211 miles", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/edeliver-9/" },
      { group: "eDeliver 9 (electric)", label: "Maximum payload", value: "1,040 kg", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/edeliver-9/" },
      { group: "eDeliver 9 (electric)", label: "Battery options", value: "Three", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/edeliver-9/" },
      { group: "eDeliver 9 (electric)", label: "Warranty", value: "5-year factory warranty, 8-year high-voltage battery warranty", sourceUrl: "https://www.saicmaxus.co.uk/our-range/new-vans/edeliver-9/" },
    ] },
];

export const comingSoonFor = (makeSlug: string, modelSlug: string): ComingSoonModel | undefined => COMING_SOON_MODELS.find((m) => m.makeSlug === makeSlug && m.modelSlug === modelSlug);

/** The used-van page for the same model (e.g. /used-vans/volkswagen/id-buzz-cargo-for-sale), when the site has one: the new and used pages link to each other, each with its own title and content. */
export const usedPageFor = (makeSlug: string, modelSlug: string): string | undefined => { const u = findUsedVanModel(makeSlug, modelSlug); return u ? usedVanPath(u) : undefined; };
/** The new-van page for a used model (the reverse link), only for models listed above. */
export const newPageFor = (makeSlug: string, modelSlug: string): ComingSoonModel | undefined => comingSoonFor(makeSlug, modelSlug);
