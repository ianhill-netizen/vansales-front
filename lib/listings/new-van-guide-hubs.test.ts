import test from "node:test";
import assert from "node:assert/strict";
import { guideHubFor } from "./new-van-guide-hubs.ts";

test("Maxus new vans hang under the /maxus-vans-uk hub; other makes have no brand hub here", () => {
  assert.equal(guideHubFor("maxus")?.href, "/maxus-vans-uk");
  assert.equal(guideHubFor("ford"), undefined);
});
