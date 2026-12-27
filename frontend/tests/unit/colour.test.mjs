// Text must stand out from what is behind it (WCAG 2.2 AA), in both themes. Read from the stylesheet itself.
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

const css = readFileSync(new URL("../../src/styles/base.css", import.meta.url), "utf8");
const tokens = (selector) => {
  const from = css.indexOf(`${selector} {`);
  return Object.fromEntries([...css.slice(from, css.indexOf("\n}", from)).matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
};
const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

for (const [name, selector] of [["light", ":root"], ["dark", ':root[data-theme="dark"]']])
  test(`${name}: every text colour reads on every ground`, () => {
    const t = tokens(selector);
    for (const ink of ["text", "text-2", "text-3", "accent", "accent-2", "good", "bad"])
      for (const ground of ["bg", "surface", "raised"]) assert.ok(contrast(t[ink], t[ground]) >= 4.5, `${ink} on ${ground}: ${contrast(t[ink], t[ground]).toFixed(2)}`);
    assert.ok(contrast(t["accent-ink"], t.accent) >= 4.5);
    assert.ok(contrast(t.bg, t.text) >= 4.5);
  });
