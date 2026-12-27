import { useEffect, useRef } from "react";
import { run } from "./ticker";

// Everything that follows the scroll position shares one passive listener. Once a frame every reader
// measures and hands back what it wants to change, and only then is anything changed, so no reader
// makes the browser lay the page out again for the next one.
const readers = new Set();
const read = () => {
  const writes = [...readers].map((r) => r());
  writes.forEach((write) => write?.());
  return false;
};
const wake = () => run(read);

export function follow(reader) {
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
    return follow(() => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const height = window.innerHeight;
      return () => latest.current(rect, height);
    });
  }, [ref, enabled]);
}
