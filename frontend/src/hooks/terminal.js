import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./hooks";
import { runCommand } from "./commands";

// Intro script. `cmd` lines are typed, everything else prints instantly.
// Each segment is [className, text]; classes map to terminal colours in CSS.
const SCRIPT = [
  { cmd: "whoami" },
  { out: [["c", "john-charles-jt"], ["o", " — engineer & OCR researcher"]] },
  { cmd: "cat now.yaml" },
  { out: [["k", "role"], ["o", ":     Associate Engineer, IG Group"]] },
  { out: [["k", "research"], ["o", ": [ocr, conformer-ctc, llm correction]"]] },
  { out: [["k", "building"], ["o", ": [lastseen, financial-tracker]"]] },
  { cmd: "ocr eval --set iam-test" },
  { out: [["g", "✔ "], ["o", "4.84% character error on 2,915 lines"]] },
];

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });

function downloadFile(href, name) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * One terminal session shared by the hero terminal and the floating side-panel terminal,
 * so whatever a visitor typed up top is already there when they open the panel.
 * `run` returns true when the command navigated somewhere on the page.
 */
export function useTerminalSession({ onTheme, onOpenCase, onFilter }) {
  const [lines, setLines] = useState([]); // {cmd} | {out}
  const [typing, setTyping] = useState(""); // command currently being typed by the intro
  const [done, setDone] = useState(false);
  const history = useRef([]); // commands the visitor ran, oldest first

  // Play the intro script once, character by character.
  useEffect(() => {
    if (prefersReducedMotion()) {
      setLines(SCRIPT);
      setDone(true);
      return;
    }
    let cancelled = false;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await wait(500);
      for (const step of SCRIPT) {
        if (cancelled) return;
        if (step.cmd) {
          for (let i = 1; i <= step.cmd.length; i++) {
            if (cancelled) return;
            setTyping(step.cmd.slice(0, i));
            await wait(28 + Math.random() * 40);
          }
          await wait(160);
          setTyping("");
          setLines((l) => [...l, step]);
          await wait(220);
        } else {
          setLines((l) => [...l, step]);
          await wait(90);
        }
      }
      if (!cancelled) setDone(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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

  return { lines, typing, done, run, suggest, history };
}
