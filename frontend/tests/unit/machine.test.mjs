// The machines are drawn from the case-study data. These checks hold for every system, at every
// angle and stage of coming apart that the page uses.
import test from "node:test";
import assert from "node:assert/strict";
import { SIZE, VIEW, along, build, gapOpen, pose, slide } from "../../src/machine/project.js";
import { LOOKS, NAMED, SETS, paint } from "../../src/machine/parts.js";
import { caseStudies } from "../../src/data/caseStudies.js";

const EXPLODE = Array.from({ length: 21 }, (_, i) => i / 20);
const machines = caseStudies.map((c) => [c, build(c.diagram, LOOKS[c.id])]);
const points = (s) => [...s.top, ...s.bands.flatMap((b) => b.pts), ...s.hoops.flat(), ...s.on.flatMap(points)];

test("every node is a slab with a look of its own, and nothing is left over", () => {
  for (const [c, m] of machines) {
    const ids = c.diagram.nodes.map((n) => n.id).sort();
    assert.deepEqual(m.layers.flatMap((l) => l.solids.map((s) => s.id)).sort(), ids);
    assert.deepEqual(Object.keys(LOOKS[c.id]).sort(), ids);
    // The accent node of the diagram is the bright slab.
    for (const n of c.diagram.nodes) if (n.tone) assert.ok(["yellow", "tomato"].includes(LOOKS[c.id][n.id].set), n.id);
  }
});

test("every point is a number inside the drawing, at every angle", () => {
  for (const [c, m] of machines)
    for (const e of EXPLODE)
      for (const yaw of [undefined, 26, 33, 40, 47]) {
        const p = pose(m, e, yaw);
        const all = [...p.shadow, ...p.edges.flatMap((x) => x.pts), ...p.layers.flatMap((l) => l.solids.flatMap(points))];
        for (const [x, y] of all) {
          assert.ok(Number.isFinite(x) && Number.isFinite(y), `${c.id} ${e} ${yaw}`);
          assert.ok(x >= 0 && x <= VIEW.w && y >= 0 && y <= VIEW.h, `${c.id} at ${e}, ${yaw}: ${x}, ${y} is outside`);
        }
      }
});

test("painter's order never changes: lower layers first, and left to right within one", () => {
  for (const [, m] of machines) {
    const order = (p) => p.layers.flatMap((l) => l.solids.map((s) => s.id)).join();
    const first = order(pose(m, 0));
    for (const e of EXPLODE) assert.equal(order(pose(m, e)), first);
    for (const l of m.layers) for (let i = 1; i < l.solids.length; i++) assert.ok(l.solids[i].x0 >= l.solids[i - 1].x1);
  }
});

test("shut, the layers touch and fill the stack; open, no layer covers another's sides", () => {
  for (const [c, m] of machines) {
    assert.ok(Math.abs(m.layers.reduce((a, l) => a + l.h, 0) - SIZE.stack) < 1e-9);
    for (let r = 1; r < m.rows; r++) assert.ok(Math.abs(m.layers[r].y0 + m.layers[r].h - m.layers[r - 1].y0) < 1e-9);
    for (const l of pose(m, 0).layers) assert.equal(l.gapBelow, 0);
    const open = pose(m, 1);
    for (let r = 0; r < m.rows - 1; r++) {
      assert.ok(open.layers[r].gapBelow > 60, `${c.id} layer ${r}`);
      // The lowest point of the layer above sits above the lowest point of this one's lid.
      const lid = Math.max(...open.layers[r + 1].solids.flatMap((s) => s.top.map((p) => p[1])));
      assert.ok(open.layers[r].box[3] < lid - 50, `${c.id}: layer ${r} covers layer ${r + 1}`);
    }
  }
});

test("layers part from the top down, and every gap ends fully open", () => {
  for (const rows of [4, 5])
    for (const e of EXPLODE)
      for (let r = 0; r < rows - 1; r++) {
        if (r) assert.ok(gapOpen(rows, r, e) <= gapOpen(rows, r - 1, e));
        assert.equal(gapOpen(rows, r, 1), 1);
        assert.equal(gapOpen(rows, r, 0), 0);
      }
});

test("every colour a detail asks for exists", () => {
  for (const id in LOOKS)
    for (const [part, look] of Object.entries(LOOKS[id])) {
      assert.ok(SETS[look.set], part);
      for (const face of ["top", "front", "side"])
        for (const q of look[face]?.(100, 60) || []) assert.ok(paint(look.set, q.f ?? q.s), `${id}/${part} ${q.f ?? q.s}`);
    }
  assert.ok(NAMED.ink);
});

test("a packet runs from one end of an edge to the other", () => {
  const pts = [
    [0, 0],
    [0, 10],
    [30, 10],
  ];
  assert.deepEqual(along(pts, 0), [0, 0]);
  assert.deepEqual(along(pts, 0.25), [0, 10]);
  assert.deepEqual(along(pts, 1), [30, 10]);
});

test("a held machine only slides: moving its layers gives the same drawing as working it out again", () => {
  const span = (pts) => [0, 1].flatMap((k) => [Math.min(...pts.map((p) => p[k])), Math.max(...pts.map((p) => p[k]))]);
  const near = (a, b, why) => a.forEach((n, i) => assert.ok(Math.abs(n - b[i]) < 0.05, `${why}: ${a} is not ${b}`));
  for (const [c, m] of machines)
    for (const held of [0, 1]) {
      const base = pose(m, held, 33, held);
      for (const e of EXPLODE) {
        const full = pose(m, e, 33, held);
        const moved = slide(m, base, e);
        full.layers.forEach((l, row) => {
          const { dy, anchor } = moved.layers[row];
          l.solids.forEach((s, i) => s.top.forEach((p, k) => near([base.layers[row].solids[i].top[k][0], base.layers[row].solids[i].top[k][1] + dy], p, `${c.id} ${e}`)));
          near(anchor.right, l.anchor.right, `${c.id} name ${e}`);
        });
        near(span(base.shadow).map((n, i) => (i < 2 ? n : n + moved.ground)), span(full.shadow), `${c.id} shadow ${e}`);
        // Edges are drawn inside the layer they start from, so they move with it.
        full.edges.forEach((line, i) => line.pts.forEach((p, k) => near([moved.edges[i].pts[k][0], moved.edges[i].pts[k][1] + moved.layers[line.row].dy], p, `${c.id} line ${e}`)));
        // The small ones are held shut, and never open further than this.
        if (held || e <= 0.3) for (const l of full.layers) for (const s of l.solids) for (const [x, y] of points(s)) assert.ok(x >= 0 && x <= VIEW.w && y >= 0 && y <= VIEW.h);
      }
    }
});
