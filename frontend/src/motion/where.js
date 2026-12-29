import { useEffect, useState } from "react";
import { PLACES, where } from "../places";
import { follow } from "./scroll";
import { LINE } from "./spot";

/** The place the reader is at, kept up to date as the page moves. */
export function useWhere() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const els = PLACES.map((p) => document.getElementById(p.id));
    return follow(() => {
      const tops = els.map((el) => el.getBoundingClientRect().top);
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const next = where(tops, Math.max(LINE, window.innerHeight * 0.35), atEnd);
      return () => setAt(next);
    });
  }, []);
  return PLACES[at];
}
