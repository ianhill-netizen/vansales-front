import { test } from "node:test";
import assert from "node:assert/strict";
import { newVanArticleLinks } from "./new-van-links.ts";

test("articles about the Kia PV5 and the ID. Buzz Cargo point to the new-van pages", () => {
  assert.deepEqual(newVanArticleLinks("<p>The Kia PV5 arrives.</p>").map((l) => l.href), ["/new-vans/kia/pv5"]);
  assert.deepEqual(newVanArticleLinks("<p>PV5 Cargo review</p>").map((l) => l.href), ["/new-vans/kia/pv5-cargo"]);
  assert.deepEqual(newVanArticleLinks("<p>The ID. Buzz Cargo interior</p>").map((l) => l.href), ["/new-vans/volkswagen/id-buzz-cargo"]);
  assert.deepEqual(newVanArticleLinks("<p>The IDBuzz Cargo</p>").map((l) => l.href), ["/new-vans/volkswagen/id-buzz-cargo"]);
  assert.deepEqual(newVanArticleLinks("<p>A Ford Transit</p>"), []);
  assert.deepEqual(newVanArticleLinks("<p>Kia PV5</p>", "/new-vans/kia/pv5"), []);
});
