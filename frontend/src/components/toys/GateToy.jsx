import { useRef, useState } from "react";
import { useReveal, useRun } from "../../motion/script";
import { REQUESTS, ROWS, STOPS, confirm, send, start, undo } from "../../toys/gate";
import { Icon } from "../Icon";
import { Window } from "../Window";
import { Track } from "./Track";

export function GateToy({ motion, run }) {
  const win = useRef(null);
  const [state, setState] = useState(start);
  const { steps, end } = state;
  const [shown, setShown] = useReveal(steps.length, motion, 380);
  const settled = shown >= steps.length;
  // The ledger and the log change once the request has got through, and not before.
  const book = useRef(state);
  if (settled) book.current = state;
  const { rows, audit } = book.current;
  const canConfirm = settled && Boolean(state.token);
  const canUndo = settled && state.canUndo;

  const ask = (request, from) => {
    if (from) book.current = from;
    setState((s) => send(from || s, request));
    setShown(1);
  };
  const say = () => {
    // The request goes on from the dry run, where it was waiting.
    if (state.token === "fresh") setShown(3);
    setState(confirm);
  };
  const play = () => ask("delete", start());
  useRun(win, run, play);

  return (
    <Window ref={win} id="financial-tracker" title="The gate" onRun={play} note="A small model of the idea, not the product. There is no real ledger behind it, so amounts are left blank.">
      <p className="win-lead">Send a request at the ledger and watch how far it gets.</p>
      <div className="picks" role="group" aria-label="Send a request">
        {REQUESTS.map((r) => (
          <button key={r.id} aria-pressed={state.request === r.id} onClick={() => ask(r.id)}>
            {r.label}
          </button>
        ))}
      </div>
      <Track stops={STOPS} steps={steps.map((s) => s[1])} shown={shown} />
      <div className="split gate">
        <div>
          <p className="gate-say" aria-live="polite">
            {settled ? state.message || "Pick a request to begin." : "On its way."}
          </p>
          {settled && end === "answered" && (
            <dl className="answer">
              <div>
                <dt>Net worth</dt>
                <dd>
                  <s className="redact" style={{ "--w": "6em" }} aria-hidden="true" />
                  <span className="sr-only">not shown in this demonstration</span>
                </dd>
              </div>
              <div>
                <dt>Account</dt>
                <dd>
                  <s className="redact" style={{ "--w": "9em" }} aria-hidden="true" />
                  <span className="sr-only">redacted</span>
                </dd>
              </div>
            </dl>
          )}
          <div className="btns">
            {/* Always here, so pressing one never takes the keyboard's place away. */}
            <button className="btn btn-small btn-go" aria-disabled={!canConfirm} onClick={() => canConfirm && say()}>
              Confirm
            </button>
            <button className="btn btn-small" aria-disabled={!canUndo} onClick={() => canUndo && setState(undo)}>
              <Icon name="undo" /> Undo
            </button>
          </div>
        </div>
        <div>
          <p className="label">
            Ledger: {rows} {rows === 1 ? "row" : "rows"}
          </p>
          <div className={`rows${settled && end === "waiting" ? " would" : ""}${rows ? "" : " none"}`} aria-hidden="true">
            {Array.from({ length: ROWS }, (_, i) => (
              <i key={i} style={{ "--i": i }} />
            ))}
          </div>
          <p className="label">Audit log</p>
          <ol className="lines">
            {audit.length ? audit.slice(-3).map((a, i) => <li key={`${audit.length}-${i}`}>{a}</li>) : <li>Empty</li>}
          </ol>
        </div>
      </div>
    </Window>
  );
}
