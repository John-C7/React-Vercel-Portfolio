// The machines as plain SVG text, for pictures made outside the page.
import { caseStudies } from "../src/data/caseStudies.js";
import { LOOKS, SETS, paint } from "../src/machine/parts.js";
import { build, pose } from "../src/machine/project.js";

const d = (pts) => pts.map((p) => p.map((n) => +n.toFixed(1)).join(" ")).join("L");
const area = (pts, fill, more = "") => `<path d="M${d(pts)}Z" fill="${fill}"${more}/>`;

const art = (set, items, plane) =>
  `<g transform="matrix(${plane.map((n) => +n.toFixed(4)).join(" ")})">${items
    .map((q) =>
      q.k === "r"
        ? `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="${q.r}" fill="${paint(set, q.f)}"/>`
        : q.k === "c"
          ? `<circle cx="${q.x}" cy="${q.y}" r="${q.r}" fill="${paint(set, q.f)}"/>`
          : `<path d="M${d(q.pts)}" fill="none" stroke="${paint(set, q.s)}" stroke-width="${q.w}" stroke-linejoin="round" stroke-linecap="round"/>`,
    )
    .join("")}</g>`;

function solid(s, set, look = {}) {
  const [w, h, depth] = s.size;
  return [
    ...s.bands.map((b) => area(b.pts, SETS[set][b.tone])),
    ...s.hoops.map((p) => `<path d="M${d(p)}" fill="none" stroke="${SETS[set].line}" stroke-width="2"/>`),
    s.shape === "box" && look.front ? art(set, look.front(w, h), s.frontPlane) : "",
    s.shape === "box" && look.side ? art(set, look.side(depth, h), s.sidePlane) : "",
    area(s.top, SETS[set].top),
    look.top ? art(set, look.top(w, depth), s.topPlane) : "",
    ...s.on.map((p) => solid(p, p.set)),
  ].join("");
}

export function machineSvg(id, explode = 0, viewBox = "36 138 348 362") {
  const looks = LOOKS[id];
  const p = pose(build(caseStudies.find((c) => c.id === id).diagram, looks), explode);
  const layers = [...p.layers].reverse().map((l) => l.solids.map((s) => solid(s, looks[s.id].set, looks[s.id])).join(""));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${area(p.shadow, "#000", ' opacity="0.2"')}${layers.join("")}</svg>`;
}

export const trio = () => caseStudies.map((c) => machineSvg(c.id)).join("");
