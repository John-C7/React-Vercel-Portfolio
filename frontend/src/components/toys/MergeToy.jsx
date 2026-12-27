import { useRef, useState } from "react";
import { useReveal, useRun } from "../../motion/script";
import { CHANGES, CHECKS, fix, send, start } from "../../toys/merge";
import { Window } from "../Window";
import { Track } from "./Track";

const STOPS = CHECKS.map((c) => ({ ...c, name: c.rule }));

export function MergeToy({ motion, run }) {
  const win = useRef(null);
  const [state, setState] = useState(start);
  const { steps, end } = state;
  const [shown, setShown] = useReveal(steps.length, motion, 480);
  const settled = shown >= steps.length;
  const canFix = settled && end === "back";
  // What is on main changes only once the last check has answered.
  const main = settled || end !== "merged" ? state.main : state.main.slice(0, -1);

  const go = (next) => {
    setState(next);
    setShown(1);
  };
  const play = () => go(send(start(), "balance"));
  useRun(win, run, play);

  return (
    <Window ref={win} id="proofgate" title="The merge gate" onRun={play} note="A small model of the idea, not the product. The rules and the changes are made up.">
      <p className="win-lead">Send a change to main. Every rule asks it for one kind of evidence.</p>
      <div className="picks" role="group" aria-label="Send a change">
        {CHANGES.map((c) => (
          <button key={c.id} aria-pressed={state.change === c.id} onClick={() => go((s) => send(s, c.id))}>
            {c.label}
          </button>
        ))}
      </div>
      <Track stops={STOPS} steps={steps} shown={shown} />
      <div className="split merge">
        <div>
          <p className="gate-say" aria-live="polite">
            {settled ? state.message || "Pick a change to begin." : "Checking."}
          </p>
          <div className="btns">
            <button className="btn btn-small btn-go" aria-disabled={!canFix} onClick={() => canFix && go(fix)}>
              Fix it and send again
            </button>
          </div>
        </div>
        <div>
          <p className="label">On main</p>
          <ol className="lines commits">
            {main.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ol>
        </div>
      </div>
    </Window>
  );
}
