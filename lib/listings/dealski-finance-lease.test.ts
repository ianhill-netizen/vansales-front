import test from "node:test";
import assert from "node:assert/strict";
import { fetchFinanceLeasePrices, parseFl } from "./dealski-finance-lease.ts";

test("only a found, positive, unlabelled figure is a price", () => {
  assert.equal(parseFl({ found: true, monthly_ex_vat: "412.345" }), 412.35);
  assert.equal(parseFl({ found: false, monthly_ex_vat: 400 }), null);
  assert.equal(parseFl({ found: true, monthly_ex_vat: 0 }), null);
  assert.equal(parseFl({ found: true, monthly_ex_vat: 400, price_label: "Call for price" }), null);
  assert.equal(parseFl({ error: "bad", found: true, monthly_ex_vat: 400 }), null);
  assert.equal(parseFl(null), null);
});

test("with no key every price is null and nothing is requested", async () => {
  const had = process.env.DEALSKI_RATEBOOK_API_KEY;
  delete process.env.DEALSKI_RATEBOOK_API_KEY;
  try {
    assert.deepEqual(await fetchFinanceLeasePrices([{ derivative: "61150", vehicleValueExVat: 35000, make: "Ford" }]), [null]);
  } finally {
    if (had !== undefined) process.env.DEALSKI_RATEBOOK_API_KEY = had;
  }
});
