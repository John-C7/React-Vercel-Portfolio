import { useState } from "react";
import { LINE, READERS, count, cycle, start, textOf } from "../../toys/vote";

export function VoteToy() {
  const [state, setState] = useState(start);
  const results = state.map((pair, col) => count(col, pair));
  const said = results
    .map((r) => r.word)
    .filter(Boolean)
    .join(" ");

  const doubts = results.filter((r) => r.flagged).length;

  return (
    <div className="toy">
      <div className="toy-text">
        <h4>Two readers, one vote</h4>
        <p>
          Tap a word to change what that reader saw: the right word, a slip, or nothing. The vote lines the readings up, gives a real word a bonus,
          and lets “no word here” win. Only a doubtful word may go to the LLM, and never a number or a name.
        </p>
        <p className="toy-note">This is a small model of the idea, not the product. Its percentages are made up for the demonstration.</p>
      </div>
      <div className="panel vote">
        <div className="vote-names" aria-hidden="true">
          <span>{READERS[0]}</span>
          <span>{READERS[1]}</span>
          <span>The vote</span>
        </div>
        <ol className="vote-cols" aria-label="The line, word by word">
          {LINE.map((_, col) => {
            const r = results[col];
            const pct = Math.round(r.confidence * 100);
            return (
              <li key={col}>
                {state[col].map((reading, reader) => {
                  const text = textOf(col, reader, reading) || "nothing";
                  return (
                    <button key={reader} className={`read ${reading}`} onClick={() => setState((s) => cycle(s, col, reader))}>
                      <span className="sr-only">
                        Word {col + 1}, {READERS[reader]} read{" "}
                      </span>
                      {text}
                    </button>
                  );
                })}
                <div className={`won${r.flagged ? " doubt" : ""}`}>
                  <span className="meter" aria-hidden="true">
                    <i style={{ "--c": r.confidence }} />
                  </span>
                  <b>{r.word || "no word here"}</b>
                  <span className="pct">{pct}%</span>
                  {r.flagged && <span className="tag">{!r.word ? "Doubtful" : r.llm ? "Doubtful. LLM may fix this" : "Doubtful. Off limits to the LLM"}</span>}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="vote-line" aria-live="polite" aria-atomic="true">
          <span>The line reads</span> <b>{said || "nothing at all"}</b>. <span>{doubts ? `In doubt: ${doubts} of ${LINE.length}.` : "Nothing is in doubt."}</span>
        </p>
        <button className="btn btn-line btn-small" onClick={() => setState(start())}>
          Start again
        </button>
      </div>
    </div>
  );
}
