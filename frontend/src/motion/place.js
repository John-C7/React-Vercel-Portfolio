import { useLayoutEffect } from "react";
import { follow } from "./scroll";
import { BAR, LINE, placeAt, placeIn } from "./spot";

const BLOCKS = "main > section:not(#work), #work > .wrap > *";

/** Keeps the reader where they were when the window changes width, as when a phone is turned. */
export function useKeepPlace() {
  useLayoutEffect(() => {
    // The body leaves out the scrollbar's room even while an overlay hides the scrollbar.
    const width = () => document.body.clientWidth;
    const blocks = [...document.querySelectorAll(BLOCKS)];
    let place = null;
    let was = width();
    return follow(() => {
      const changed = width() !== was;
      was = width();
      if (place && window.scrollY > 0 && changed) {
        const { top, height } = place.el.getBoundingClientRect();
        return () => window.scrollTo({ top: window.scrollY + top - BAR + placeAt(place.at, height), behavior: "instant" });
      }
      const rects = blocks.map((el) => el.getBoundingClientRect());
      const i = Math.max(0, rects.findLastIndex((r) => r.top <= LINE));
      place = { el: blocks[i], at: placeIn(rects[i]) };
    });
  }, []);
}
