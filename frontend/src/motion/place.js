import { useLayoutEffect, useRef } from "react";
import { follow } from "./scroll";
import { BAR, placeAt, placeIn } from "./spot";

const BLOCKS = "main > section:not(#work), #work > .band, .flag .track, .flag .working";
const LINE = BAR + 24; // a little under the header, so a section reached from a link counts as the current one

export function useKeepPlace(motion) {
  const settle = useRef(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const blocks = [...document.querySelectorAll(BLOCKS)];
    const pinned = (el) => el.matches(".motion .pinned .track");
    const screen = () => root.clientHeight - BAR;
    // A phone's height changes as its address bar comes and goes, so height only counts when something is pinned.
    const shape = () => (blocks.some(pinned) ? `${root.clientWidth} ${root.clientHeight}` : `${root.clientWidth}`);
    let place = null;
    let was = shape();

    const read = () => {
      const now = shape();
      if (place && now !== was) {
        was = now;
        return () => {
          const { el } = place;
          const { top, height } = el.getBoundingClientRect();
          window.scrollTo({ top: window.scrollY + top - BAR + placeAt(place, height, screen(), pinned(el)), behavior: "instant" });
        };
      }
      const rects = blocks.map((el) => el.getBoundingClientRect());
      const i = Math.max(0, rects.findLastIndex((r) => r.top <= LINE));
      place = { el: blocks[i], ...placeIn(rects[i], screen(), pinned(blocks[i])) };
    };
    settle.current = () => read()?.();
    return follow(read);
  }, []);
  // Before the page is painted in its new shape.
  useLayoutEffect(() => settle.current(), [motion]);
}
