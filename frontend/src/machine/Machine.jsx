import { useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { caseById } from "../data/caseStudies";
import { motionOn } from "../motion/motion";
import { run } from "../motion/ticker";
import { LOOKS, SETS, paint } from "./parts";
import { VIEW, YAW, along, build, ease, hull, lerp, pose } from "./project";

const TONES = [0, 1, 2, 3];
const ROUNDS = 3;
const STAGE_MS = 400;

const shape = (pts) => (pts && pts.length ? `M${pts.map((p) => p.join(" ")).join("L")}Z` : "");
const line = (pts) => `M${pts.map((p) => p.join(" ")).join("L")}`;
const matrix = (m) => `matrix(${m.map((n) => +n.toFixed(4)).join(" ")})`;

/* What changes from frame to frame, in the order the elements stand in the drawing. The JSX below
   takes its first values from the same list, so the two can't drift apart. */
function solidValues(s, open, lean, out) {
  for (const t of TONES) out.push({ d: shape(s.bands.find((b) => b.tone === t)?.pts) });
  if (s.hoops.length) for (const h of s.hoops) out.push({ d: line(h) });
  if (s.shape === "box" && !s.set) out.push({ transform: matrix(s.frontPlane) }, { transform: matrix(s.sidePlane) });
  out.push({ d: shape(s.top) });
  if (!s.set && !(lean && s.row > 1)) out.push({ transform: matrix(s.topPlane) });
  if (!s.set && s.row) out.push({ d: shape(s.top), opacity: (0.7 * (1 - open)).toFixed(2) });
  for (const p of s.on) solidValues(p, 1, lean, out);
  if (!s.set) out.push({ d: shape(hull([...s.top, ...s.bands.flatMap((b) => b.pts)])) });
}
function values(p, lean) {
  const out = [{ d: shape(p.shadow) }];
  for (const layer of [...p.layers].reverse()) {
    if (!lean) for (const e of p.edges) if (e.row === layer.row && !e.flat) edgeValues(e, p.explode, out);
    for (const s of layer.solids) solidValues(s, layer.open, lean, out);
    if (!lean) for (const e of p.edges) if (e.row === layer.row && e.flat) edgeValues(e, p.explode, out);
  }
  return out;
}
function edgeValues(e, explode, out) {
  const end = e.pts[e.pts.length - 1];
  out.push(
    { d: line(e.pts), opacity: explode > 0.02 && (!e.flat || explode > 0.6) ? 1 : 0 },
    { cx: end[0], cy: end[1], opacity: explode > 0.02 && (!e.flat || explode > 0.6) ? 1 : 0 },
  );
}

const Art = ({ items, set }) =>
  items.map((q, i) =>
    q.k === "r" ? (
      <rect
        key={i}
        x={+q.x.toFixed(1)}
        y={+q.y.toFixed(1)}
        width={+q.w.toFixed(1)}
        height={+q.h.toFixed(1)}
        rx={q.r || undefined}
        fill={paint(set, q.f)}
      />
    ) : q.k === "c" ? (
      <circle key={i} cx={+q.x.toFixed(1)} cy={+q.y.toFixed(1)} r={q.r} fill={paint(set, q.f)} />
    ) : (
      <path
        key={i}
        d={line(q.pts.map((p) => p.map((n) => +n.toFixed(1))))}
        fill="none"
        stroke={paint(set, q.s)}
        strokeWidth={q.w}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    ),
  );

/**
 * One system as a machine. The drawing is put on the page once; after that a frame only updates
 * attributes, from the shared loop, so scrolling never re-renders anything.
 *
 *  onPose(pose)                   called after each drawn frame
 *  api.current.to(explode, turn)  ease towards a pose (turn: extra degrees)
 *  api.current.play()             send three rounds of packets along the edges
 */
export function Machine({ id, api, open = 0, crop, lean = false, near, active, onHover, onPick, onPose, className = "" }) {
  const looks = LOOKS[id];
  const model = useMemo(() => build(caseById[id].diagram, looks), [id, looks]);
  const start = useMemo(() => pose(model, open), []); // eslint-disable-line -- later poses are drawn by hand
  const svg = useRef(null);
  const report = useRef(onPose);
  report.current = onPose;
  const now = useRef({ e: open, turn: 0, toE: open, toTurn: 0, playing: 0 });

  const handle = useMemo(() => {
    let els;
    let packets;
    let shown = [];
    const draw = () => {
      if (!svg.current) return null;
      els ||= [...svg.current.querySelectorAll("[data-live]")];
      packets ||= [...svg.current.querySelectorAll(".packet")];
      const s = now.current;
      const p = pose(model, s.e, lerp(YAW.shut, YAW.open, ease(s.e)) + s.turn);
      values(p, lean).forEach((attrs, i) => {
        const was = shown[i] || {};
        for (const k in attrs) if (was[k] !== attrs[k]) els[i]?.setAttribute(k, attrs[k]);
        shown[i] = attrs;
      });
      report.current?.(p);
      return p;
    };
    const movePackets = (p, t) => {
      const stageOf = (e) => (e.flat ? model.rows - 1 : e.row);
      const stages = Math.max(...p.edges.map(stageOf)) + 1;
      const at = (t / STAGE_MS) % stages;
      const live = t < ROUNDS * stages * STAGE_MS;
      p.edges.forEach((e, i) => {
        const el = packets[packetOrder(p)[i]];
        const k = at - stageOf(e);
        const on = live && k >= 0 && k < 1;
        el?.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          const [x, y] = along(e.pts, ease(k));
          el?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        }
      });
      return live;
    };
    const step = (time, dt) => {
      const s = now.current;
      const k = motionOn() ? 1 - Math.exp(-dt / 90) : 1;
      s.e += (s.toE - s.e) * k;
      s.turn += (s.toTurn - s.turn) * k;
      const still = Math.abs(s.toE - s.e) < 0.0008 && Math.abs(s.toTurn - s.turn) < 0.02;
      if (still) Object.assign(s, { e: s.toE, turn: s.toTurn });
      const p = draw();
      if (!p) return false;
      if (s.playing && !movePackets(p, time - s.playing)) s.playing = 0;
      return !still || Boolean(s.playing);
    };
    return {
      to(e, turn = 0) {
        const s = now.current;
        if (s.toE === e && s.toTurn === turn) return;
        Object.assign(s, { toE: e, toTurn: turn });
        run(step);
      },
      play() {
        if (!motionOn() || lean) return;
        now.current.playing = performance.now();
        run(step);
      },
    };
  }, [model, lean]);
  useImperativeHandle(api, () => handle, [handle]);
  useEffect(() => () => void (now.current.playing = 0), []);

  const live = values(start, lean);
  let n = 0;
  const next = () => ({ "data-live": "", ...live[n++] });

  const solid = (s, set, look) => {
    const c = SETS[set];
    const [w, h, d] = s.size;
    return (
      <>
        {TONES.map((t) => (
          <path key={t} {...next()} fill={c[t]} />
        ))}
        {s.hoops.map((_, i) => (
          <path key={`h${i}`} {...next()} fill="none" stroke={c.line} strokeWidth="2" />
        ))}
        {look && s.shape === "box" && (
          <>
            <g {...next()}>{look.front && <Art items={look.front(w, h)} set={set} />}</g>
            <g {...next()}>{look.side && <Art items={look.side(d, h)} set={set} />}</g>
          </>
        )}
        <path {...next()} fill={c.top} />
        {look && !(lean && s.row > 1) && <g {...next()}>{look.top && <Art items={look.top(w, d)} set={set} />}</g>}
        {look && s.row > 0 && <path {...next()} fill={c[3]} />}
      </>
    );
  };
  const edge = (e) => (
    <g key={`${e.from}-${e.to}`} className="edge">
      <path {...next()} strokeDasharray={e.dashed ? "5 5" : undefined} />
      <ellipse {...next()} rx="6" ry="3" />
      <g className="packet" opacity="0">
        <circle r="7.5" />
        <circle r="4" className="core" />
      </g>
    </g>
  );

  return (
    <svg ref={svg} className={`machine ${className}`} viewBox={crop || `0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true" focusable="false">
      <path className="ground" {...next()} />
      {[...start.layers].reverse().map((layer, i) => (
        <g key={layer.row} className="layer" style={{ "--i": i }}>
          {!lean && start.edges.filter((e) => e.row === layer.row && !e.flat).map(edge)}
          {layer.solids.map((s) => (
            <g
              key={s.id}
              className={`part${active === s.id ? " on" : near?.has(s.id) ? " near" : ""}${looks[s.id].set === "ink" ? " dark" : ""}`}
              data-part={s.id}
              onPointerEnter={onHover && ((e) => e.pointerType === "mouse" && onHover(s.id))}
              onPointerLeave={onHover && ((e) => e.pointerType === "mouse" && onHover(null))}
              onClick={onPick && (() => onPick(s.id))}
            >
              {solid(s, looks[s.id].set, looks[s.id])}
              {s.on.map((p) => (
                <g key={p.id}>{solid(p, p.set)}</g>
              ))}
              <path className="outline" {...next()} />
            </g>
          ))}
          {!lean && start.edges.filter((e) => e.row === layer.row && e.flat).map(edge)}
        </g>
      ))}
    </svg>
  );
}

/** Packets stand in the drawing layer by layer from the bottom, while edges are listed from the top. */
function packetOrder(p) {
  const drawn = [...p.layers]
    .reverse()
    .flatMap((l) => [...p.edges.filter((e) => e.row === l.row && !e.flat), ...p.edges.filter((e) => e.row === l.row && e.flat)]);
  return p.edges.map((e) => drawn.indexOf(e));
}
