import { useMemo, useRef, useState } from "react";
import { caseById } from "../data/caseStudies";
import { useIdle, useMedia } from "../hooks/hooks";
import { LOOKS } from "../machine/parts";
import { Machine } from "../machine/Machine";
import { VIEW, build, clamp, pose } from "../machine/project";
import { useScrollFollow } from "../motion/scroll";
import { Icon } from "./Icon";
import { LinkButtons, VisibilityBadge, plain } from "./Shared";
import { GateToy } from "./toys/GateToy";
import { HomeToy } from "./toys/HomeToy";
import { VoteToy } from "./toys/VoteToy";

// How each system is staged: its colour field, how its title breaks, and its working part.
const STAGING = {
  "ocr-llm": { field: "violet", len: 8.1, Toy: VoteToy },
  lastseen: { field: "green", len: 6.6, side: "left", Toy: HomeToy },
  "financial-tracker": { field: "tomato", len: 6.4, Toy: GateToy },
};
export const fieldOf = (id) => STAGING[id].field;

export const PIN = "(min-width: 1000px) and (min-height: 640px)";
const BAR = 60; // the height of the sticky header

export function Flagship({ f, motion, onOpenCase }) {
  const study = caseById[f.id];
  const { field, len, side = "right", Toy } = STAGING[f.id];
  const { diagram } = study;
  const wide = useMedia(PIN);
  const pinned = wide && motion;
  const ready = useIdle();

  const section = useRef(null);
  const track = useRef(null);
  const box = useRef(null);
  const list = useRef(null);
  const machine = useRef(null);
  const played = useRef(false);
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState(null);
  const active = hover || picked;
  const node = diagram.nodes.find((n) => n.id === active);
  const near = useMemo(
    () => active && new Set(diagram.edges.filter((e) => e[0] === active || e[1] === active).flatMap((e) => [e[0], e[1]])),
    [active, diagram],
  );

  // Where each layer's name goes once the machine is apart.
  const anchors = useMemo(() => pose(build(diagram, LOOKS[f.id]), 1).layers.map((l) => l.anchor[side]), [diagram, f.id, side]);

  const open = (e) => {
    machine.current?.to(e);
    // The packets run once each time the machine has come apart.
    if (e >= 0.98 && !played.current) {
      played.current = true;
      machine.current?.play();
    } else if (e < 0.5) played.current = false;
  };

  useScrollFollow(
    pinned ? track : box,
    (rect, vh) => {
      if (rect.bottom < -vh || rect.top > vh * 2) return;
      if (!pinned) {
        const middle = rect.top + rect.height / 2;
        return open(clamp((vh * 0.92 - middle) / (vh * 0.4)));
      }
      const p = clamp((BAR - rect.top) / (rect.height - (vh - BAR)));
      const e = clamp((p - 0.05) / 0.7);
      open(e);
      const s = section.current;
      s.dataset.half = p > 0.46 ? "2" : "1";
      s.style.setProperty("--wdth", (80 + 45 * e).toFixed(1));
      [...list.current.children].forEach((li, row) => (li.dataset.shown = String(e > 0.2 + (row * 0.6) / (diagram.rows - 1))));
    },
    motion && ready,
  );

  // Names ride along with their layers.
  const onPose = (p) => {
    if (pinned) p.layers.forEach((l) => list.current?.children[l.row]?.style.setProperty("--y", ((l.anchor[side][1] / VIEW.h) * 100).toFixed(2)));
  };

  return (
    <article
      className={`flag f-${field}${side === "left" ? " flip" : ""}${pinned ? " pinned" : ""}`}
      id={`work-${f.id}`}
      ref={section}
      data-half="1"
      aria-labelledby={`title-${f.id}`}
      style={{ "--len": len }}
    >
      <div className="track" ref={track}>
        <div className="pin">
          <div className="wrap flag-in">
            <div className="flag-text">
              <p className="kicker">{plain(f.kicker)}</p>
              <h3 id={`title-${f.id}`}>
                {f.title.split(" ").map((w, i) => (
                  <span key={w}>{i ? ` ${w}` : w}</span>
                ))}
              </h3>
              <VisibilityBadge visibility={f.visibility} />
              <div className="swap">
                <p className="summary">{f.summary}</p>
                <ul className="points">
                  {f.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="stage">
              <div className="machine-box" ref={box}>
                {ready && (
                  <Machine
                    key={motion ? "moving" : "still"}
                    id={f.id}
                    api={machine}
                    open={motion ? 0 : 1}
                    active={active}
                    near={near}
                    onHover={setHover}
                    onPick={(id) => setPicked((p) => (p === id ? null : id))}
                    onPose={onPose}
                  />
                )}
              </div>
              <ol key={pinned ? "pinned" : "still"} className="layers" ref={list} aria-label={`${study.title}, layer by layer from the top`}>
                {anchors.map(([x, y], row) => (
                  <li key={row} style={{ "--y": ((y / VIEW.h) * 100).toFixed(2), "--x": ((x / VIEW.w) * 100).toFixed(2) }}>
                    {diagram.nodes
                      .filter((n) => n.row === row)
                      .map((n) => (
                        <button
                          key={n.id}
                          aria-pressed={picked === n.id}
                          className={active === n.id ? "on" : undefined}
                          onClick={() => setPicked((p) => (p === n.id ? null : n.id))}
                          onPointerEnter={(e) => e.pointerType === "mouse" && setHover(n.id)}
                          onPointerLeave={() => setHover(null)}
                        >
                          <b>{n.title}</b>
                          <span>{n.sub}</span>
                        </button>
                      ))}
                  </li>
                ))}
              </ol>
            </div>
            <div className="readout">
              <p aria-live="polite">
                {node ? (
                  <>
                    <b>{node.title}.</b> {node.detail}
                  </>
                ) : (
                  "Pick a part to see what it does."
                )}
              </p>
              {motion && (
                <button className="btn btn-line btn-small" onClick={() => machine.current?.play()}>
                  <Icon name="play" /> Run it
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap working">
        <Toy motion={motion} />
        <dl className="metrics">
          {study.metrics.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>
                <b>{m.value}</b>
                <span>
                  Measured on {m.on}. <span className="source">Source: {m.source}</span>
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <div className="flag-foot">
          <button className="btn" onClick={() => onOpenCase(f.id)} aria-haspopup="dialog">
            Open the case study<span className="sr-only">: {f.title}</span> <Icon name="arrowRight" />
          </button>
          <LinkButtons items={f.links} about={f.title} />
          <p className="stack">Built with {f.stack.join(", ")}.</p>
        </div>
      </div>
    </article>
  );
}
