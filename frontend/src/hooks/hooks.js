import { useCallback, useEffect, useRef, useState } from "react";
import { motionOn } from "../motion/motion";

/** Tracks which section is currently under the header, for nav highlighting. */
export function useActiveSection(ids) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length || !("IntersectionObserver" in window)) return;
    const visible = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
        let best = "";
        let bestRatio = 0;
        for (const id of ids) {
          const r = visible.get(id) || 0;
          if (r > bestRatio) {
            best = id;
            bestRatio = r;
          }
        }
        setActive(best);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.01, 0.25, 0.5, 1] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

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

/** False at first, then true once the browser has had time to show the top of the page. */
export function useIdle() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const go = () => setIdle(true);
    const id = window.requestIdleCallback ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 200);
    return () => (window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id));
  }, []);
  return idle;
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

  useEffect(() => {
    const sync = () => setId(read());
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
    setId(next);
  }, []);

  const close = useCallback(() => {
    if (window.history.state?.caseStudy) window.history.back();
    else {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setId(null);
    }
  }, []);

  return [id, open, close];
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
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    m.addEventListener("change", follow);
    return () => m.removeEventListener("change", follow);
  }, []);
  // `toggle()` flips the theme; `toggle("dark")` sets it.
  const toggle = useCallback((want) => {
    setTheme((t) => {
      const next = want === "dark" || want === "light" ? want : t === "dark" ? "light" : "dark";
      const apply = () => {
        document.documentElement.dataset.theme = next;
      };
      // View Transitions give a smooth cross-fade where supported.
      if (document.startViewTransition && motionOn()) document.startViewTransition(apply);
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
