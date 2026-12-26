import { useCallback, useRef, useState } from "react";
import { scrollBehavior } from "../motion/motion";
import { runCommand } from "./commands";

// What the terminal shows when it is first opened. Each segment is [className, text]; classes map to
// terminal colours in CSS.
const INTRO = [
  { cmd: "cat now.yaml" },
  { out: [["k", "name"], ["o", ":     john-charles-jt, engineer and OCR researcher"]] },
  { out: [["k", "role"], ["o", ":     Associate Engineer, IG Group"]] },
  { out: [["k", "research"], ["o", ": [ocr, conformer-ctc, llm correction]"]] },
  { out: [["k", "building"], ["o", ": [lastseen, financial-tracker]"]] },
  { cmd: "ocr eval --set iam-test" },
  { out: [["g", "ok "], ["o", "4.84% character error on 2,915 lines"]] },
  { out: [["o", "This terminal drives the page. Type "], ["k", "help"], ["o", " to see how."]] },
];

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() });

function downloadFile(href, name) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** The terminal's lines, history and commands. `run` returns true when a command moved the page. */
export function useTerminalSession({ onTheme, onOpenCase, onFilter }) {
  const [lines, setLines] = useState(INTRO); // {cmd} | {out}
  const history = useRef([]); // commands the visitor ran, oldest first

  const run = useCallback(
    (raw) => {
      const typed = raw.trim();
      if (typed && history.current[history.current.length - 1] !== typed) history.current.push(typed);
      const { out, action } = runCommand(raw, { history: history.current });
      if (action?.type === "clear") {
        setLines([]);
        return false;
      }
      setLines((l) => [...l, { cmd: typed || " " }, ...out.map((o) => ({ out: o }))]);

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
    [onTheme, onOpenCase, onFilter]
  );

  /** Prints the choices for an ambiguous Tab, the way a shell does. */
  const suggest = useCallback((hits) => setLines((l) => [...l, { out: [["o", hits.join("   ")]] }]), []);

  return { lines, run, suggest, history };
}
