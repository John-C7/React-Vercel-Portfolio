import { useCallback, useEffect, useLayoutEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const saved = () => {
  try {
    return localStorage.getItem("motion");
  } catch {
    return null;
  }
};
const wanted = () => {
  const s = saved();
  return s === "on" || s === "off" ? s === "on" : !window.matchMedia(QUERY).matches;
};

/** Whether motion is allowed right now, for code outside a component. */
export const motionOn = () => document.documentElement.classList.contains("motion");
const scrollBehavior = () => (motionOn() ? "smooth" : "auto");

export const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });

/** The Motion switch: it follows the system setting until the visitor picks for themselves. */
export function useMotion() {
  const [on, setOn] = useState(wanted);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("motion", on);
  }, [on]);
  useEffect(() => {
    const m = window.matchMedia(QUERY);
    const sync = () => setOn(wanted());
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);
  const toggle = useCallback(() => {
    const next = !wanted();
    try {
      localStorage.setItem("motion", next ? "on" : "off");
    } catch {}
    document.documentElement.classList.toggle("motion", next);
    setOn(next);
  }, []);
  return [on, toggle];
}
