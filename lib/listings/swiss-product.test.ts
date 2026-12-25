import test from "node:test";
import assert from "node:assert/strict";
import { cleanDescription, parseSpecs, productSlugFromUrl, unlinkOwnSites } from "./swiss-product.ts";

test("the product slug is read only from a www.swissvans.com/product URL", () => {
  assert.equal(productSlugFromUrl("https://www.swissvans.com/product/ford-transit-custom-170-dciv-hornet"), "ford-transit-custom-170-dciv-hornet");
  assert.equal(productSlugFromUrl("https://evil.example/product/x"), null);
  assert.equal(productSlugFromUrl("https://www.swissvans.com/product/../x"), null);
  assert.equal(productSlugFromUrl(null), null);
});

test("swissvans.com internal-link paragraphs are removed and a bare title repeat is not a description", () => {
  assert.equal(cleanDescription('<p>Land Rover 110 Hornet</p><p data-silo="up">Take a look at <a href="/x">our range</a></p>'), null);
  const long = "<p>" + "A properly written paragraph about this van and what comes with it. ".repeat(2) + "</p>";
  const out = cleanDescription(long + '<p data-silo="related">Related guides <a href="/g">x</a></p>');
  assert.ok(out && out.includes("properly written") && !out.includes("Related guides"));
  assert.equal(cleanDescription("<p>x</p><script>alert(1)</script>".repeat(1)), null);
});

test("specifications are read from a row list or a map, and nothing else", () => {
  assert.deepEqual(parseSpecs([{ name: "Payload", value: "1,000 kg" }, { label: "Engine", description: "<b>2.0 EcoBlue</b>" }, { name: "", value: "x" }]), [{ label: "Payload", value: "1,000 kg" }, { label: "Engine", value: "2.0 EcoBlue" }]);
  assert.deepEqual(parseSpecs({ Gearbox: "Manual" }), [{ label: "Gearbox", value: "Manual" }]);
  assert.deepEqual(parseSpecs(null), []);
  assert.deepEqual(parseSpecs("text"), []);
});

test("a link to another of Ian's sites keeps its words and loses the link", () => {
  assert.equal(unlinkOwnSites('<p>See <a href="https://www.swissvans.com/vw-t7">our <b>T7</b></a>, <a class="x" href="https://contracthire.tv">cars</a>, <a href="https://app.swissvans.com/x">y</a>.</p>'), "<p>See our <b>T7</b>, cars, y.</p>");
  const other = '<a href="https://www.gov.uk/x">tax</a> <a href="https://notswissvans.com/">z</a> <a href="/vans">vans</a>';
  assert.equal(unlinkOwnSites(other), other);
});
