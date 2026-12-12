import type { Listing } from "./types";
import { hasCardPhoto } from "./photo.ts";

/**
 * A new-van offer is a model/spec, not a unit, so its own picture is a generic manufacturer image (often small). Where Swiss Vans has LIVE stock of the same make and model, the card shows that
 * stock van's real lead photo instead; with none, the generic image stays. Pure (the key function is injected) so node tests can run it. Only the lead image is replaced; the offer's other images follow it.
 * Stock = Swiss Vans' own vans only (the caller passes just those), never reserved / sold / removed ones, and only ones with a real card photo.
 */
export function withStockPhotos(vans: Listing[], stock: Listing[], keyOf: (l: Pick<Listing, "make" | "model">) => string): Listing[] {
  const photoFor = new Map<string, Listing["images"][number]>();
  for (const s of stock) {
    if (s.status !== "active" || s.condition === "new" || !hasCardPhoto(s)) continue;
    const key = keyOf(s);
    if (!photoFor.has(key)) photoFor.set(key, s.images[0]);   // stock arrives in the catalogue's own order: the first live van of that model leads
  }
  return vans.map((v) => {
    const photo = photoFor.get(keyOf(v));
    return photo ? { ...v, images: [{ url: photo.url, alt: `${v.make} ${v.model}` }, ...v.images.filter((i) => i.url !== photo.url)] } : v;
  });
}
