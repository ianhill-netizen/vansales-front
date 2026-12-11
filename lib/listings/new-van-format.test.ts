import test from "node:test";
import assert from "node:assert/strict";
import { availabilityLabel, formatMonthly, groupMakes, groupModels, newVansPath } from "./new-van-format.ts";
import type { Listing } from "./types.ts";

const van = (make: string, model: string, monthly: number | null, availability: "in_stock" | "on_order", n: number) =>
  ({ make, model, new_van: { availability, stock_count: n, lease_monthly_price: monthly, source_url: null } }) as unknown as Listing;

const vans = [van("Ford", "Transit Custom", 449, "in_stock", 3), van("Ford", "Transit Custom", 399.5, "on_order", 0), van("Ford", "Ranger", 520, "in_stock", 1), van("Volkswagen", "Transporter", null, "on_order", 0)];

test("monthly price is whole pounds, labelled From, and never invented", () => {
  assert.equal(formatMonthly(449), "From £449/month");
  assert.equal(formatMonthly(399.5), "From £400/month");
  assert.equal(formatMonthly(1234), "From £1,234/month");
  assert.equal(formatMonthly(null), "Ask for a quote");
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
