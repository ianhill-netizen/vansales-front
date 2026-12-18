import test from "node:test";
import assert from "node:assert/strict";
import { isBuildPhase } from "./build-resilience.ts";

test("isBuildPhase is true only during next build", () => {
  assert.equal(isBuildPhase({ NEXT_PHASE: "phase-production-build" }), true);
  assert.equal(isBuildPhase({ NEXT_PHASE: "phase-production-server" }), false);
  assert.equal(isBuildPhase({}), false);
});
