import { Icon } from "../Icon";

const WORDS = { pass: "Passed", stop: "Stopped", skip: "Not needed", wait: "Waiting for you" };
const AS = { pass: "passed", stop: "failed" };
const ICONS = { pass: "check", stop: "close", wait: "lock" };

/** A row of stops and what happened at each. A ring marks how far the request or the change has got. */
export function Track({ stops, steps, shown }) {
  const at = Math.max(0, Math.min(shown, steps.length) - 1);
  return (
    <ol className="track" style={{ "--at": at, "--n": stops.length }} data-live={steps.length ? "yes" : "no"}>
      <li className="ring" aria-hidden="true" />
      {stops.map((s, i) => {
        const result = i < shown && steps[i];
        return (
          <li key={s.id} className={result || "idle"}>
            <i aria-hidden="true">{ICONS[result] && <Icon name={ICONS[result]} />}</i>
            <b>{s.name}</b>
            <span>{result ? (s.by ? `${s.by} ${AS[result]}` : WORDS[result]) : s.by || "\u00a0"}</span>
          </li>
        );
      })}
    </ol>
  );
}
