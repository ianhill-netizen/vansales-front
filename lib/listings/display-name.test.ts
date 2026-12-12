import { test } from "node:test";
import assert from "node:assert/strict";
import { displayName } from "./display-name.ts";

test("a slug becomes words", () => {
  assert.equal(displayName("transporter-kombi"), "Transporter Kombi");
  assert.equal(displayName("transit-custom"), "Transit Custom");
  assert.equal(displayName("id-buzz"), "ID Buzz");
  assert.equal(displayName("sprinter"), "Sprinter");
  assert.equal(displayName(""), "");
});
