import { test } from "node:test";
import assert from "node:assert/strict";
import { withStockPhotos } from "./new-van-stock-photo.ts";
import type { Listing } from "./types";

const key = (l: { make: string; model: string }) => `${l.make}/${l.model}`.toLowerCase();
const van = (o: Partial<Listing> & { make: string; model: string; url: string }) =>
  ({ make: o.make, model: o.model, condition: "new", status: "active", images: [{ url: o.url, alt: "generic" }], ...o }) as unknown as Listing;
const stock = (o: Partial<Listing> & { make: string; model: string; url: string }) => van({ condition: "used", ...o });

test("a new van of a model with live Swiss Vans stock leads with the stock van's photo", () => {
  const [out] = withStockPhotos([van({ make: "Ford", model: "Transit", url: "https://g/generic.jpg" })], [stock({ make: "Ford", model: "Transit", url: "https://s/real.jpg" })], key);
  assert.equal(out.images[0].url, "https://s/real.jpg");
  assert.equal(out.images[1].url, "https://g/generic.jpg");
});

test("no stock of the model: the generic image is kept untouched", () => {
  const v = van({ make: "Kia", model: "PV5", url: "https://g/kia.jpg" });
  const [out] = withStockPhotos([v], [stock({ make: "Ford", model: "Transit", url: "https://s/real.jpg" })], key);
  assert.equal(out, v);
});

test("reserved, sold and photo-less stock never supplies a photo", () => {
  const v = van({ make: "Ford", model: "Transit", url: "https://g/generic.jpg" });
  const bad = [stock({ make: "Ford", model: "Transit", url: "https://s/a.jpg", status: "sold" }), stock({ make: "Ford", model: "Transit", url: "https://s/b.jpg", status: "reserved" }),
    stock({ make: "Ford", model: "Transit", url: "https://s/placeholder.jpg" })];
  assert.equal(withStockPhotos([v], bad, key)[0], v);
});

test("the first live van of the model wins", () => {
  const s = [stock({ make: "Ford", model: "Transit", url: "https://s/1.jpg" }), stock({ make: "Ford", model: "Transit", url: "https://s/2.jpg" })];
  assert.equal(withStockPhotos([van({ make: "Ford", model: "Transit", url: "https://g/x.jpg" })], s, key)[0].images[0].url, "https://s/1.jpg");
});
