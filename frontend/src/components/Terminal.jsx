import { useEffect, useRef, useState } from "react";
import { commonPrefix, completions } from "../hooks/commands";
import { Icon } from "./Icon";

const SUGGESTIONS = ["help", "projects", "case-study lastseen", "architecture ocr-llm", "stack"];

/** The terminal: output scrolls inside it and stays pinned to the bottom unless the visitor scrolls up. */
function Terminal({ session, active, onClose, onNavigate }) {
  const { lines, run, suggest, history } = session;
  const [input, setInput] = useState("");
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const stick = useRef(true); // pinned to the bottom?
  const listed = useRef(""); // the input whose choices Tab has already printed
  const recall = useRef(-1); // position while browsing history with ↑/↓

  // Keep the newest output in view, unless the visitor has scrolled up to read.
  useEffect(() => {
    const el = bodyRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [lines]);

  // The panel opens scrolled to the latest output, with the prompt focused.
  useEffect(() => {
    if (!active) return;
    stick.current = true;
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
    return () => clearTimeout(t);
  }, [active]);

  const onScroll = () => {
    const el = bodyRef.current;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
  };

  const exec = (cmd) => {
    stick.current = true;
    recall.current = -1;
    const navigated = run(cmd);
    if (navigated) onNavigate?.();
  };

  const onKeyDown = (e) => {
    const h = history.current;
    if (e.key === "ArrowUp" && h.length) {
      e.preventDefault();
      recall.current = recall.current < 0 ? h.length - 1 : Math.max(0, recall.current - 1);
      setInput(h[recall.current]);
    } else if (e.key === "ArrowDown" && recall.current >= 0) {
      e.preventDefault();
      recall.current = recall.current + 1;
      if (recall.current >= h.length) {
        recall.current = -1;
        setInput("");
      } else setInput(h[recall.current]);
    } else if (e.key === "Tab" && !e.shiftKey && input.trim()) {
      // Complete to what the matches share. When Tab has nothing left to add it moves focus on as
      // usual, so a keyboard visitor is never stuck in here.
      const hits = completions(input);
      const next = hits.length === 1 ? hits[0] : commonPrefix(hits);
      if (!hits.length || (next === input && (hits.length === 1 || listed.current === input))) return;
      e.preventDefault();
      if (next === input) {
        listed.current = input;
        stick.current = true;
        suggest(hits);
      } else setInput(next);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      exec("clear");
    }
  };

  return (
    <div
      className="terminal"
      onClick={(e) => !e.target.closest("button, a") && !String(window.getSelection()) && inputRef.current?.focus({ preventScroll: true })}
    >
      <div className="term-bar">
        <span>Terminal</span>
        <button className="tool" onClick={onClose} aria-label="Close terminal">
          <Icon name="close" />
        </button>
      </div>
      <div className="term-body" ref={bodyRef} onScroll={onScroll} aria-live={active ? "polite" : "off"}>
        {lines.map((l, i) =>
          l.cmd ? (
            <div className="term-line" key={i}>
              <span className="p">❯ </span>
              <span className="c">{l.cmd}</span>
            </div>
          ) : (
            <div className="term-line" key={i}>
              {l.out.map(([cls, text], j) => (
                <span className={cls} key={j}>
                  {text}
                </span>
              ))}
            </div>
          ),
        )}
        <form
          className="term-line term-form"
          onSubmit={(e) => {
            e.preventDefault();
            exec(input);
            setInput("");
          }}
        >
          <label htmlFor="term-input-panel" className="p">
            ❯&nbsp;
          </label>
          <input
            id="term-input-panel"
            ref={inputRef}
            value={input}
            onChange={(e) => {
              recall.current = -1;
              setInput(e.target.value);
            }}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            enterKeyHint="send"
            aria-label="Terminal command. Type help for a list"
            placeholder="type help"
            className="term-input"
          />
        </form>
      </div>
      <div className="term-chips" role="group" aria-label="Suggested commands">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            className="term-chip"
            onClick={() => {
              exec(s);
              inputRef.current?.focus({ preventScroll: true });
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The panel at the foot of the page that holds the terminal. The header has its button. */
export function TerminalDock({ session, open, onClose }) {
  const panelRef = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    // One Escape closes one thing: a case study or the command menu on top goes first.
    const onKey = (e) => e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]") && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      // `inert` may already have dropped focus to <body>, so restore in that case too.
      const a = document.activeElement;
      if (!a || a === document.body || panelRef.current?.contains(a)) lastFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  // On narrow screens the panel covers the page, so get out of the way after jumping to a section.
  const onNavigate = () => window.matchMedia("(max-width: 720px)").matches && onClose();

  return (
    <aside id="term-dock" ref={panelRef} className={`term-dock${open ? " open" : ""}`} aria-label="Terminal" aria-hidden={!open} inert={!open}>
      <Terminal session={session} active={open} onClose={onClose} onNavigate={onNavigate} />
    </aside>
  );
}
