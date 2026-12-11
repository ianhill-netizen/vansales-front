/**
 * New-van models we publish a page for BEFORE Swiss Vans holds stock (it is the demand-capture page: "coming soon, register interest"). Pure data, no server imports.
 * Once the daily sync brings a matching van in, the same URL turns into the normal stock page (the title below still applies, it is the keyword title for that model).
 * Slugs are the /new-vans/{make}/{model} path segments.
 */
export interface ComingSoonModel { make: string; makeSlug: string; model: string; modelSlug: string; title: string; h1: string; blurb: string }

export const COMING_SOON_MODELS: ComingSoonModel[] = [
  { make: "Kia", makeSlug: "kia", model: "PV5", modelSlug: "pv5", title: "Kia PV5 for sale | New Vans | Vansales", h1: "Kia PV5 for sale",
    blurb: "The Kia PV5 is Kia's new all-electric van, built on a dedicated platform for business use." },
  { make: "Kia", makeSlug: "kia", model: "PV5 Cargo", modelSlug: "pv5-cargo", title: "Kia PV5 Cargo for sale | New Vans | Vansales", h1: "Kia PV5 Cargo for sale",
    blurb: "The Kia PV5 Cargo is the panel-van version of Kia's new all-electric PV5, with a load area built for trade and fleet work." },
];

export const comingSoonFor = (makeSlug: string, modelSlug: string): ComingSoonModel | undefined => COMING_SOON_MODELS.find((m) => m.makeSlug === makeSlug && m.modelSlug === modelSlug);
