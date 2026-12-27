import { useCallback, useEffect, useRef, useState } from "react";
import { motionOn } from "./motion";

/** Plays a short list of [wait, step] pairs once, or takes every step at once when motion is off. */
export function useScript(motion) {
  const timers = useRef([]);
  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => stop, []);
  const play = (steps) => {
    stop();
    let at = 0;
    for (const [wait, step] of steps) {
      at += wait;
      if (motion) timers.current.push(setTimeout(step, at));
      else step();
    }
  };
  return [play, stop];
}

/** How many of `total` steps are on show. They arrive one by one, or all at once when motion is off. */
export function useReveal(total, motion, ms, from = 0) {
  const [shown, setShown] = useState(from);
  useEffect(() => {
    if (shown >= total) return;
    if (!motion) return setShown(total);
    const t = setTimeout(() => setShown((n) => n + 1), ms);
    return () => clearTimeout(t);
  }, [shown, total, motion, ms]);
  return [Math.min(shown, total), setShown];
}

/** Starts a window's demo each time `run` goes up, once enough of the window is on screen to watch it. */
export function useRun(ref, run, play) {
  const latest = useRef(play);
  latest.current = play;
  useEffect(() => {
    if (!run) return;
    const el = ref.current;
    el.focus({ preventScroll: true });
    if (!motionOn()) return latest.current();
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        latest.current();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [run]);
}
