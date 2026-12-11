import test from "node:test";
import assert from "node:assert/strict";
import { COMING_SOON_MODELS, comingSoonFor } from "./new-van-coming-soon.ts";

test("Kia PV5 and PV5 Cargo carry the agreed keyword titles", () => {
  assert.equal(comingSoonFor("kia", "pv5")?.title, "Kia PV5 for sale | New Vans | Vansales");
  assert.equal(comingSoonFor("kia", "pv5-cargo")?.title, "Kia PV5 Cargo for sale | New Vans | Vansales");
  assert.equal(comingSoonFor("kia", "ev9"), undefined);
  assert.ok(COMING_SOON_MODELS.every((m) => /^[a-z0-9-]+$/.test(m.makeSlug + m.modelSlug)));
});
