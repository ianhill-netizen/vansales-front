import test from "node:test";
import assert from "node:assert/strict";
import { newVanAvailabilityLd, newVanSeo, availabilityLabel, formatMonthly, groupMakes, groupModels, newVansPath } from "./new-van-format.ts";
import type { Listing } from "./types.ts";

const van = (make: string, model: string, monthly: number | null, availability: "in_stock" | "on_order", n: number) =>
  ({ make, model, new_van: { availability, stock_count: n, lease_monthly_price: monthly, source_url: null } }) as unknown as Listing;

const vans = [van("Ford", "Transit Custom", 449, "in_stock", 3), van("Ford", "Transit Custom", 399.5, "on_order", 0), van("Ford", "Ranger", 520, "in_stock", 1), van("Volkswagen", "Transporter", null, "on_order", 0)];

test("monthly price keeps the pence Dealski states, is labelled From, and is never invented", () => {
  assert.equal(formatMonthly(449), "From £449.00/month");
  assert.equal(formatMonthly(399.5), "From £399.50/month");
  assert.equal(formatMonthly(436.52), "From £436.52/month");
  assert.equal(formatMonthly(1234), "From £1,234.00/month");
  assert.equal(formatMonthly(null), "Call for price");
});

test("availability label: in stock (with count) or on order", () => {
  assert.equal(availabilityLabel(van("Ford", "T", 1, "in_stock", 3)), "3 in stock");
  assert.equal(availabilityLabel(van("Ford", "T", 1, "in_stock", 1)), "In stock");
  assert.equal(availabilityLabel(van("Ford", "T", 1, "on_order", 0)), "On order");
});

test("makes are grouped with offers, units, in-stock offers and the lowest monthly price", () => {
  const g = groupMakes(vans);
  assert.deepEqual(g.map((x) => [x.slug, x.offers, x.units, x.inStock, x.fromMonthly]), [["ford", 3, 4, 2, 399.5], ["volkswagen", 1, 0, 0, null]]);
});

test("models of one make, and the URL shapes", () => {
  const g = groupModels(vans, "ford");
  assert.deepEqual(g.map((x) => [x.slug, x.offers, x.fromMonthly]), [["transit-custom", 2, 399.5], ["ranger", 1, 520]]);
  assert.equal(newVansPath(), "/new-vans");
  assert.equal(newVansPath("ford"), "/new-vans/ford");
  assert.equal(newVansPath("ford", "transit-custom"), "/new-vans/ford/transit-custom");
});

const offer = (id: number, derivative: string, url: string | null) =>
  ({ id, make: "Ford", model: "Transit Custom", derivative, new_van: { availability: "in_stock", stock_count: 1, lease_monthly_price: 400, source_url: url } }) as unknown as Listing;

test("a listing with a swissvans.com page canonicalises to it and stays indexable", () => {
  const a = offer(1, "170 Hornet", "https://www.swissvans.com/product/ford-transit-custom-170-hornet");
  assert.deepEqual(newVanSeo(a, [a], "/listing/dealer-s-1"), { canonical: "https://www.swissvans.com/product/ford-transit-custom-170-hornet", noindex: false });
});

test("no swissvans.com page: self canonical, noindex only for a later near-duplicate of the same spec", () => {
  const first = offer(1, "170 Hornet", null), second = offer(2, "170 Hornet", null), other = offer(3, "320 Limited", null);
  const all = [first, second, other];
  assert.deepEqual(newVanSeo(first, all, "/listing/a"), { canonical: "/listing/a", noindex: false });
  assert.deepEqual(newVanSeo(second, all, "/listing/b"), { canonical: "/listing/b", noindex: true });
  assert.deepEqual(newVanSeo(other, all, "/listing/c"), { canonical: "/listing/c", noindex: false });
  const foreign = offer(4, "x", "https://evil.example/p");   // only a swissvans.com URL is ever a canonical
  assert.equal(newVanSeo(foreign, [foreign], "/listing/d").canonical, "/listing/d");
});

test("offer availability schema", () => {
  assert.equal(newVanAvailabilityLd("in_stock"), "https://schema.org/InStock");
  assert.equal(newVanAvailabilityLd("on_order"), "https://schema.org/BackOrder");
});
