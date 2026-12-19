import test from "node:test";
import assert from "node:assert/strict";
import { optimisedImg } from "./optimised.ts";

const U = "https://vansales-images-781856667851-eu-west-2.s3.eu-west-2.amazonaws.com/listings/content/models/x/b1.png";
test("a bucket picture goes through the optimiser at allowed widths and quality", () => {
  const o = optimisedImg(U);
  assert.equal(o.src, `/_next/image?url=${encodeURIComponent(U)}&w=1080&q=70`);
  assert.match(o.srcSet!, /&w=640&q=70 640w, .*&w=1080&q=70 1080w$/);
  assert.ok(o.sizes);
});
test("any other host, relative path or junk is left exactly as it was", () => {
  assert.deepEqual(optimisedImg("https://example.com/a.jpg"), { src: "https://example.com/a.jpg" });
  assert.deepEqual(optimisedImg("/logos/a.png"), { src: "/logos/a.png" });
  assert.deepEqual(optimisedImg("not a url"), { src: "not a url" });
});
import { isBucketImage } from "./optimised.ts";
test("isBucketImage is true only for the photo bucket", () => {
  assert.equal(isBucketImage(U), true);
  assert.equal(isBucketImage("https://example.com/a.jpg"), false);
  assert.equal(isBucketImage("/x.png"), false);
});
