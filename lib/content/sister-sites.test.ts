import { test } from "node:test";
import assert from "node:assert/strict";
import { sanitizeGuideHtml } from "./sanitize.ts";

test("a link to another of Ian's sites keeps its words and loses the link", () => {
  const out = sanitizeGuideHtml('<p>See <a href="https://www.swissvans.com/vw-t7">our <b>T7</b></a>, <a href="https://contracthire.tv">cars</a> and <a href="https://stock.swissvans.com/x">stock</a>.</p>');
  assert.equal(out, "<p>See our <b>T7</b>, cars and stock.</p>");
});

test("other links, this site's links and the Dealski app are kept", () => {
  for (const href of ["https://www.gov.uk/x", "https://notswissvans.com/", "/vans", "https://vansales.com/vans", "https://app.dealski.co.uk/apply/swissvans"]) {
    assert.match(sanitizeGuideHtml(`<a href="${href}">x</a>`), /<a href=/, href);
  }
});
