import { flushSync } from "preact/compat";
import { motionOn } from "./motion";

const NAME = "case"; // the open case study carries this name in overlays.css
const onScreen = (el) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
};
const windowOf = (id) => {
  const el = id && document.getElementById(`win-${id}`);
  return el && onScreen(el) ? el : null;
};

/**
 * Changes which case study is open. A project's window grows into its case study and shrinks back,
 * where the browser can do that and the window is on screen. Otherwise the case study fades in.
 */
export function morph(from, to, change) {
  if (!motionOn()) return change();
  const small = from ? null : windowOf(to);
  const back = to ? null : windowOf(from);
  if (!document.startViewTransition || !(small || back)) {
    change();
    if (to && !from) requestAnimationFrame(() => document.querySelector("dialog.case")?.animate({ opacity: [0, 1] }, 200));
    return;
  }
  if (small) small.style.viewTransitionName = NAME;
  const run = document.startViewTransition(() => {
    // Two things may not carry the name at once, so it is handed over between the two pictures.
    if (small) small.style.viewTransitionName = "";
    flushSync(change);
    if (back) back.style.viewTransitionName = NAME;
  });
  run.ready.catch(() => {}); // a second press may cut this one short
  run.finished.finally(() => back && (back.style.viewTransitionName = ""));
}
