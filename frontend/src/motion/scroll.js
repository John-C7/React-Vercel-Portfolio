import { useEffect, useRef } from "react";
import { run } from "./ticker";

// Everything that follows the scroll position shares one passive listener and is read once a frame.
const readers = new Set();
const read = () => {
  readers.forEach((r) => r());
  return false;
};
const wake = () => run(read);

function follow(reader) {
  if (!readers.size) {
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
  }
  readers.add(reader);
  wake();
  return () => {
    readers.delete(reader);
    if (readers.size) return;
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", wake);
  };
}

/** Calls `onMove(rect, viewportHeight)` for the element in `ref` whenever the page has scrolled or been resized. */
export function useScrollFollow(ref, onMove, enabled = true) {
  const latest = useRef(onMove);
  latest.current = onMove;
  useEffect(() => {
    if (!enabled) return;
    return follow(() => ref.current && latest.current(ref.current.getBoundingClientRect(), window.innerHeight));
  }, [ref, enabled]);
}
