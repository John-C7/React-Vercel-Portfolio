// A toy version of lastseen's locator: a chance for each place, and Bayes' rule when you look and it
// isn't there. The log only ever grows; undo adds a line that takes an earlier one back.

export const PLACES = [
  { id: "desk", name: "Desk", said: "the desk", prior: 0.32, spot: 0.8 },
  { id: "counter", name: "Kitchen", said: "the kitchen", prior: 0.2, spot: 0.9 },
  { id: "coat", name: "Coat", said: "the coat", prior: 0.17, spot: 0.95 },
  { id: "sofa", name: "Sofa", said: "the sofa", prior: 0.13, spot: 0.6 },
  { id: "shelf", name: "Hall shelf", said: "the hall shelf", prior: 0.1, spot: 0.95 },
  { id: "bag", name: "Bag", said: "the bag", prior: 0.08, spot: 0.85 },
];
const byId = Object.fromEntries(PLACES.map((p) => [p.id, p]));

export const start = () => [];
const taken = (log) => new Set(log.filter((e) => e.type === "retract").map((e) => e.of));
/** Entries that still count, which is every one that hasn't been taken back. */
export const standing = (log) => log.filter((e) => e.type !== "retract" && !taken(log).has(e.id));
export const foundAt = (log) => standing(log).find((e) => e.type === "found")?.place;

/** The chance for each place, worked out from the log. */
export function chances(log) {
  const found = foundAt(log);
  if (found) return Object.fromEntries(PLACES.map((p) => [p.id, p.id === found ? 1 : 0]));
  let p = PLACES.map((x) => x.prior);
  for (const e of standing(log)) {
    // Looking can miss: `spot` is the chance of seeing the keys when they are there.
    p = p.map((v, i) => (PLACES[i].id === e.place ? v * (1 - PLACES[i].spot) : v));
    const sum = p.reduce((a, b) => a + b, 0);
    p = p.map((v) => v / sum);
  }
  return Object.fromEntries(PLACES.map((x, i) => [x.id, p[i]]));
}

/** Whole percentages that still add up to 100. */
export function percents(log) {
  const raw = Object.entries(chances(log)).map(([id, v]) => [id, v * 100]);
  const out = Object.fromEntries(raw.map(([id, v]) => [id, Math.floor(v)]));
  const left = Math.round(100 - Object.values(out).reduce((a, b) => a + b, 0));
  raw
    .sort((a, b) => (b[1] % 1) - (a[1] % 1))
    .slice(0, left)
    .forEach(([id]) => out[id]++);
  return out;
}

const id = (log, text) => {
  let h = 2166136261 ^ log.length;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};
const add = (log, entry) => [...log, { ...entry, id: id(log, entry.text) }];

export const notThere = (log, place) => (foundAt(log) ? log : add(log, { type: "look", place, text: `checked ${byId[place].said}, not there` }));
export const found = (log, place) => (foundAt(log) ? log : add(log, { type: "found", place, text: `found the keys: ${byId[place].said}` }));
export function undo(log) {
  const last = standing(log).at(-1);
  return last ? add(log, { type: "retract", of: last.id, text: `retract ${last.id}: ${last.text}` }) : log;
}
/** Where to look next. */
export const likeliest = (log) => Object.entries(chances(log)).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
