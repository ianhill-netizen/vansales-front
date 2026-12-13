import test from "node:test";
import assert from "node:assert/strict";
import { parseItem, parseBody, productSlug, fetchBestPrices } from "./dealski-best-price.ts";

const found = (slug: string, ex: number | string, label = "£436.52/mo ex VAT · 60 months · 10,000 miles · 3 upfront · factory order", detail = "60 months · 10,000 miles · 3 upfront · factory order") =>
  ({ ref: { slug }, match: "exact", found: true, price_label: null, monthly_ex_vat: ex, monthly_inc_vat: 1, basis_label: label, basis_detail: detail, price_source: "factory_order" });
const none = (slug: string, match = "conversion") => ({ ref: { slug }, match, found: false, price_label: "Call for price", monthly_ex_vat: null, monthly_inc_vat: null, basis_label: null, basis_detail: null });

test("a found item keeps Dealski's exact figure and its basis", () => {
  assert.deepEqual(parseItem(found("a", 436.52)), { monthly: 436.52, basisDetail: "60 months · 10,000 miles · 3 upfront · factory order", basisLabel: "£436.52/mo ex VAT · 60 months · 10,000 miles · 3 upfront · factory order" });
  assert.equal(parseItem(found("a", "436.5200"))?.monthly, 436.52);
});

test("Call for price, a zero or missing figure, or a missing basis is null: nothing is invented", () => {
  assert.equal(parseItem(none("a")), null);
  assert.equal(parseItem(found("a", 0)), null);
  assert.equal(parseItem({ ...found("a", 300), basis_label: null }), null);
  assert.equal(parseItem({ ...found("a", 300), found: false }), null);
  assert.equal(parseItem(null), null);
  assert.equal(parseItem("x"), null);
});

test("a body is keyed by slug; a body that is not the expected shape, or misses an asked slug, throws (never read as no prices)", () => {
  const m = parseBody({ items: [found("a", 300), none("b")] }, ["a", "b"]);
  assert.equal(m.get("a")?.monthly, 300);
  assert.equal(m.get("b"), null);
  assert.throws(() => parseBody({ items: [found("a", 300)] }, ["a", "b"]));
  assert.throws(() => parseBody({ message: "x" }, ["a"]));
  assert.throws(() => parseBody(null, ["a"]));
});

test("the product slug comes only from a swissvans.com product URL", () => {
  assert.equal(productSlug("https://www.swissvans.com/product/ford-transit-custom-limited"), "ford-transit-custom-limited");
  assert.equal(productSlug("https://www.swissvans.com/product/ford-transit-custom-limited/"), "ford-transit-custom-limited");
  assert.equal(productSlug("https://evil.example/product/x"), null);
  assert.equal(productSlug(null), null);
});

test("fetchBestPrices batches 40 slugs a request, sends no key, and throws on a failed read", async () => {
  const slugs = Array.from({ length: 85 }, (_, i) => `van-${i}`);
  const seen: string[] = [];
  const real = globalThis.fetch;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    seen.push(String(url));
    assert.equal(JSON.stringify(init?.headers ?? {}).toLowerCase().includes("key"), false);
    const asked = new URL(String(url)).searchParams.get("slugs")!.split(",");
    return new Response(JSON.stringify({ tenant: "swissvans", count: asked.length, items: asked.map((s) => (s === "van-3" ? none(s) : found(s, 300))) }), { status: 200 });
  }) as typeof fetch;
  try {
    const m = await fetchBestPrices([...slugs, "van-0", "Bad Slug!"]);
    assert.equal(seen.length, 3);
    assert.ok(seen.every((u) => u.startsWith("https://api.dealski.co.uk/api/public/products/best-price?tenant=swissvans&slugs=")));
    assert.equal(m.get("van-0")?.monthly, 300);
    assert.equal(m.get("van-3"), null);
    assert.equal(m.get("Bad Slug!"), null);
    globalThis.fetch = (async () => new Response("{}", { status: 503 })) as typeof fetch;
    await assert.rejects(() => fetchBestPrices(["van-1"]));
  } finally {
    globalThis.fetch = real;
  }
});
