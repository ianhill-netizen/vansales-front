import test from "node:test";
import assert from "node:assert/strict";
import { mergeMakesByName } from "./merge-makes.ts";

test("one entry per make, first place and name kept, counts added", () => {
  assert.deepEqual(
    mergeMakesByName([{ value: "Ford", count: 20 }, { value: "Peugeot", count: 2 }, { value: "Fiat", count: 2 }, { value: "PEUGEOT", count: 2 }]),
    [{ value: "Ford", count: 20 }, { value: "Peugeot", count: 4 }, { value: "Fiat", count: 2 }],
  );
});
