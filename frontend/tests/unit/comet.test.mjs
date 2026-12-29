import assert from "node:assert/strict";
import { test } from "node:test";
import { rgb, tail } from "../../src/motion/comet.js";

test("a theme colour is read as numbers, with the space CSS leaves in front", () => assert.deepEqual(rgb(" #8b6cff"), [139, 108, 255]));

test("the tail gets wider and stronger towards the head, and never leaves its range", () => {
  const points = [0, 100, 200, 300, 400].map((t) => ({ x: t, y: 0, t }));
  const strokes = tail(points, 390); // the newest point can be later than the frame that draws it
  assert.equal(strokes.length, 4);
  strokes.reduce((a, b) => (assert.ok(b.width > a.width && b.life >= a.life), b));
  for (const s of strokes) assert.ok(s.life >= 0 && s.life <= 1);
  assert.deepEqual(tail(points.slice(0, 1), 0), []);
});
