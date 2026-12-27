import { useRef, useState } from "react";
import { useReveal, useRun } from "../../motion/script";
import { LETTERS, set } from "../../toys/hand";
import { LINE, READERS, count, cycle, start, textOf, verdict } from "../../toys/vote";
import { Window } from "../Window";

const WRITING = set(LINE.map((w) => w.right));

export function VoteToy({ motion, run }) {
  const win = useRef(null);
  const [state, setState] = useState(start);
  const [read, setRead] = useReveal(LINE.length, motion, 170, LINE.length);
  const [marked, setMarked] = useState(null);
  const results = state.map((pair, col) => count(col, pair));
  const said = results
    .map((r) => r.word)
    .filter(Boolean)
    .join(" ");
  const done = read >= LINE.length;

  const play = () => {
    setState(start());
    setRead(motion ? 0 : LINE.length);
  };
  useRun(win, run, play);

  return (
    <Window ref={win} id="ocr-llm" title="The vote" onRun={play} note="A small model of the idea, not the product. The percentages are made up.">
      <p className="win-lead">Two readers, one line. Tap a word to change what that reader saw: the right word, a slip, or nothing.</p>
      <svg className="hand" viewBox={`-20 -80 ${WRITING.width + 30} 124`} role="img" aria-label="Handwritten line: meet Tom at 4 by the library">
        {WRITING.words.map((w, col) => (
          <g key={w.word} className={col < read ? (marked === col ? "at" : undefined) : "unread"}>
            {w.letters.map((l, i) => (
              <path key={i} d={LETTERS[l.ch][1]} transform={`translate(${l.x})`} />
            ))}
          </g>
        ))}
      </svg>
      <div className="vote">
        <div className="vote-names" aria-hidden="true">
          <span>{READERS[0]}</span>
          <span>{READERS[1]}</span>
          <span>The vote</span>
        </div>
        <ol className="vote-cols" aria-label="The line, word by word">
          {LINE.map((_, col) => {
            const r = results[col];
            return (
              <li key={col} className={col < read ? undefined : "unread"} onPointerEnter={() => setMarked(col)} onPointerLeave={() => setMarked(null)}>
                {state[col].map((reading, reader) => (
                  <button key={reader} className={`read ${reading}`} onClick={() => (setRead(LINE.length), setState((s) => cycle(s, col, reader)))}>
                    <span className="sr-only">
                      Word {col + 1}, {READERS[reader]} read{" "}
                    </span>
                    {textOf(col, reader, reading) || "nothing"}
                  </button>
                ))}
                <div className={`won${r.flagged ? " doubt" : ""}`}>
                  <b>{r.word || "no word"}</b>
                  <span className="pct">{Math.round(r.confidence * 100)}%</span>
                  <span className="meter" aria-hidden="true">
                    <i style={{ "--c": r.confidence }} />
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="say" aria-live="polite" aria-atomic="true">
        <p>
          The line reads <b>{done ? said || "nothing at all" : "…"}</b>
        </p>
        <p>{done ? verdict(results) : "Reading."}</p>
      </div>
    </Window>
  );
}
