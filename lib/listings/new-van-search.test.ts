import { canonicalNewVanMake } from "./new-van-format.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { quoteQuery, filterNewVans, filterQuery, hasNarrowing, newVanTitles, paginate, parseNewVanFilters, searchOptions } from "./new-van-search.ts";
import type { OfferRow } from "./new-van-search.ts";


const v = (id: number, make: string, model: string, body: string, monthly: number | null, availability: "in_stock" | "on_order", stock: number): OfferRow =>
  ({ id: String(id), slug: `s-${id}`, title: `${make} ${model}`, make, model, body, monthly, availability, stock, image: "", alt: "" });
const vans = [v(1, "Ford", "Transit Custom", "Panel van", 449, "in_stock", 3), v(2, "Ford", "Ranger", "Pickup", 520, "on_order", 0), v(3, "Volkswagen", "Transporter", "Panel van", null, "in_stock", 1), v(4, "Ford", "Transit Custom", "Crew van", 399, "on_order", 0)];
const ids = (l: OfferRow[]) => l.map((x) => x.id);

test("params are parsed defensively", () => {
  assert.deepEqual(parseNewVanFilters({ make: "Ford", maxMonthly: "450", sort: "bogus", page: "0", availability: "x", model: "a b" }), { make: "ford", models: ["a-b"].slice(0, 0), body: undefined, delivery: "", maxMonthly: 450, sort: "price-asc", page: 1, mileage: undefined, term: undefined, fleet: 1 });
  assert.equal(parseNewVanFilters({ maxMonthly: "9999999" }).maxMonthly, undefined);
  assert.equal(parseNewVanFilters({ page: "3", sort: "stock" }).page, 3);
});

test("filters narrow by make, model, body, availability and monthly price", () => {
  const f = (o: object) => parseNewVanFilters(o as never);
  assert.deepEqual(ids(filterNewVans(vans, f({ make: "ford" }))), ["4", "1", "2"]);
  assert.deepEqual(ids(filterNewVans(vans, f({ make: "ford", model: "ranger,transit-custom" }))), ["4", "1", "2"]);
  assert.deepEqual(ids(filterNewVans(vans, f({ make: "ford", model: "transit-custom,ranger", body: "panel-van" }))), ["1"]);
  assert.deepEqual(ids(filterNewVans(vans, f({ delivery: "in_stock" }))), ["1", "3"]);
  assert.deepEqual(ids(filterNewVans(vans, f({ maxMonthly: "450" }))), ["4", "1"]);   // an unpriced offer never matches a price cap
});

test("sorting: price asc/desc with unpriced last, and most stock", () => {
  assert.deepEqual(ids(filterNewVans(vans, parseNewVanFilters({ sort: "price-asc" }))), ["4", "1", "2", "3"]);
  assert.deepEqual(ids(filterNewVans(vans, parseNewVanFilters({ sort: "price-desc" }))), ["2", "1", "4", "3"]);
  assert.deepEqual(ids(filterNewVans(vans, parseNewVanFilters({ sort: "stock" }))).slice(0, 2), ["1", "3"]);
});

test("pagination clamps, options narrow models to the make, query strings round-trip", () => {
  const p = paginate([1, 2, 3, 4, 5], 9, 2);
  assert.deepEqual(p, { items: [5], page: 3, pages: 3, total: 5 });
  const o = searchOptions(vans, parseNewVanFilters({ make: "ford" }));
  assert.deepEqual(o.models.map((x) => [x.value, x.count]), [["ranger", 1], ["transit-custom", 2]]);
  assert.equal(quoteQuery(parseNewVanFilters({ mileage: "15000", term: "36", fleet: "3" })), "?mileage=15000&term=36&fleet=3");
  assert.equal(quoteQuery(parseNewVanFilters({ mileage: "123", term: "7" })), "");
  assert.deepEqual(o.makes.map((x) => x.value), ["ford", "volkswagen"]);
  const f = parseNewVanFilters({ make: "ford", sort: "stock", page: "2" });
  assert.equal(filterQuery(f), "?make=ford&sort=stock&page=2");
  assert.equal(filterQuery(f, { page: 1, make: undefined }), "?sort=stock");
  assert.equal(hasNarrowing(parseNewVanFilters({ sort: "stock", page: "2" })), false);
});

test("keyword title patterns", () => {
  assert.equal(newVanTitles.hub().title, "New Van Sales UK | Vansales.com");
  assert.equal(newVanTitles.make("Volkswagen").title, "New Volkswagen Vans for Sale | Vansales");
  assert.equal(newVanTitles.model("Ford", "Transit Custom").title, "New Ford Transit Custom for Sale | Vansales");
  assert.equal(newVanTitles.model("Ford", "Transit Custom").h1, "New Ford Transit Custom for sale");
});

test("make spellings merge: VW is Volkswagen, Mercedes is Mercedes-Benz", () => {
  assert.equal(canonicalNewVanMake("VW"), "Volkswagen");
  assert.equal(canonicalNewVanMake("Volkswagen"), "Volkswagen");
  assert.equal(canonicalNewVanMake("Mercedes"), "Mercedes-Benz");
  assert.equal(canonicalNewVanMake("Mercedes-Benz"), "Mercedes-Benz");
  assert.equal(canonicalNewVanMake("Ford"), "Ford");
});
