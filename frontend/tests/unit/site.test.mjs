import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { HOME, jsonLd, noscript, robots, shell, sitemap } from "../../site/plugin.js";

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

test("the name and first sentence are in the page before any script runs", () => {
  assert.match(shell(), /<h1><span>John Charles<\/span> <span class="jt">JT\.<\/span><\/h1>/);
  assert.match(shell(), /Associate Engineer @ IG Group/);
  assert.match(shell(), /I build <strong>systems end to end<\/strong>/);
  // Without these the copy would move up when the script adds them.
  assert.match(shell(), /See my projects.*Get in touch.*GitHub.*LinkedIn.*lastseen keys.*376 tests/);
});

test("the words in the page and the words the script draws are the same sentence", () => {
  const hero = readFileSync(new URL("../../src/components/Hero.jsx", import.meta.url), "utf8").replace(/\s+/g, " ");
  const lead = shell().match(/<p class="lead">(.*?)<\/p>/)[1];
  assert.ok(hero.includes(lead));
});
