// Where the reader ends up when a pinned section becomes a plain one, or the window changes.
import test from "node:test";
import assert from "node:assert/strict";
import { BAR, placeAt, placeIn } from "../../src/motion/spot.js";

const SCREEN = 840;
const PINNED = 2070;
const PLAIN = 900;
const at = (past, height, pinned) => placeIn({ top: BAR - past, height }, SCREEN, pinned);

test("nothing changes when the page keeps its shape", () => {
  for (const past of [0, 300, 900, 1500, 2000]) assert.ok(Math.abs(placeAt(at(past, PINNED, true), PINNED, SCREEN, true) - past) < 1e-9);
  for (const past of [0, 300, 899]) assert.ok(Math.abs(placeAt(at(past, PLAIN, false), PLAIN, SCREEN, false) - past) < 1e-9);
});

test("switching motion off mid-machine lands on that machine, and back on finds it apart", () => {
  assert.equal(placeAt(at(700, PINNED, true), PLAIN, SCREEN, false), 0);
  assert.equal(placeAt(at(0, PLAIN, false), PINNED, SCREEN, true), PINNED - SCREEN);
});

test("half way out of a pinned machine is half way through a plain one", () => {
  const out = placeAt(at(PINNED - SCREEN + SCREEN / 2, PINNED, true), PLAIN, SCREEN, false);
  assert.equal(out, PLAIN / 2);
});

test("a resized pinned machine is just as far apart as before", () => {
  const place = at(615, PINNED, true);
  assert.equal(placeAt(place, 1610, 640, true), 485);
});
