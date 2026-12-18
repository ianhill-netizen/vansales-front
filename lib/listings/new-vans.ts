import { cache } from "react";
import { bailOutOfPrerenderIfBuilding } from "@/lib/build-resilience";
import { fetchNewVanListings } from "./sources/vansales";
import { hasCardPhoto } from "./photo";
import { getListings } from "./client";
import { SWISS_VANS_SLUG, isSwissVans } from "./finance-scope";
import { withStockPhotos } from "./new-van-stock-photo";
import { slugify } from "./slug";
import { resolveModelSlug } from "@/lib/models/image";
import type { Listing } from "./types";

/**
 * NEW vans (Swiss Vans only). Deliberately separate from the used catalogue (client.ts loadAll never sees these): one fetch of every new-van offer
 * (one per product: a model/spec with a stock count, ~340), grouped here for the /new-vans, /new-vans/{make} and /new-vans/{make}/{model} pages.
 * A failed fetch THROWS, so a page never renders "no new vans" off an outage (ISR keeps its last good copy; a dynamic render answers 5xx).
 * Dormant by design: until the importer has run there are none, and the pages say so honestly (noindex while empty).
 */
export const getNewVans = cache(async (): Promise<Listing[]> => {
  const all = await fetchNewVanListings().catch(async (err: unknown) => {
    await bailOutOfPrerenderIfBuilding(`new vans fetch failed (${err instanceof Error ? err.message : "unknown"})`);
    throw err;
  });

  const vans = all.filter((l) => l.condition === "new" && l.new_van && hasCardPhoto(l));   // same "no photo, no card" rule as the used grids
  // Where Swiss Vans has live stock of the model, the card shows that van's real photo, not the generic one. A stock lookup failure keeps the generic images (never breaks the page).
  const stock = await getListings({ dealer: SWISS_VANS_SLUG }).then((r) => r.listings.filter(isSwissVans)).catch(() => []);
  return withStockPhotos(vans, stock, modelKey);
});

const modelKey = (l: { make: string; model: string }) => { const r = resolveModelSlug(l.make, l.model); return `${slugify(l.make)}/${r?.modelSlug ?? slugify(l.model)}`; };

export { LEASE_DISCLOSURE, availabilityLabel, formatMonthly, groupMakes, groupModels, newVansPath } from "./new-van-format";
export type { NewVanGroup, NewVanModelGroup } from "./new-van-format";
