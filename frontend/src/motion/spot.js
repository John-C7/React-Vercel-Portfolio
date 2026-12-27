import { clamp } from "../machine/project.js";

export const BAR = 60; // the height of the sticky header

/*
 * A pinned flagship is more than two screens tall and the same one standing still is about one. So
 * switching motion, or resizing the window, moves everything below. This remembers which block is under
 * the header and how far into it the reader is, and goes back there once the page has its new shape.
 *
 * A place is `p`, how far a pinned machine has come apart, and `q`, how much of the block has gone past.
 */
export function placeIn({ top, height }, screen, pinned) {
  const past = BAR - top;
  if (!pinned) return { p: 1, q: past / height };
  const run = height - screen;
  return { p: clamp(past / run), q: Math.max(0, (past - run) / screen) };
}
/** How far below the top of the block that place is. */
export const placeAt = ({ p, q }, height, screen, pinned) => (pinned ? p * (height - screen) + q * screen : q * height);
