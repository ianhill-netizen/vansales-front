import test from "node:test";
import assert from "node:assert/strict";
import { COMING_SOON_MODELS, comingSoonFor } from "./new-van-coming-soon.ts";

test("Kia PV5 and PV5 Cargo carry the agreed keyword titles", () => {
  assert.equal(comingSoonFor("kia", "pv5")?.title, "Kia PV5 for sale | New Vans | Vansales");
  assert.equal(comingSoonFor("kia", "pv5-cargo")?.title, "Kia PV5 Cargo for sale | New Vans | Vansales");
  assert.equal(comingSoonFor("kia", "ev9"), undefined);
  assert.ok(COMING_SOON_MODELS.every((m) => /^[a-z0-9-]+$/.test(m.makeSlug + m.modelSlug)));
});

test("Tier 1 model pages carry the new-vans title pattern, and ID. Buzz Cargo cross-links to its used page", async () => {
  const { usedPageFor, newPageFor } = await import("./new-van-coming-soon.ts");
  for (const [mk, md, t] of [["vauxhall", "vivaro", "New Vauxhall Vivaro"], ["citroen", "dispatch", "New Citroen Dispatch"], ["toyota", "proace", "New Toyota Proace"], ["peugeot", "expert", "New Peugeot Expert"], ["volkswagen", "id-buzz-cargo", "New Volkswagen ID. Buzz Cargo"]] as const)
    assert.equal(comingSoonFor(mk, md)?.title, `${t} for sale | New Vans | Vansales`);
  assert.equal(usedPageFor("volkswagen", "id-buzz-cargo"), "/used-vans/volkswagen/id-buzz-cargo-for-sale");
  assert.equal(usedPageFor("kia", "pv5"), undefined);
  assert.equal(newPageFor("volkswagen", "id-buzz-cargo")?.modelSlug, "id-buzz-cargo");
});

test("Maxus Deliver 9 carries the agreed keyword title", () => {
  assert.equal(comingSoonFor("maxus", "deliver-9")?.title, "Maxus Deliver 9 for sale | New Vans | Vansales");
});

test("every spec line is sourced to a Maxus UK page", () => {
  const m = comingSoonFor("maxus", "deliver-9");
  assert.ok(m?.specs && m.specs.length > 0);
  for (const sp of m!.specs!) assert.match(sp.sourceUrl, /^https:\/\/www\.saicmaxus\.co\.uk\//, sp.label);
});
