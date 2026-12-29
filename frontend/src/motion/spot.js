export const BAR = 64; // the height of the sticky header, also in base.css
export const LINE = BAR + 24; // a little under the header, so a section reached from a link counts as the current one

/*
 * When the window changes width, everything above the reader changes height. This remembers how much of
 * the block under the header has gone past, and finds that spot again once the page has its new shape.
 */
export const placeIn = ({ top, height }) => (BAR - top) / height;
export const placeAt = (place, height) => place * height;
