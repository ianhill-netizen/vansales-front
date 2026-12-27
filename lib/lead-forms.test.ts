import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { pathToFileURL } from "node:url";

/* Runs the real API route handlers with Next's two imports stubbed and the Dealski call answered by a copy of its validation rules. Nothing leaves this process. */
const stub = (src: string) => `data:text/javascript,${encodeURIComponent(src)}`;
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === "next/headers") return { url: stub("export const headers = async () => new Headers({ 'x-forwarded-for': String(Math.random()) });"), shortCircuit: true };
    if (spec === "next/server") return { url: stub("export const NextResponse = { json: (b, i) => Response.json(b, i) };"), shortCircuit: true };
    if (spec.startsWith("@/")) return { url: pathToFileURL(`${process.cwd()}/${spec.slice(2)}.ts`).href, shortCircuit: true };
    return next(spec, ctx);
  },
});

/* dealski-backend WebsiteLeadController::store: a first name (or name), then a mobile (or phone) that, spaces removed, is a UK mobile or landline. */
let sent: Record<string, unknown>[] = [];
globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
  const p = JSON.parse(String(init?.body)) as Record<string, unknown>;
  const refuse = (field: string) => Response.json({ success: false, errors: { [field]: ["refused"] } }, { status: 422 });
  if (!String(p.first_name ?? "").trim() && !String(p.name ?? "").trim()) return refuse("name");
  const mobile = String(p.mobile || p.phone || "").replace(/\s+/g, "");
  if (!/^(\+?447\d{9}|07\d{9}|\+?44[123]\d{9}|0[123]\d{9})$/.test(mobile)) return refuse("mobile");
  sent.push(p);
  return Response.json({ success: true, lead_id: 1 });
}) as typeof fetch;

const MOBILE = "07000 000000"; // the lead service's reserved test number
const person = { first_name: "Test", last_name: "Form", email: "test@example.com", website: "" };
const forms = [
  { name: "retail sign-up", route: "../app/api/signup/route.ts", file: "app/(main)/signup/retail/form.tsx", body: { ...person, variant: "retail", looking_for: "a van" } },
  { name: "waitlist", route: "../app/api/waitlist/route.ts", file: "components/waitlist-form.tsx", body: { email: person.email, buyer_type: "buyer", website: "" } },
  { name: "used-van model enquiry", route: "../app/api/register-interest/route.ts", file: "components/used-vans/model-enquiry-form.tsx", body: { ...person, enquiry_type: "retail", message: "", context: "Looking for a used van", page_path: "/used-vans/ford/transit" } },
  { name: "new-van register interest", route: "../app/api/register-interest/route.ts", file: "components/new-van-register-interest.tsx", body: { ...person, enquiry_type: "retail", message: "m", context: "New van (register interest)", page_path: "/new-vans/ford/transit" } },
];

const post = async (route: string, body: unknown) => {
  const { POST } = (await import(route)) as { POST: (r: Request) => Promise<Response> };
  const res = await POST(new Request("http://localhost/api", { method: "POST", body: JSON.stringify(body) }));
  return { status: res.status, data: (await res.json()) as { ok: boolean; error?: string } };
};

for (const f of forms) {
  test(`${f.name}: with a mobile the lead service accepts it`, async () => {
    sent = [];
    const r = await post(f.route, { ...f.body, mobile: MOBILE });
    assert.equal(r.data.ok, true, r.data.error);
    assert.equal(sent[0].mobile, "07000000000");
  });
  test(`${f.name}: without a mobile the visitor is told what to fix`, async () => {
    sent = [];
    const r = await post(f.route, f.body);
    assert.equal(r.status, 400);
    assert.match(String(r.data.error), /UK mobile number/);
    assert.equal(sent.length, 0);
  });
  test(`${f.name}: the form has a required mobile field and checks it`, () => {
    const src = readFileSync(f.file, "utf8");
    assert.match(src, /name="mobile"[^>]*required|required[^>]*name="mobile"|name="mobile"\s+required/);
    assert.match(src, /ukMobile\(fd\.get\("mobile"\)\)/);
  });
}

test("a refusal from the lead service is explained", async () => {
  const { leadError } = await import("./lead-errors.ts");
  assert.match(leadError(422, '{"errors":{"mobile":["x"]}}').error, /UK mobile number/);
  assert.match(leadError(500, "<html>").error, /problem on our side/);
});

test("mobile numbers typed with punctuation are accepted, landlines are not", async () => {
  const { ukMobile } = await import("./uk-mobile.ts");
  assert.equal(ukMobile("+44 (0)7000-000000"), "+447000000000");
  assert.equal(ukMobile("01656 000000"), null);
  assert.equal(ukMobile("07000 00000"), null);
});
