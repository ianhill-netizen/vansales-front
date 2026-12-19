import { test } from "node:test";
import assert from "node:assert/strict";
import { qualifyRepeatedSubheadings } from "./hub-headings.ts";

test("a repeated model sub-heading under a faults section is qualified", () => {
  const html = "<h2>Popular Models</h2><h3>Freelander 2 Commercial</h3><p>a</p><h2>Common Faults and Vulnerabilities by Model</h2><h3>Discovery 4</h3><h3>Freelander 2 Commercial</h3><p>b</p>";
  const out = qualifyRepeatedSubheadings(html);
  assert.equal((out.match(/<h3>Freelander 2 Commercial<\/h3>/g) ?? []).length, 1);
  assert.match(out, /<h3>Freelander 2 Commercial: common faults<\/h3>/);
  assert.match(out, /<h3>Discovery 4<\/h3>/);
});

test("the first occurrence, unique headings and the body text are untouched", () => {
  const html = "<h2>Models</h2><h3>Defender</h3><p>x</p><h3>Discovery</h3>";
  assert.equal(qualifyRepeatedSubheadings(html), html);
});

test("a repeat under a section we cannot name is left alone", () => {
  const html = "<h2>Prices</h2><h3>Defender</h3><h2>Finance</h2><h3>Defender</h3>";
  assert.equal(qualifyRepeatedSubheadings(html), html);
});

test("a heading that repeats three times gets distinct text each time it can", () => {
  const html = "<h2>Models</h2><h3>X</h3><h2>Faults</h2><h3>X</h3><h2>Inspection checklist</h2><h3>X</h3>";
  const out = qualifyRepeatedSubheadings(html);
  assert.match(out, /<h3>X: common faults<\/h3>/);
  assert.match(out, /<h3>X: what to check<\/h3>/);
});
