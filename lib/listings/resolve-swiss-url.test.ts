import test from "node:test";
import assert from "node:assert/strict";
import { resolveSwissProductUrl } from "./resolve-swiss-url.ts";
import { absolutiseSwissLinks } from "./swiss-product.ts";

const P = (s: string) => `https://www.swissvans.com/product/${s}`;
const site = (map: Record<string, { status: number; location?: string }>) => async (u: string) => { const r = map[u]; if (!r) throw new Error("down"); return { status: r.status, location: r.location ?? null }; };

test("a canonical that answers 200 is kept", async () => {
  assert.equal(await resolveSwissProductUrl(P("a-200"), site({ [P("a-200")]: { status: 200 } })), P("a-200"));
});
test("a redirect to another product page becomes that page (relative and absolute Location)", async () => {
  assert.equal(await resolveSwissProductUrl(P("old-1"), site({ [P("old-1")]: { status: 301, location: "/product/new-1" }, [P("new-1")]: { status: 200 } })), P("new-1"));
  assert.equal(await resolveSwissProductUrl(P("old-2"), site({ [P("old-2")]: { status: 308, location: P("new-2") }, [P("new-2")]: { status: 200 } })), P("new-2"));
});
test("a redirect to a category page, or a 404, is not this van: null, so the listing self-canonicalises", async () => {
  assert.equal(await resolveSwissProductUrl(P("old-3"), site({ [P("old-3")]: { status: 301, location: "/product-category/vans-for-sale/ford" }, "https://www.swissvans.com/product-category/vans-for-sale/ford": { status: 200 } })), null);
  assert.equal(await resolveSwissProductUrl(P("gone"), site({ [P("gone")]: { status: 404 } })), null);
});
test("a redirect loop ends in null; an unreachable site keeps the stored URL", async () => {
  assert.equal(await resolveSwissProductUrl(P("loop"), site({ [P("loop")]: { status: 301, location: P("loop") } })), null);
  assert.equal(await resolveSwissProductUrl(P("down"), site({})), P("down"));
});
test("root-relative CMS links point at swissvans.com; absolute and protocol-relative ones are untouched", () => {
  assert.equal(absolutiseSwissLinks('<a href="/vw-t7">x</a> <a href="https://a.com/">y</a> <a href="//cdn.x/">z</a>'), '<a href="https://www.swissvans.com/vw-t7">x</a> <a href="https://a.com/">y</a> <a href="//cdn.x/">z</a>');
});
