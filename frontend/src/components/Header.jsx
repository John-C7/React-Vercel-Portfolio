import { useEffect, useRef, useState } from "react";
import { links, profile } from "../data/content";
import { useActiveSection } from "../hooks/hooks";
import { Icon } from "./Icon";

export const SECTIONS = [
  { id: "work", label: "Projects" },
  { id: "research", label: "Research" },
  { id: "record", label: "Record" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
const IDS = SECTIONS.map((n) => n.id);

export function Header({ theme, onToggleTheme, motion, onToggleMotion, onOpenPalette, dockOpen, onToggleDock }) {
  const active = useActiveSection(IDS);
  const [open, setOpen] = useState(false);
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const themeName = `Switch to ${theme === "dark" ? "light" : "dark"} theme`;
  const close = () => setOpen(false);

  return (
    <>
      <header className="bar">
        <div className="wrap bar-in">
          <a href="#top" className="brand">
            {profile.name}
            <span className="sr-only">, back to top</span>
          </a>
          <nav className="bar-nav" aria-label="Primary">
            {SECTIONS.map((n) => (
              <a key={n.id} href={`#${n.id}`} aria-current={active === n.id ? "true" : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
          <div className="bar-tools">
            <button className="tool search" onClick={onOpenPalette} title="Search this page">
              <Icon name="search" />
              <span className="search-text">
                Search<span className="sr-only"> this page, open command menu</span>
              </span>
              <kbd>{isMac ? "⌘ K" : "Ctrl K"}</kbd>
            </button>
            <button
              className="tool wide-only"
              onClick={onToggleDock}
              aria-label={dockOpen ? "Close terminal" : "Open terminal"}
              aria-expanded={dockOpen}
              aria-controls="term-dock"
              title="Terminal"
            >
              <Icon name="terminal" />
            </button>
            <button
              className="tool wide-only"
              onClick={onToggleMotion}
              aria-pressed={motion}
              aria-label="Motion"
              title={motion ? "Motion is on" : "Motion is off"}
            >
              <Icon name={motion ? "motion" : "still"} />
            </button>
            <button className="tool wide-only" onClick={onToggleTheme} aria-label={themeName} title={themeName}>
              <Icon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <button
              className="tool menu-btn"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <Menu open={open} onClose={close}>
        <nav aria-label="Sections">
          {SECTIONS.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="menu-link" onClick={close}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="menu-tools">
          <button onClick={() => (close(), onToggleDock())}>
            <Icon name="terminal" /> Open terminal
          </button>
          <button onClick={onToggleTheme}>
            <Icon name={theme === "dark" ? "sun" : "moon"} /> {themeName}
          </button>
          <button onClick={onToggleMotion} aria-pressed={motion}>
            <Icon name={motion ? "motion" : "still"} /> Motion <span aria-hidden="true">{motion ? "on" : "off"}</span>
          </button>
          <a href={links.github} target="_blank" rel="noreferrer">
            <Icon name="github" /> GitHub
          </a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">
            <Icon name="linkedin" /> LinkedIn
          </a>
        </div>
      </Menu>
    </>
  );
}

/** The phone menu is a native modal dialog, which brings the focus trap, Escape and an inert page. */
function Menu({ open, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 900px)");
    wide.addEventListener("change", onClose);
    return () => wide.removeEventListener("change", onClose);
  }, [open, onClose]);
  return (
    <dialog id="mobile-menu" className="menu" ref={ref} aria-label="Menu" onClose={onClose}>
      <div className="menu-head">
        <span className="brand">{profile.name}</span>
        <button className="tool" onClick={onClose} aria-label="Close menu">
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
