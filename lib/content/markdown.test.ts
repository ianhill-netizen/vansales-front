import { test } from "node:test";
import assert from "node:assert/strict";
import { mdToHtml } from "./markdown.ts";

test("allowlisted external links open in a new tab", () => {
  for (const url of ["https://gov.uk/x", "https://www.gov.uk/x", "https://service.citroen.com/a_b.pdf", "https://public.servicebox.peugeot.com/a.pdf"]) {
    assert.match(mdToHtml(`See [this](${url}).`), new RegExp(`<a href="${url}" target="_blank" rel="noopener"`));
  }
});

test("every other external link is stripped to text, never a dead # link", () => {
  for (const url of ["https://en.wikipedia.org/x", "https://notgov.uk/x", "https://gov.uk.example.com/x", "https://gov.uk@example.com/x", "https://citroen.com/x"]) {
    const html = mdToHtml(`See [this](${url}).`);
    assert.doesNotMatch(html, /<a /);
    assert.match(html, /See this\./);
  }
});
