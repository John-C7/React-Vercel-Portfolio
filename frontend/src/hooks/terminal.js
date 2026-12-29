import { useCallback, useEffect, useRef, useState } from "react";
import { goTo as go, motionOn } from "../motion/motion";
import { runCommand } from "./commands";

// The one command the terminal types by itself. Each segment is [className, text]; classes map to
// terminal colours in CSS.
export const FIRST = "cat now.yaml";
const INTRO = [
  { cmd: FIRST },
  { out: [["k", "name"], ["o", ":     john-charles-jt, engineer and OCR researcher"]] },
  { out: [["k", "role"], ["o", ":     Associate Engineer, IG Group"]] },
  { out: [["k", "research"], ["o", ": [ocr, conformer-ctc, llm correction]"]] },
  { out: [["k", "building"], ["o", ": [lastseen, financial-tracker]"]] },
  { out: [["o", "This terminal drives the page. Pick a command below, or type "], ["k", "help"], ["o", "."]] },
];
const KEY_MS = 60; // twelve keys and the wait before them stay well under two seconds

function downloadFile(href, name) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** The terminal's lines, history and commands. `run` returns true when a command moved the page. */
export function useTerminalSession({ onTheme, onOpenCase, onFilter, onDemo }) {
  const [lines, setLines] = useState(() => (motionOn() ? [] : INTRO)); // {cmd} | {out}
  const [typed, setTyped] = useState(() => (motionOn() ? 0 : FIRST.length)); // letters of the first command so far
  const [ready, setReady] = useState(() => !motionOn()); // false while it types by itself
  const history = useRef([]); // commands the visitor ran, oldest first

  useEffect(() => {
    if (ready) return;
    if (typed < FIRST.length) {
      const t = setTimeout(() => setTyped((n) => n + 1), typed ? KEY_MS : 400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setLines((l) => [...INTRO, ...l]);
      setReady(true);
    }, 200);
    return () => clearTimeout(t);
  }, [typed, ready]);

  const run = useCallback(
    (raw) => {
      setTyped(FIRST.length);
      const line = raw.trim();
      if (line && history.current[history.current.length - 1] !== line) history.current.push(line);
      const { out, action } = runCommand(raw, { history: history.current });
      if (action?.type === "clear") {
        setLines([]);
        return false;
      }
      setLines((l) => [...l, { cmd: line || " " }, ...out.map((o) => ({ out: o }))]);

      switch (action?.type) {
        case "scroll":
          go(action.id);
          return true;
        case "filter":
          onFilter(action.key);
          go("more-projects");
          return true;
        case "case":
          onOpenCase(action.id);
          return false; // the panel stays open underneath, ready when the drawer closes
        case "demo":
          onDemo(action.id);
          return true;
        case "theme":
          onTheme(action.value);
          return false;
        case "open":
          window.open(action.href, "_blank", "noopener");
          return false;
        case "download":
          downloadFile(action.href, action.file);
          return false;
        default:
          return false;
      }
    },
    [onTheme, onOpenCase, onFilter, onDemo]
  );

  /** Prints the choices for an ambiguous Tab, the way a shell does. */
  const suggest = useCallback((hits) => setLines((l) => [...l, { out: [["o", hits.join("   ")]] }]), []);

  return { lines, typing: ready ? null : FIRST.slice(0, typed), run, suggest, history };
}
