// How each part of each machine looks: its colour, its shape, and the small details that say what it
// is. Details are flat drawings in the units of the face they sit on (u to the right, v down), given
// as plain data so the same list can be drawn as SVG on the page or as pixels in a check.
//
//   { k: "r", x, y, w, h, r, f }   rounded box      f and s name a colour in the slab's set
//   { k: "c", x, y, r, f }         circle
//   { k: "l", pts, s, w }          line

export const SETS = {
  violet: { top: "#cfc1ff", 0: "#a893fb", 1: "#8b72ee", 2: "#6f55d6", 3: "#5a41bd", edge: "#ebe4ff", line: "#33217f" },
  green: { top: "#9df5cb", 0: "#37bd82", 1: "#1c9c66", 2: "#138052", 3: "#0c6741", edge: "#d3fbe6", line: "#06331f" },
  tomato: { top: "#ffb79e", 0: "#ee5b35", 1: "#d8431d", 2: "#b83412", 3: "#97280b", edge: "#ffdccf", line: "#4a1103" },
  yellow: { top: "#ffe27a", 0: "#ffcd2b", 1: "#f5b700", 2: "#d79c00", 3: "#b88400", edge: "#fff5cf", line: "#4d3600" },
  white: { top: "#ffffff", 0: "#f1f0ec", 1: "#e4e2dc", 2: "#cbc8c0", 3: "#b3b0a7", edge: "#ffffff", line: "#121212" },
  ink: { top: "#45454b", 0: "#2d2d32", 1: "#222226", 2: "#19191c", 3: "#101012", edge: "#6d6d75", line: "#f4f2ec" },
};
/** Colours a detail may use besides its slab's own. */
export const NAMED = { white: "#ffffff", ink: "#121212", yellow: "#ffc917", violet: "#b9a5ff", green: "#3ecf8e", tomato: "#ff6b45", paper: "#fffdf6" };

const r = (x, y, w, h, rad, f) => ({ k: "r", x, y, w, h, r: rad, f });
const c = (x, y, rad, f) => ({ k: "c", x, y, r: rad, f });
const l = (pts, s, w) => ({ k: "l", pts, s, w });
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i)).flat();

/* Things most slabs share. */
const screws = (w, h, i = 7) => [[i, i], [w - i, i], [i, h - i], [w - i, h - i]].flatMap(([x, y]) => [c(x, y, 2.6, "line"), c(x, y, 1.5, 2)]);
const lid = (w, h) => screws(w, h, 13);
const vents = (w, h, n = 7) => many(n, (i) => r(w / 2 + (i - (n - 1) / 2) * 9 - 2, h * 0.26, 4, h * 0.48, 2, "line"));
const fins = (w, h) => many(Math.floor((w - 24) / 8), (i) => r(12 + i * 8, h * 0.18, 3, h * 0.64, 1.5, "line"));

const word = (x, y, w, f) => r(x, y, w, 7, 2, f);
const scribble = (x, y, w, s) => {
  const pts = [];
  for (let i = 0; i <= w; i += 2) pts.push([x + i, y + Math.sin(i * 0.62) * 3.4 + Math.sin(i * 0.23 + x) * 2.2]);
  return l(pts, s, 2);
};

const chip = (w, d, f = "line") => {
  const s = 52;
  const x = w / 2 - s / 2;
  const y = d * 0.62 - s / 2;
  return [
    ...many(5, (i) => [r(x - 9, y + 6 + i * 9, 70, 4, 1, "line"), r(x + 6 + i * 9, y - 9, 4, 70, 1, "line")]),
    r(x, y, s, s, 5, f),
    r(x + 9, y + 9, s - 18, s - 18, 3, "edge"),
    c(x + 17, y + 17, 2.6, f),
  ];
};

const lock = (x, y, k = 1) => [r(x - 13 * k, y - 11 * k, 26 * k, 22 * k, 11 * k, "line"), c(x, y - 2.5 * k, 4 * k, "edge"), r(x - 1.7 * k, y - 1 * k, 3.4 * k, 8 * k, 1, "edge")];

const branch = (x, y, w, h) => [
  l([[x, y + h], [x + w, y + h]], "line", 3),
  l([[x + w * 0.18, y + h], [x + w * 0.32, y], [x + w * 0.62, y], [x + w * 0.76, y + h]], "line", 3),
  ...[[0, h], [0.18, h], [0.47, 0], [0.76, h]].flatMap(([u, v]) => [c(x + w * u, y + v, 5, "line"), c(x + w * u, y + v, 2.4, "edge")]),
  c(x + w, y + h, 6, "line"),
];

const plan = (w, d) => {
  const x = 14;
  const y = 14;
  const W = w - 28;
  const D = d - 28;
  return [
    r(x, y, W, D, 2, "edge"),
    r(x + W * 0.52, y, W * 0.48, D * 0.46, 0, "yellow"),
    c(x + W * 0.76, y + D * 0.22, 8, "tomato"),
    l([[x, y], [x + W, y], [x + W, y + D], [x + W * 0.72, y + D]], "line", 4),
    l([[x + W * 0.44, y + D], [x, y + D], [x, y]], "line", 4),
    l([[x + W * 0.52, y], [x + W * 0.52, y + D * 0.2]], "line", 4),
    l([[x + W * 0.52, y + D * 0.38], [x + W * 0.52, y + D * 0.46], [x + W, y + D * 0.46]], "line", 4),
    l([[x, y + D * 0.6], [x + W * 0.3, y + D * 0.6]], "line", 4),
  ];
};

const lamp = (x, y, f) => [c(x, y, 5, "line"), c(x, y, 3.2, f)];

// set: colour set. shape: box or drum. top, front, side: drawings, given the face's width and height.
// on: small solids standing on the slab, for the top layer only.
export const LOOKS = {
  "ocr-llm": {
    page: {
      set: "white",
      top: (w, d) => [
        r(10, 10, w - 20, d - 20, 3, "paper"),
        ...many(6, (i) => l([[24, 34 + i * 19], [w - 24, 34 + i * 19]], 2, 1)),
        ...many(6, (i) => [scribble(26, 29 + i * 19, [70, 58, 82, 44, 76, 50][i], "ink"), scribble(26 + [82, 70, 94, 56, 88, 62][i], 29 + i * 19, [84, 92, 60, 104, 66, 40][i], "ink")]),
        l([[20, 58], [w - 20, 58], [w - 20, 78], [20, 78], [20, 58]], "tomato", 3),
      ],
      front: (w, h) => many(5, (i) => l([[4, 5 + (i * (h - 8)) / 5], [w - 4, 5 + (i * (h - 8)) / 5]], 2, 1.4)),
      side: (w, h) => many(5, (i) => l([[4, 5 + (i * (h - 8)) / 5], [w - 4, 5 + (i * (h - 8)) / 5]], 2, 1.4)),
    },
    conf: {
      set: "tomato",
      top: (w, d) => [...lid(w, d), ...chip(w, d)],
      front: (w, h) => [r(14, h / 2 - 11, w - 48, 22, 4, "line"), ...many(11, (i) => r(20 + i * ((w - 62) / 11), h / 2 - [3, 6, 8, 5, 7, 3, 6, 8, 4, 6, 3][i], 3, [3, 6, 8, 5, 7, 3, 6, 8, 4, 6, 3][i] * 2, 1.5, "edge")), ...lamp(w - 18, h / 2, "yellow")],
      side: fins,
    },
    paddle: {
      set: "violet",
      top: (w, d) => [...lid(w, d), ...chip(w, d)],
      front: (w, h) => [[w * 0.32, 13], [w * 0.68, 13]].flatMap(([x, q]) => [c(x, h / 2, q, "line"), c(x, h / 2, 9, "edge"), c(x + 2, h / 2 + 1, 4.6, "line")]),
      side: vents,
    },
    rover: {
      set: "ink",
      top: (w, d) => [...lid(w, d), ...many(3, (row) => [44, 30, 56, 38].map((len, i) => word(w / 2 - 98 + [0, 52, 90, 154][i], d * 0.5 + row * 20, len, row === 1 && i === 1 ? "tomato" : row === 2 ? "line" : "edge")))],
      front: (w, h) => many(4, (i) => [r(16 + i * 48, h / 2 - 10, 40, 20, 3, "white"), word(22 + i * 48, h / 2 - 3.5, [26, 18, 28, 22][i], "ink")]).concat(lamp(w - 18, h / 2, "green")),
      side: vents,
    },
    cache: {
      set: "violet",
      shape: "drum",
      top: (w, d) => [c(w / 2, d / 2 - 24, 5, "line"), c(w / 2, d / 2 + 24, 5, "line")],
    },
    llm: {
      set: "white",
      top: (w, d) => [...lid(w, d), r(22, d * 0.5, w - 44, 44, 6, "line"), word(32, d * 0.5 + 11, 26, "edge"), word(32, d * 0.5 + 26, 40, "tomato")],
      front: (w, h) => [r(14, h / 2 - 9, w * 0.46, 18, 3, "line"), r(18, h / 2 - 5, w * 0.24, 10, 2, "tomato"), ...lamp(w - 34, h / 2, "green"), ...lamp(w - 18, h / 2, 2)],
      side: vents,
    },
    review: {
      set: "violet",
      top: (w, d) => [...lid(w, d), ...many(3, (i) => [r(46 + i * 52, d * 0.46, 44, 56, 4, "edge"), ...many(4, (j) => r(53 + i * 52, d * 0.46 + 9 + j * 10, [30, 24, 30, 18][j], 3.5, 1.5, "line"))])],
      front: (w, h) => [r(16, h / 2 - 5, w * 0.52, 10, 5, "line"), l([[w - 40, h / 2], [w - 32, h / 2 + 8], [w - 17, h / 2 - 8]], "edge", 5)],
      side: vents,
    },
  },
  lastseen: {
    web: {
      set: "white",
      top: plan,
      front: (w, h) => [r(10, h / 2 - 6, w - 20, 12, 6, "line"), c(20, h / 2, 2.6, "tomato"), c(29, h / 2, 2.6, "yellow"), c(38, h / 2, 2.6, "green")],
    },
    http: {
      set: "green",
      top: (w, d) => [...lid(w, d), ...many(4, (i) => r(20, d * 0.3 + i * 19, w - 40, 9, 4.5, "line")), ...many(4, (i) => c([w - 27, w - 40, w - 27, w - 52][i], d * 0.3 + 4.5 + i * 19, 2.8, "edge"))],
      front: (w, h) => many(3, (i) => [r(11 + i * 21, h / 2 - 7, 16, 14, 3, "line"), r(15 + i * 21, h / 2 - 3, 8, 6, 1, "edge")]),
    },
    mcp: {
      set: "ink",
      on: (w, d) => [
        { shape: "drum", x: w / 2 - 15, z: d * 0.2, w: 30, d: 30, h: 7, id: "preview", set: "white" },
        { shape: "drum", x: w / 2 - 15, z: d * 0.56, w: 30, d: 30, h: 7, id: "apply", set: "yellow" },
      ],
      top: (w, d) => [...lid(w, d), c(w / 2, d * 0.2 + 15, 20, "line"), c(w / 2, d * 0.2 + 15, 18, 3), c(w / 2, d * 0.56 + 15, 20, "line"), c(w / 2, d * 0.56 + 15, 18, 3)],
      front: (w, h) => [r(12, h / 2 - 2, w - 24, 4, 2, "line")],
      side: vents,
    },
    guard: {
      set: "tomato",
      top: (w, d) => [...lid(w, d), ...lock(w / 2, d * 0.62, 1.9)],
      front: (w, h) => [r(12, h / 2 - 3.5, w / 2 - 34, 7, 3.5, "line"), r(w / 2 + 22, h / 2 - 3.5, w / 2 - 34, 7, 3.5, "line"), ...lock(w / 2, h / 2)],
      side: vents,
    },
    world: {
      set: "yellow",
      top: (w, d) => [...lid(w, d), ...many(3, (j) => many(9, (i) => c(40 + i * 20, d * 0.46 + j * 21, [2, 3, 4, 3, 2, 4, 6, 8, 5, 3, 4, 6, 4, 3, 5, 9, 7, 4, 2, 3, 4, 3, 2, 3, 5, 4, 3][j * 9 + i], "line")))],
      front: (w, h) => [r(16, h / 2 - 14, w - 72, 28, 5, "line"), ...many(8, (i) => r(24 + i * 20, h / 2 + 9 - [5, 9, 13, 18, 11, 7, 5, 4][i], 13, [5, 9, 13, 18, 11, 7, 5, 4][i], 1.5, i === 3 ? "tomato" : "edge")), ...lamp(w - 36, h / 2, "tomato"), ...lamp(w - 19, h / 2, "green")],
      side: fins,
    },
    git: {
      set: "white",
      top: (w, d) => [...lid(w, d), ...branch(24, d * 0.52, w - 50, 34)],
      front: (w, h) => branch(16, h / 2 - 9, w - 36, 18),
      side: vents,
    },
    sqlite: { set: "green", shape: "drum", top: (w, d) => [c(w / 2, d / 2 - 24, 5, "line"), c(w / 2, d / 2 + 24, 5, "line")] },
  },
  "financial-tracker": {
    ui: {
      set: "white",
      top: (w, d) => [r(12, 14, w - 24, d - 28, 5, "line"), l([[24, d * 0.72], [40, d * 0.58], [54, d * 0.64], [70, d * 0.4], [w - 24, d * 0.28]], "tomato", 5), l([[24, d * 0.8], [w - 24, d * 0.8]], 3, 2), r(24, 26, 34, 6, 3, "yellow")],
      front: (w, h) => many(9, (i) => r(12 + i * 10.4, h / 2 - 5, 7, 10, 2, "line")),
      side: vents,
    },
    agent: {
      set: "ink",
      on: (w, d) => [{ shape: "drum", x: w / 2 - 23, z: d * 0.42 - 6, w: 46, d: 46, h: 12, id: "plug", set: "violet" }],
      top: (w, d) => [...lid(w, d), c(w / 2, d * 0.42 + 17, 29, "line"), c(w / 2, d * 0.42 + 17, 26.5, 3)],
      front: (w, h) => [c(w * 0.3, h / 2, 6, "line"), c(w * 0.5, h / 2, 6, "line"), r(w * 0.66, h / 2 - 3, 22, 6, 3, "line")],
      side: vents,
    },
    filter: {
      set: "yellow",
      top: (w, d) => [...lid(w, d), r(38, d * 0.58, w - 76, 14, 7, "line"), r(44, d * 0.58 + 5, w - 88, 4, 2, "edge")],
      front: (w, h) => [r(16, h / 2 - 5, 74, 10, 5, "line"), ...lock(w / 2 + 4, h / 2, 1.25), ...many(4, (i) => lamp(w - 72 + i * 17, h / 2, i < 3 ? "green" : "tomato"))],
      side: fins,
    },
    import: {
      set: "white",
      top: (w, d) => [...lid(w, d), r(16, d * 0.56, w - 32, 12, 6, "line")],
      front: (w, h) => [r(10, h * 0.2, w - 20, 7, 3.5, "line"), r(17, h * 0.2 + 4, w - 34, h * 0.56, 1, "white"), ...many(3, (i) => r(23, h * 0.2 + 10 + i * 6, [w - 46, w - 56, w - 50][i], 2.4, 1, i === 1 ? "tomato" : "line"))],
    },
    tax: {
      set: "tomato",
      top: (w, d) => [...lid(w, d), c(w / 2, d * 0.62, 20, "line"), c(w / 2, d * 0.62, 15, "edge")],
      front: (w, h) => [w * 0.29, w * 0.71].flatMap((x, i) => [c(x, h / 2, 12, "line"), c(x, h / 2, 9, "edge"), l([[x, h / 2], [x + [-4, 5][i], h / 2 - 6]], "line", 2.4)]),
    },
    tools: {
      set: "ink",
      top: (w, d) => [...lid(w, d), ...many(3, (i) => [r(18, d * 0.42 + i * 24, w - 36, 14, 7, "line"), c(i === 1 ? 25 : w - 25, d * 0.42 + 7 + i * 24, 5, i === 1 ? "tomato" : "green")])],
      front: (w, h) => many(3, (i) => [r(12 + i * 20, h / 2 - 11, 11, 22, 5.5, "line"), c(17.5 + i * 20, h / 2 + (i === 1 ? 5 : -5), 4, i === 1 ? "tomato" : "green")]),
      side: vents,
    },
    db: { set: "tomato", shape: "drum", top: (w, d) => [c(60, d / 2, 5, "line"), c(w - 60, d / 2, 5, "line")] },
  },
};

/** The colour a detail asks for: one of its slab's own shades, or a named one. */
export const paint = (set, name) => SETS[set][name] ?? NAMED[name];
