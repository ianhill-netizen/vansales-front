import { cache } from "react";
import { fetchNewVanListings } from "./sources/vansales";
import { hasCardPhoto } from "./photo";
import type { Listing } from "./types";

/**
 * NEW vans (Swiss Vans only). Deliberately separate from the used catalogue (client.ts loadAll never sees these): one fetch of every new-van offer
 * (one per product: a model/spec with a stock count, ~340), grouped here for the /new-vans, /new-vans/{make} and /new-vans/{make}/{model} pages.
 * A failed fetch THROWS, so a page never renders "no new vans" off an outage (ISR keeps its last good copy; a dynamic render answers 5xx).
 * Dormant by design: until the importer has run there are none, and the pages say so honestly (noindex while empty).
 */
export const getNewVans = cache(async (): Promise<Listing[]> => {
  const all = await fetchNewVanListings();
  return all.filter((l) => l.condition === "new" && l.new_van && hasCardPhoto(l));   // same "no photo, no card" rule as the used grids
});

export { LEASE_DISCLOSURE, availabilityLabel, formatMonthly, groupMakes, groupModels, newVansPath } from "./new-van-format";
export type { NewVanGroup, NewVanModelGroup } from "./new-van-format";
