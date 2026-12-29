// Where the reader is, and where they end up when the window changes width.
import test from "node:test";
import assert from "node:assert/strict";
import { BAR, LINE, placeAt, placeIn } from "../../src/motion/spot.js";
import { DEMOS, PLACES, pathOf, where } from "../../src/places.js";

test("nothing moves when the page keeps its shape", () => {
  for (const past of [0, 300, 899]) assert.ok(Math.abs(placeAt(placeIn({ top: BAR - past, height: 900 }), 900) - past) < 1e-9);
});

test("a section that grows or shrinks keeps the reader the same way through it", () => {
  const half = placeIn({ top: BAR - 450, height: 900 });
  assert.equal(placeAt(half, 1600), 800);
  assert.equal(placeAt(half, 500), 250);
});

test("the prompt names the last place whose top has passed the line, and the last one at the foot", () => {
  assert.equal(where([64, 900, 1400], 300), 0);
  assert.equal(where([-900, 300, 800], 300), 1);
  assert.equal(where([-900, 301, 800], 300), 0);
  assert.equal(where([-900, -300, 800], 300, true), 2);
  // A section that a link has just brought up under the header counts as the current one.
  assert.equal(where([-900, BAR + 16, 800], LINE), 1);
});

test("every place has one path of its own, and every running window stands in one", () => {
  assert.equal(new Set(PLACES.map((p) => p.path)).size, PLACES.length);
  for (const { path } of PLACES) assert.match(path, /^~(\/[\w-]+)*$/);
  for (const d of DEMOS) assert.equal(pathOf(`work-${d.id}`), `~/work/${d.id}`);
});
