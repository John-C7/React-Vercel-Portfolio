import { useCallback, useEffect, useState } from "react";
import { FINE, comet } from "../motion/comet";

/** Whether the comet follows the pointer. On until the visitor turns it off, and only ever with motion on. */
export function useCometChoice() {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem("fx") !== "off";
    } catch {
      return true;
    }
  });
  const toggle = useCallback(() => {
    try {
      localStorage.setItem("fx", on ? "off" : "on");
    } catch {}
    setOn(!on);
  }, [on]);
  return [on, toggle];
}

/** Adds a comet to the pointer: a glowing head, a tail, sparks when it moves fast, and a ring over what can be pressed. */
export function useComet(on) {
  useEffect(() => {
    const fine = window.matchMedia(FINE);
    let stop = null;
    const sync = () => {
      stop?.();
      stop = on && fine.matches ? comet() : null;
    };
    sync();
    fine.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      stop?.();
    };
  }, [on]);
}
