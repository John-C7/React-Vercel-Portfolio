import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { links, profile } from "../data/content";
import { useWhere } from "../motion/where";
import { pathOf } from "../places";
import { Icon } from "./Icon";

const LINKS = [
  { id: "work", label: "Projects", at: /^~\/work/ },
  { id: "research", label: "Research", at: /^~\/research/ },
  { id: "about", label: "About", at: /^~\/(about|experience|awards|education|toolbox)/ },
  { id: "contact", label: "Contact", at: /^~\/contact/ },
];
const MENU = [
  ["work", "Projects"],
  ["research", "Research"],
  ["about", "About"],
  ["experience", "Experience"],
  ["awards", "Awards"],
  ["education", "Education"],
  ["skills", "Toolbox"],
  ["contact", "Contact"],
];

export function Header({ theme, onToggleTheme, motion, onToggleMotion, comet, onToggleComet, onOpenPalette, onOpenDock }) {
  const { path } = useWhere();
  const [open, setOpen] = useState(false);
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const themeName = `Switch to ${theme === "dark" ? "light" : "dark"} theme`;
  const close = () => setOpen(false);
  const cut = path.lastIndexOf("/") + 1;

  return (
    <>
      <header className="bar">
        <div className="wrap bar-in">
          <a href="#top" className="brand">
            <i className="mark" aria-hidden="true">
              JC
            </i>
            <span>
              {profile.shortName}
              <span className="sr-only">, back to top</span>
            </span>
          </a>
          <button className="crumb" onClick={onOpenPalette} title="Jump to another place">
            <span className="sr-only">You are at </span>
            <span className="crumb-path">
              <span className="crumb-dir">{path.slice(0, cut)}</span>
              <b key={path}>{path.slice(cut)}</b>
            </span>
            <span className="sr-only">. Jump to another place</span>
          </button>
          <nav className="bar-nav" aria-label="Primary">
            {LINKS.map((n) => (
              <a key={n.id} href={`#${n.id}`} aria-current={n.at.test(path) ? "true" : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
          <div className="bar-tools">
            <button className="jump" onClick={onOpenPalette}>
              <Icon name="search" />
              <span>
                Jump to<span className="sr-only">, open command menu</span>
              </span>
              <kbd>{isMac ? "⌘ K" : "Ctrl K"}</kbd>
            </button>
            <button className="tool comet-switch" onClick={onToggleComet} aria-label="Comet cursor" aria-pressed={comet} title={`Comet cursor: ${comet ? "on" : "off"}`}>
              <Icon name="comet" />
            </button>
            <button className="tool wide-only" onClick={onToggleTheme} aria-label={themeName} title={themeName}>
              <Icon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <button className="tool menu-btn" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)}>
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <Menu open={open} onClose={close}>
        <nav aria-label="Sections">
          {MENU.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="menu-link" onClick={close}>
              {label} <span aria-hidden="true">{pathOf(id)}</span>
            </a>
          ))}
        </nav>
        <div className="menu-tools">
          <button onClick={() => (close(), onOpenDock())}>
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
        </div>
      </Menu>
    </>
  );
}

/** The phone menu is a native modal dialog, which brings the focus trap, Escape and an inert page. */
function Menu({ open, onClose, children }) {
  const ref = useRef(null);
  // Before the next paint, so that the page can move again by the time a link in the menu scrolls it.
  useLayoutEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 760px)");
    wide.addEventListener("change", onClose);
    return () => wide.removeEventListener("change", onClose);
  }, [open, onClose]);
  return (
    <dialog id="mobile-menu" className="menu" ref={ref} aria-label="Menu" onClose={onClose}>
      <div className="menu-head">
        <span className="brand">{profile.shortName}</span>
        <button className="tool" onClick={onClose} aria-label="Close menu">
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
