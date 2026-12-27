import { useLayoutEffect } from "react";
import { follow } from "./scroll";
import { BAR, LINE, placeAt, placeIn } from "./spot";

const BLOCKS = "main > section:not(#work), #work > .wrap > *";

/** Keeps the reader where they were when the window changes width, as when a phone is turned. */
export function useKeepPlace() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const blocks = [...document.querySelectorAll(BLOCKS)];
    let place = null;
    let was = root.clientWidth;
    return follow(() => {
      if (place && window.scrollY > 0 && root.clientWidth !== was) {
        was = root.clientWidth;
        const { top, height } = place.el.getBoundingClientRect();
        return () => window.scrollTo({ top: window.scrollY + top - BAR + placeAt(place.at, height), behavior: "instant" });
      }
      const rects = blocks.map((el) => el.getBoundingClientRect());
      const i = Math.max(0, rects.findLastIndex((r) => r.top <= LINE));
      place = { el: blocks[i], at: placeIn(rects[i]) };
    });
  }, []);
}
