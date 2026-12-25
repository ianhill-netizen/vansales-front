// Fails when the source holds a link from this site to another of Ian's sites (2026-12-25: no interlinking).
// Allowed: Dealski app links (app.dealski.co.uk), API calls, canonicals, redirects, feeds. The one Swiss Vans offer click-through on vansales.com is built from data, not written here.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const SELF = "vansales.com";
const SITES = ["swissvans.com", "vansales.com", "contracthire.tv", "dealski.co.uk", "autosecuretechnologies.com"].filter((d) => d !== SELF);
const HOST = `(?:https?:)?//(?:www\\.)?(?:stock\\.)?(?:${SITES.map((d) => d.replace(/\./g, "\\.")).join("|")})(?![\\w.-])`;
const LINK = new RegExp(`(?:\\bhref\\s*[=:]\\s*\\{?\\s*["'\`]?|\\b(?:url|link)\\s*:\\s*["'\`]|\\]\\(\\s*<?|<)${HOST}`, "i");

const bad = [];
for (const file of execFileSync("git", ["ls-files"], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n")) {
  if (!/\.(tsx?|jsx?|mjs|mdx?|html)$/.test(file) || /(^|\/)(tests?|e2e|scripts|docs|reports|node_modules)\/|\.(test|spec)\.|^[^/]*\.md$/.test(file) || !existsSync(file)) continue;
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    if (LINK.test(line) && !/rel=["']canonical["']/i.test(line)) bad.push(`${file}:${i + 1}: ${line.trim().slice(0, 160)}`);
  });
}
if (bad.length) {
  console.error(`Links to another of Ian's sites (not allowed):\n${bad.join("\n")}`);
  process.exit(1);
}
console.log("No cross-site links.");
