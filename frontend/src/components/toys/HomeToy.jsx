import { useEffect, useRef, useState } from "react";
import { ease } from "../../motion/math";
import { useRun, useScript } from "../../motion/script";
import { run as frames } from "../../motion/ticker";
import { PLACES, chances, found, foundAt, likeliest, notThere, percents, standing, start, undo } from "../../toys/locate";
import { FURNITURE, ROOM, divider, floor, walls } from "../../toys/room";
import { Icon } from "../Icon";
import { Window } from "../Window";

const d = (pts) => `M${pts.map((p) => p.join(" ")).join("L")}Z`;
const Box = ({ b }) => (
  <>
    <path className="b-front" d={d(b.front)} />
    <path className="b-side" d={d(b.side)} />
    <path className="b-top" d={d(b.top)} />
  </>
);

/** Lets a set of numbers run to their new values instead of jumping. */
function useCounted(target, motion) {
  const [now, setNow] = useState(target);
  const last = useRef(target);
  const key = Object.values(target).join();
  useEffect(() => {
    const from = last.current;
    if (Object.keys(target).every((k) => from[k] === target[k])) return;
    let t = motion ? 0 : 1;
    return frames((_, dt) => {
      t = Math.min(1, t + dt / 420);
      last.current = Object.fromEntries(Object.keys(target).map((k) => [k, from[k] + (target[k] - from[k]) * ease(t)]));
      setNow(last.current);
      return t < 1;
    });
  }, [key, motion]);
  return now;
}

export function HomeToy({ motion, run }) {
  const win = useRef(null);
  const [log, setLog] = useState(start);
  const [at, setAt] = useState("desk");
  const [play, stop] = useScript(motion);
  const chance = chances(log);
  const pct = percents(log);
  const shown = useCounted(pct, motion);
  const done = foundAt(log);
  const best = Math.max(...Object.values(chance));
  const undone = new Set(log.filter((e) => e.type === "retract").map((e) => e.of));

  // Looks in the likeliest place, twice, and stops at the third for the visitor to go on.
  const search = () => {
    const one = notThere(start(), "desk");
    const two = notThere(one, likeliest(one));
    play([
      [0, () => (setLog(start()), setAt("desk"))],
      [700, () => setLog(one)],
      [800, () => setAt(likeliest(one))],
      [700, () => setLog(two)],
      [800, () => setAt(likeliest(two))],
    ]);
  };
  useRun(win, run, search);
  const pick = (id) => (stop(), setAt(id));
  const change = (next) => (stop(), setLog(next));

  const piece = (f) => (
    <g
      key={f.id}
      className={`piece${at === f.id ? " at" : ""}`}
      style={{ "--h": `${Math.round((chance[f.id] / Math.max(best, 0.01)) ** 0.8 * Math.min(1, 0.45 + best) * 100)}%` }}
      onClick={() => pick(f.id)}
    >
      {f.boxes.map((b, i) => (
        <Box key={i} b={b} />
      ))}
    </g>
  );

  return (
    <Window ref={win} id="lastseen" title="The search for the keys" onRun={search} note="A small model of the idea, not the product. The home and its chances are made up.">
      <p className="win-lead">Where are the keys? Pick a place and say “Not there”. Looking can miss, so that place drops without going to zero.</p>
      <div className="home">
        <svg className="room" viewBox={ROOM.view} aria-hidden="true" focusable="false">
          <path className="floor-side" d={d(floor.front)} />
          <path className="floor-side" d={d(floor.side)} />
          <path className="floor" d={d(floor.top)} />
          <path className="wall" d={d(walls[0])} />
          <path className="wall wall-2" d={d(walls[1])} />
          {FURNITURE.slice(0, 2).map(piece)}
          <g className="divider">
            <Box b={divider} />
          </g>
          {FURNITURE.slice(2).map(piece)}
          {FURNITURE.map(({ id, label: [x, y] }) => (
            <g key={id} className={`chance${at === id ? " at" : ""}`} onClick={() => pick(id)}>
              <rect x={x - 22} y={y - 12} width="44" height="24" rx="6" />
              <text x={x} y={y + 5.5} textAnchor="middle">
                {Math.round(shown[id])}%
              </text>
            </g>
          ))}
        </svg>
        <div className="spots" role="group" aria-label="Places to look">
          {PLACES.map((p) => (
            <button key={p.id} className="spot" aria-pressed={at === p.id} onClick={() => pick(p.id)}>
              <span>{p.name}</span> <b>{Math.round(shown[p.id])}%</b>
              <i aria-hidden="true" style={{ "--c": chance[p.id] }} />
            </button>
          ))}
        </div>
      </div>
      <div className="ask">
        <p aria-live="polite">
          {done ? (
            "Found. That is one more line in the log."
          ) : (
            <>
              <b>{PLACES.find((p) => p.id === at).name}</b>: {pct[at]}% likely.
            </>
          )}
        </p>
        <div className="btns">
          {/* The same three buttons throughout, so the one just pressed keeps the keyboard's place. */}
          <button className="btn btn-small btn-go" onClick={() => change(done ? start() : notThere(log, at))}>
            {done ? "Lose them again" : "Not there"}
          </button>
          <button className="btn btn-small" aria-disabled={Boolean(done)} onClick={() => change(found(log, at))}>
            Found them
          </button>
          <button className="btn btn-small" aria-disabled={!standing(log).length} onClick={() => change(undo(log))}>
            <Icon name="undo" /> Undo
          </button>
        </div>
      </div>
      <div className="log" tabIndex={0} role="region" aria-label="Log, newest first">
        {log.length ? (
          <ol reversed>
            {[...log].reverse().map((e) => (
              <li key={e.id} className={undone.has(e.id) ? "gone" : undefined}>
                <code>{e.id}</code> <span>{e.text}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p>The log only ever grows. Undo adds a line, and never removes one.</p>
        )}
      </div>
    </Window>
  );
}
