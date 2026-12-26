import test from "node:test";
import assert from "node:assert/strict";
import { HOME, jsonLd, noscript, robots, sitemap } from "../../site/plugin.js";

test("search engines get one address, a sitemap and the right person", () => {
  assert.match(robots, new RegExp(`Sitemap: ${HOME}sitemap.xml`));
  assert.match(sitemap, new RegExp(`<loc>${HOME}</loc>`));
  const [person] = JSON.parse(jsonLd())["@graph"];
  assert.equal(person.url, HOME);
  assert.equal(person.jobTitle, "Associate Engineer");
});

test("structured data can't break out of its script tag, and the no-JS page has the work on it", () => {
  assert.doesNotMatch(jsonLd(), /</);
  assert.match(noscript(), /lastseen/);
});
