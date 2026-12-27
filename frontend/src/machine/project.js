// The machine as geometry: no DOM and no framework, so it can be tested and drawn anywhere.
//
// World units: x runs along a layer (a node's x and w), z is depth towards the viewer, y is up.
// Row 0 of a diagram is the top layer. pose() turns the lot, pulls the layers apart and flattens it
// to screen points inside VIEW, already in painter's order: draw it from first to last.

export const VIEW = { w: 420, h: 640 };
export const SIZE = { w: 240, d: 160, stack: 190, spread: 292 };
export const YAW = { shut: 40, open: 33 };
/** From here on a machine counts as apart: its edges show, so packets have somewhere to run. */
export const APART = 0.6;

const PITCH = { sin: 0.5, cos: 0.866 };
const CHAMFER = 5;
const SEAM = 2; // the groove left between two neighbours in a layer
const LIFT = 16; // how far the base leaves the ground when the machine is open
const ZOOM = { shut: 1.16, open: 1 };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
const round = (n) => Math.round(n * 100) / 100;

/** A box footprint with its corners cut, as points on the floor, clockwise seen from above. */
function chamfered(x0, x1, z0, z1, c = CHAMFER) {
  return [
    [x0 + c, z0],
    [x1 - c, z0],
    [x1, z0 + c],
    [x1, z1 - c],
    [x1 - c, z1],
    [x0 + c, z1],
    [x0, z1 - c],
    [x0, z0 + c],
  ];
}

/** A drum: a box footprint whose corners are as round as they can be. */
function rounded(x0, x1, z0, z1, steps = 10) {
  const r = Math.min(x1 - x0, z1 - z0) / 2;
  const centres = [
    [x1 - r, z0 + r, -90],
    [x1 - r, z1 - r, 0],
    [x0 + r, z1 - r, 90],
    [x0 + r, z0 + r, 180],
  ];
  return centres.flatMap(([cx, cz, from]) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = ((from + (90 * i) / steps) * Math.PI) / 180;
      return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
    }),
  );
}

const footprint = (s) => (s.shape === "drum" ? rounded(s.x0, s.x1, s.z0, s.z1) : chamfered(s.x0, s.x1, s.z0, s.z1, s.chamfer));

/**
 * Turns a case study's diagram into solids. `looks[id]` picks a shape and small parts that stand on
 * top of a slab; see parts.js.
 */
export function build(diagram, looks = {}) {
  const { w: W, d: D, stack } = SIZE;
  const accentRow = diagram.nodes.find((n) => n.tone === "accent")?.row;
  const weights = Array.from({ length: diagram.rows }, (_, r) => (r === accentRow ? 1.28 : r === 0 ? 0.86 : 1));
  const sum = weights.reduce((a, b) => a + b, 0);
  const heights = weights.map((k) => (k / sum) * stack);

  const layers = heights.map((h, row) => {
    const below = heights.slice(row + 1).reduce((a, b) => a + b, 0);
    const nodes = diagram.nodes.filter((n) => n.row === row).sort((a, b) => a.x - b.x);
    // Boxes in the data leave a little air at both ends. The machine is a block, so its ends are flush.
    const place = (t) => (t < 0.05 ? 0 : t > 0.95 ? W : t * W) - W / 2;
    const span = (n) => [place((n.x - n.w / 2 - 0.02) / 0.96), place((n.x + n.w / 2 - 0.02) / 0.96)];
    const solids = nodes.map((n, i) => {
      let [x0, x1] = span(n);
      if (nodes[i + 1]) x1 = (x1 + span(nodes[i + 1])[0]) / 2 - SEAM / 2;
      if (nodes[i - 1]) x0 = (x0 + span(nodes[i - 1])[1]) / 2 + SEAM / 2;
      const look = looks[n.id] || {};
      const body = { id: n.id, row, x0, x1, z0: -D / 2, z1: D / 2, y0: below, h, shape: look.shape || "box", on: look.on ? look.on(x1 - x0, D) : [] };
      // A narrow drum is a true cylinder, standing at the front where it can be seen.
      if (body.shape === "drum" && x1 - x0 < D) body.z0 = body.z1 - (x1 - x0);
      return body;
    });
    return { row, h, y0: below, solids };
  });
  // A layer that stops short leaves what stands above it in the air, so the layer below gets two posts.
  layers.forEach(({ row, solids, h }) => {
    const end = solids[solids.length - 1].x1;
    const base = layers[row + 1]?.solids.at(-1);
    if (base && W / 2 - end > 24)
      for (const z of [6, D - 18])
        base.on.push({ id: `post-${z}`, set: "ink", shape: "box", chamfer: 2, x: W / 2 - 18 - base.x0, z, w: 12, d: 12, h });
  });
  return { layers, rows: diagram.rows, edges: diagram.edges.map(([from, to, o = {}]) => ({ from, to, dashed: Boolean(o.dashed) })), D, W };
}

/** How open the gap under layer `row` is when the whole machine is `explode` of the way apart: the top one goes first. */
export function gapOpen(rows, row, explode) {
  const n = rows - 1;
  const overlap = 0.55;
  const each = 1 / (1 + (n - 1) * (1 - overlap));
  return ease(clamp((explode - row * each * (1 - overlap)) / each));
}

/** Which of four shades a side gets, from the way it faces: 0 is lit, 3 is in shade. */
export function shade(facing) {
  return facing < -62 ? 0 : facing < -14 ? 1 : facing < 26 ? 2 : 3;
}

/** How far each layer is lifted above where it sits when shut. */
function lifts(rows, e) {
  const lift = Array(rows).fill(LIFT * ease(e));
  for (let r = rows - 2; r >= 0; r--) lift[r] = lift[r + 1] + (SIZE.spread / (rows - 1)) * gapOpen(rows, r, e);
  return lift;
}

/**
 * `held` fixes the zoom, the shadow and the space between neighbours at one stage of coming apart.
 * Each layer then keeps its shape and only its height changes, which is what slide() works from.
 */
export function pose(machine, explode = 0, yaw = lerp(YAW.shut, YAW.open, ease(clamp(explode))), held) {
  const e = clamp(explode);
  const view = held ?? e;
  const a = (yaw * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const zoom = lerp(ZOOM.shut, ZOOM.open, ease(view));
  const { rows, layers, D, W } = machine;
  const gap = SIZE.spread / (rows - 1);

  const lift = lifts(rows, e);
  const apart = held === undefined ? 1 + 0.09 * ease(e) : 1; // neighbours in a layer part a little too

  // Centre the whole thing on the view, whatever its height.
  const tall = SIZE.stack + lift[0];
  const ox = VIEW.w / 2;
  const oy = VIEW.h / 2 + ((tall * PITCH.cos) / 2) * zoom;
  const at = (x, y, z) => [round(ox + (x * cos - z * sin) * zoom), round(oy + ((x * sin + z * cos) * PITCH.sin - y * PITCH.cos) * zoom)];
  // SVG matrix that maps a flat drawing (u right, v down) onto the plane through `o` along `ux`, `vx`.
  const plane = (o, u, v) => {
    const p = at(...o);
    const du = at(o[0] + u[0] * 100, o[1] + u[1] * 100, o[2] + u[2] * 100);
    const dv = at(o[0] + v[0] * 100, o[1] + v[1] * 100, o[2] + v[2] * 100);
    return [(du[0] - p[0]) / 100, (du[1] - p[1]) / 100, (dv[0] - p[0]) / 100, (dv[1] - p[1]) / 100, p[0], p[1]];
  };

  const solid = (s, shift, up) => {
    const foot = footprint(s).map(([x, z]) => [x + shift, z]);
    const y0 = s.y0 + up;
    const y1 = y0 + s.h;
    const bands = [];
    foot.forEach(([xa, za], i) => {
      const [xb, zb] = foot[(i + 1) % foot.length];
      // Outward normal of this side, turned with the machine. nz > 0 faces the viewer.
      const len = Math.hypot(xb - xa, zb - za);
      if (len < 0.01) return;
      const nx = (zb - za) / len;
      const nz = -(xb - xa) / len;
      const vx = nx * cos - nz * sin;
      const vz = nx * sin + nz * cos;
      if (vz <= 0.001) return;
      const tone = shade((Math.atan2(vx, vz) * 180) / Math.PI);
      const low = [at(xa, y0, za), at(xb, y0, zb)];
      const high = [at(xa, y1, za), at(xb, y1, zb)];
      const last = bands[bands.length - 1];
      if (last && last.tone === tone && last.end === i) {
        last.low.push(low[1]);
        last.high.push(high[1]);
        last.end = i + 1;
      } else bands.push({ tone, low, high, end: i + 1 });
    });
    const x0 = s.x0 + shift;
    const x1 = s.x1 + shift;
    return {
      id: s.id,
      row: s.row,
      shape: s.shape,
      set: s.set,
      on: [],
      top: foot.map(([x, z]) => at(x, y1, z)),
      bands: bands.map((b) => ({ tone: b.tone, pts: [...b.high, ...[...b.low].reverse()] })),
      // Hoops round a drum: its near side, drawn again part of the way down.
      hoops:
        s.shape === "drum" && s.h > 20
          ? [0.36, 0.68].map((k) => bands.flatMap((b) => b.high.map(([x, y]) => [x, round(y + k * s.h * PITCH.cos * zoom)])))
          : [],
      // Flat drawings on the three faces a viewer sees.
      topPlane: plane([x0, y1, s.z0], [1, 0, 0], [0, 0, 1]),
      frontPlane: plane([x0, y1, s.z1], [1, 0, 0], [0, -1, 0]),
      sidePlane: plane([x1, y1, s.z1], [0, 0, -1], [0, -1, 0]),
      size: [s.x1 - s.x0, s.h, s.z1 - s.z0],
    };
  };

  const boxes = {};
  const posed = layers.map((layer) => {
    const up = lift[layer.row];
    const solids = layer.solids.flatMap((s) => {
      const mid = (s.x0 + s.x1) / 2;
      const shift = mid * (apart - 1);
      boxes[s.id] = { x: mid + shift, w: s.x1 - s.x0, bottom: s.y0 + up, top: s.y0 + up + s.h, row: s.row };
      const body = solid(s, shift, up);
      body.on = s.on.map((p) =>
        solid(
          { ...p, x0: s.x0 + p.x, x1: s.x0 + p.x + p.w, z0: s.z0 + p.z, z1: s.z0 + p.z + p.d, y0: s.y0 + s.h, chamfer: p.chamfer ?? 1 },
          shift,
          up,
        ),
      );
      return [body];
    });
    const all = solids.flatMap((s) => [...s.top, ...s.bands.flatMap((b) => b.pts)]);
    const xs = all.map((p) => p[0]);
    const ys = all.map((p) => p[1]);
    // Leader lines start on the outermost corner of the layer, half way down its side.
    const first = solids[0];
    const last = solids[solids.length - 1];
    const half = (layer.h / 2) * PITCH.cos * zoom;
    const extreme = (s, dir) => s.top.reduce((m, p) => (dir * p[0] > dir * m[0] ? p : m));
    const l = extreme(first, -1);
    const r = extreme(last, 1);
    return {
      row: layer.row,
      solids,
      open: layer.row ? gapOpen(rows, layer.row - 1, e) : 1,
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      anchor: { left: [l[0], round(l[1] + half)], right: [r[0], round(r[1] + half)] },
      gapBelow: layer.row < rows - 1 ? gap * gapOpen(rows, layer.row, e) : 0,
    };
  });

  const front = D / 2 - 30;
  const edges = machine.edges.map((edge) => {
    const p = boxes[edge.from];
    const q = boxes[edge.to];
    if (p.row === q.row) {
      const dir = q.x > p.x ? 1 : -1;
      return { ...edge, row: p.row, end: q.row, flat: true, pts: [at(p.x + dir * p.w * 0.22, p.top, front), at(q.x - dir * q.w * 0.22, q.top, front)] };
    }
    const over = (x, b) => x > b.x - b.w / 2 + 8 && x < b.x + b.w / 2 - 8;
    const [narrow, wide] = p.w <= q.w ? [p, q] : [q, p];
    // A line that passes a whole layer keeps clear of the posts at the end.
    const x = narrow.x - (q.row - p.row > 1 ? narrow.w * 0.26 : 0);
    if (over(x, wide)) return { ...edge, row: p.row, end: q.row, pts: [at(x, p.bottom, front), at(x, q.top, front)] };
    const half = (p.bottom + q.top) / 2;
    return { ...edge, row: p.row, end: q.row, pts: [at(p.x, p.bottom, front), at(p.x, half, front), at(q.x, half, front), at(q.x, q.top, front)] };
  });

  // One flat shadow, thrown away from the light. It shrinks as the base lifts.
  const k = lerp(1, 0.88, ease(view));
  const long = lerp(34, 22, ease(view));
  const under = layers[rows - 1].solids.flatMap(footprint).map(([x, z]) => [x * k, z * k]);
  const shadow = hull([...under, ...under.map(([x, z]) => [x + long, z - long * 0.55])].map(([x, z]) => at(x, 0, z)));

  return { layers: posed, edges, shadow, explode: e, view };
}

/**
 * The cheap way to move a held pose: how far down each layer of `base` goes, and nothing else.
 * Edges are given relative to the layer they are drawn with.
 */
export function slide(machine, base, explode) {
  const e = clamp(explode);
  const { rows } = machine;
  const up = PITCH.cos * lerp(ZOOM.shut, ZOOM.open, ease(base.view));
  const now = lifts(rows, e);
  const was = lifts(rows, base.explode);
  // The drawing stays centred, so the whole of it sinks by half of what it grows.
  const ground = ((now[0] - was[0]) / 2) * up;
  const dy = now.map((l, r) => round(ground - (l - was[r]) * up));
  const down = ([x, y], by) => [x, round(y + by)];
  return {
    explode: e,
    ground: round(ground),
    layers: base.layers.map(({ row, anchor }) => ({
      row,
      dy: dy[row],
      open: row ? gapOpen(rows, row - 1, e) : 1,
      anchor: { left: down(anchor.left, dy[row]), right: down(anchor.right, dy[row]) },
    })),
    edges: base.edges.map((edge) => {
      const far = dy[edge.end] - dy[edge.row];
      const n = edge.pts.length - 1;
      return { ...edge, pts: edge.pts.map((p, i) => down(p, i === 0 ? 0 : i === n ? far : far / 2)) };
    }),
  };
}

/** The outline round a set of points. */
export function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const out = [];
    for (const q of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(p), ...half(p.reverse())];
}

/** The point `t` (0 to 1) of the way along a list of points. */
export function along(pts, t) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = clamp(t) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? Math.min(1, left / seg[i]) : 0;
      return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)];
    }
    left -= seg[i];
  }
  return pts[0];
}
