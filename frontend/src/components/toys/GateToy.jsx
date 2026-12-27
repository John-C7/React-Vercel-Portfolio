import { useEffect, useState } from "react";
import { REQUESTS, ROWS, STOPS, confirm, send, start, undo } from "../../toys/gate";
import { Icon } from "../Icon";

const STEP_MS = 420;
const WORDS = { pass: "Passed", stop: "Stopped", skip: "Not needed", wait: "Waiting for you" };

export function GateToy({ motion }) {
  const [state, setState] = useState(start);
  const [shown, setShown] = useState(0); // how many of the steps the packet has reached
  const { steps, end } = state;
  const settled = shown >= steps.length;
  const canConfirm = settled && Boolean(state.token);
  const canUndo = settled && state.canUndo;

  // The packet moves one stop at a time. With motion off it is simply where it ended up.
  useEffect(() => {
    if (settled) return;
    if (!motion) return setShown(steps.length);
    const t = setTimeout(() => setShown((n) => n + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [settled, shown, steps, motion]);

  const ask = (request) => {
    setState((s) => send(s, request));
    setShown(motion ? 1 : 9);
  };
  const say = () => {
    // The packet goes on from the dry run where it was waiting.
    if (state.token === "fresh") setShown(motion ? 3 : 9);
    setState(confirm);
  };

  return (
    <div className="toy">
      <div className="toy-text">
        <h4>Try to get a write past it</h4>
        <p>
          Send a request at the ledger and watch how far it gets. Another website is turned away, a read is redacted, and a delete has to be confirmed
          with a token that works once.
        </p>
        <p className="toy-note">This is a small model of the idea, not the product. There is no real ledger behind it, so amounts are left blank.</p>
      </div>
      <div className="panel gate">
        <div className="btns" role="group" aria-label="Send a request">
          {REQUESTS.map((r) => (
            <button key={r.id} className="btn btn-small" onClick={() => ask(r.id)}>
              {r.label}
            </button>
          ))}
        </div>

        <ol
          className="gate-track"
          style={{ "--at": Math.max(0, Math.min(shown, steps.length) - 1) }}
          data-live={steps.length ? "yes" : "no"}
          data-end={settled ? end || "" : ""}
        >
          <li className="gate-packet" aria-hidden="true" />
          {STOPS.map((s, i) => {
            const result = i < shown && steps[i]?.[1];
            return (
              <li key={s.id} className={result || "idle"}>
                <i aria-hidden="true">
                  {result === "pass" ? (
                    <Icon name="check" />
                  ) : result === "stop" ? (
                    <Icon name="close" />
                  ) : result === "wait" ? (
                    <Icon name="lock" />
                  ) : null}
                </i>
                <b>{s.name}</b>
                <span>{result ? WORDS[result] : "\u00a0"}</span>
              </li>
            );
          })}
        </ol>

        <div className="gate-out">
          <div>
            <p className="gate-say" aria-live="polite">
              {settled ? state.message || "Pick a request to begin." : "On its way."}
            </p>
            {settled && end === "answered" && (
              <dl className="answer">
                <div>
                  <dt>Net worth</dt>
                  <dd>
                    <s className="redact" style={{ "--w": "7em" }} aria-hidden="true" />
                    <span className="sr-only">not shown in this demonstration</span>
                  </dd>
                </div>
                <div>
                  <dt>Account</dt>
                  <dd>
                    <s className="redact" style={{ "--w": "10em" }} aria-hidden="true" />
                    <span className="sr-only">redacted</span>
                  </dd>
                </div>
              </dl>
            )}
            <div className="btns">
              {/* Always here, so pressing one never takes the keyboard's place away. */}
              <button className="btn btn-small" aria-disabled={!canConfirm} onClick={() => canConfirm && say()}>
                Confirm
              </button>
              <button className="btn btn-line btn-small" aria-disabled={!canUndo} onClick={() => canUndo && setState(undo)}>
                <Icon name="undo" /> Undo
              </button>
            </div>
          </div>
          <div>
            <p className="gate-label">
              The ledger: {state.rows} {state.rows === 1 ? "row" : "rows"}
            </p>
            <div
              className={`rows${settled && end === "waiting" ? " would" : ""}${state.rows && !(end === "written" && !settled) ? "" : " none"}`}
              aria-hidden="true"
            >
              {Array.from({ length: ROWS }, (_, i) => (
                <i key={i} style={{ "--i": i }} />
              ))}
            </div>
            <p className="gate-label">Audit log</p>
            <ol className="audit">
              {state.audit.length ? state.audit.slice(-4).map((a, i) => <li key={`${state.audit.length}-${i}`}>{a}</li>) : <li>Empty</li>}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
