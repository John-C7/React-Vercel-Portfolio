import { useId, useMemo, useState } from "react";
import { useMedia } from "../hooks/hooks";

// Draws a case study's architecture from data (see data/caseStudies.js): rows of boxes joined by
// straight or stepped arrows. Two layouts share one description, so text stays readable on a phone
// instead of being a desktop drawing scaled down.
const LAYOUT = {
  wide: { width: 720, box: 66, gap: 46, pad: 8, title: 15, sub: 12, char: 7.7, showSub: true },
  compact: { width: 344, box: 54, gap: 36, pad: 4, title: 12.5, sub: 0, char: 6.7, showSub: false },
};

/** Breaks a title into at most two lines of roughly `max` characters. */
function wrap(text, max) {
  if (text.length <= max) return [text];
  const words = text.split(" ");
  let first = "";
  while (words.length > 1 && `${first} ${words[0]}`.trim().length <= max) first = `${first} ${words.shift()}`.trim();
  if (!first) first = words.shift();
  return words.length ? [first, words.join(" ")] : [first];
}

function layout(diagram, L) {
  const boxes = {};
  for (const n of diagram.nodes) {
    const w = n.w * (L.width - L.pad * 2);
    const cx = L.pad + n.x * (L.width - L.pad * 2);
    const y = L.pad + n.row * (L.box + L.gap);
    boxes[n.id] = { ...n, x: cx - w / 2, cx, y, w, h: L.box, lines: wrap(n.title, Math.floor((w - 12) / L.char)) };
  }
  const edges = diagram.edges.map(([from, to, opts = {}]) => {
    const a = boxes[from];
    const b = boxes[to];
    if (a.row === b.row) {
      const right = b.cx > a.cx;
      const y = a.y + a.h / 2;
      const x1 = right ? a.x + a.w : a.x;
      const x2 = right ? b.x - 3 : b.x + b.w + 3;
      return { from, to, ...opts, d: `M${x1} ${y}H${x2}`, lx: (x1 + x2) / 2, ly: y - 8 };
    }
    const y1 = a.y + a.h;
    const y2 = b.y - 3;
    // Prefer one straight drop: from the narrower box's centre if it lies over the wider one.
    const over = (x, box) => x > box.x + 14 && x < box.x + box.w - 14;
    const [narrow, other] = a.w <= b.w ? [a, b] : [b, a];
    if (over(narrow.cx, other)) return { from, to, ...opts, d: `M${narrow.cx} ${y1}V${y2}`, lx: narrow.cx + 10, ly: (y1 + y2) / 2 + 4, start: true };
    const mid = (y1 + y2) / 2;
    return { from, to, ...opts, d: `M${a.cx} ${y1}V${mid}H${b.cx}V${y2}`, lx: (a.cx + b.cx) / 2, ly: mid - 6 };
  });
  return { boxes: Object.values(boxes), edges, height: L.pad * 2 + diagram.rows * L.box + (diagram.rows - 1) * L.gap };
}

export function Diagram({ diagram }) {
  const compact = useMedia("(max-width: 640px)");
  const L = compact ? LAYOUT.compact : LAYOUT.wide;
  const { boxes, edges, height } = useMemo(() => layout(diagram, L), [diagram, L]);
  const [picked, setPicked] = useState(null);
  const [hover, setHover] = useState(null);
  const arrow = `arrow-${useId().replace(/[^\w-]/g, "")}`;

  const active = hover || picked;
  const shown = diagram.nodes.find((n) => n.id === active);
  const near = active && new Set([active, ...edges.filter((e) => e.from === active || e.to === active).flatMap((e) => [e.from, e.to])]);

  return (
    <figure className="diagram">
      <svg viewBox={`0 0 ${L.width} ${height}`} role="group" aria-label={diagram.label} className={active ? "has-active" : undefined}>
        <defs>
          <marker id={arrow} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0.8 6.4 4 0 7.2Z" />
          </marker>
        </defs>
        <g className="d-edges" aria-hidden="true">
          {edges.map((e) => (
            <g key={`${e.from}-${e.to}`} className={active && (e.from === active || e.to === active) ? "on" : undefined}>
              <path d={e.d} markerEnd={`url(#${arrow})`} strokeDasharray={e.dashed ? "4 5" : undefined} />
              {e.label && (
                <text x={e.lx} y={e.ly} textAnchor={e.start ? "start" : "middle"}>
                  {e.label}
                </text>
              )}
            </g>
          ))}
        </g>
        {boxes.map((b) => {
          const sub = L.showSub && b.sub;
          const lineH = L.title * 1.2;
          const block = b.lines.length * lineH + (sub ? L.sub * 1.4 : 0);
          const top = b.y + (b.h - block) / 2 + L.title * 0.92;
          return (
            <g
              key={b.id}
              className={`d-node${b.tone ? ` ${b.tone}` : ""}${active === b.id ? " active" : ""}${near && !near.has(b.id) ? " dim" : ""}`}
              role="button"
              tabIndex={0}
              aria-pressed={picked === b.id}
              onClick={() => setPicked((p) => (p === b.id ? null : b.id))}
              onKeyDown={(e) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                setPicked((p) => (p === b.id ? null : b.id));
              }}
              onMouseEnter={() => setHover(b.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(b.id)}
              onBlur={() => setHover(null)}
            >
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="12" />
              {b.lines.map((line, i) => (
                <text key={line} className="d-title" x={b.cx} y={top + i * lineH} textAnchor="middle" fontSize={L.title}>
                  {line}{" "}
                </text>
              ))}
              {sub && b.lines.length === 1 && (
                <text className="d-sub" x={b.cx} y={top + lineH + 2} textAnchor="middle" fontSize={L.sub}>
                  {b.sub}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption aria-live="polite">
        {shown ? (
          <>
            <b>{shown.title}.</b> {shown.detail}
          </>
        ) : (
          <>Pick a box to see what it does and what it talks to.</>
        )}
      </figcaption>
    </figure>
  );
}
