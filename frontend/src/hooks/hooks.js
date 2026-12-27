import { useCallback, useEffect, useRef, useState } from "react";
import { morph } from "../motion/morph";
import { motionOn } from "../motion/motion";

/** Follows a media query. */
export function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const read = () => setMatches(m.matches);
    read();
    m.addEventListener("change", read);
    return () => m.removeEventListener("change", read);
  }, [query]);
  return matches;
}

const CASE_HASH = /^#\/case\/([\w-]+)$/;

/**
 * Keeps the open case study in the address (`#/case/lastseen`), so it can be linked to and the
 * Back button closes it. Returns [id, open, close].
 */
export function useCaseRoute(isKnown) {
  const read = useCallback(() => {
    const id = window.location.hash.match(CASE_HASH)?.[1];
    return id && isKnown(id) ? id : null;
  }, [isKnown]);
  const [id, setId] = useState(read);
  const now = useRef(id);
  const show = useCallback((next) => {
    if (next === now.current) return;
    morph(now.current, next, () => setId(next));
    now.current = next;
  }, []);
  const leaving = useRef(false); // Back has been asked for and hasn't happened yet

  useEffect(() => {
    const sync = () => {
      leaving.current = false;
      show(read());
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, [read]);

  const open = useCallback((next) => {
    // Moving between case studies replaces the entry, so one Back always leaves the drawer.
    if (CASE_HASH.test(window.location.hash)) window.history.replaceState(window.history.state, "", `#/case/${next}`);
    else window.history.pushState({ caseStudy: true }, "", `#/case/${next}`);
    show(next);
  }, []);

  const close = useCallback(() => {
    if (leaving.current) return;
    if (window.history.state?.caseStudy) {
      leaving.current = true;
      window.history.back();
    } else {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      show(null);
    }
  }, []);

  return [id, open, close];
}

function showTheme(theme) {
  document.documentElement.dataset.theme = theme;
  // The browser's own bar takes the colour of the page. index.html does the same before the first paint.
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => (m.content = theme === "dark" ? "#0b0d12" : "#f6f7fb"));
}

/** The theme is on <html> before the page is drawn (see index.html). It follows the system until a visitor picks one. */
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  useEffect(() => {
    const m = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      try {
        if (localStorage.getItem("theme")) return;
      } catch {}
      const next = m.matches ? "dark" : "light";
      showTheme(next);
      setTheme(next);
    };
    m.addEventListener("change", follow);
    return () => m.removeEventListener("change", follow);
  }, []);
  // `toggle()` flips the theme; `toggle("dark")` sets it.
  const toggle = useCallback((want) => {
    setTheme((t) => {
      const next = want === "dark" || want === "light" ? want : t === "dark" ? "light" : "dark";
      const apply = () => showTheme(next);
      // View Transitions give a smooth cross-fade where supported.
      if (document.startViewTransition && motionOn()) document.startViewTransition(apply).ready.catch(() => {}); // a second press may cut this one short
      else apply();
      try {
        localStorage.setItem("theme", next);
      } catch {}
      return next;
    });
  }, []);
  return [theme, toggle];
}

/** Small transient message (copy confirmations etc.). */
export function useToast() {
  const [msg, setMsg] = useState("");
  const timer = useRef();
  const show = useCallback((text) => {
    setMsg(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 2200);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [msg, show];
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    ta.remove();
    return ok;
  }
}
