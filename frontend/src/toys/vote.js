// A toy version of the vote in Handwritten Document Digitization: two readers, one line of writing,
// one word per column. Plain functions, no page.

export const READERS = ["Conformer-CTC", "PP-OCRv6"];
/** For each word: what was written, then a plausible slip by each reader. */
export const LINE = [
  { right: "meet", slips: ["mcet", "meel"] },
  { right: "Tom", slips: ["Torn", "Tam"] },
  { right: "at", slips: ["al", "ot"] },
  { right: "4", slips: ["9", "1"] },
  { right: "by", slips: ["bv", "hy"] },
  { right: "the", slips: ["tbe", "thc"] },
  { right: "library", slips: ["libnary", "librany"] },
];
const KNOWN = new Set(["meet", "at", "by", "the", "library"]);

export const READINGS = ["right", "slip", "nothing"];
const SURE = { right: [0.93, 0.87], slip: [0.55, 0.52], nothing: [0.45, 0.45] };
const BONUS = 0.25; // what a real word is worth
export const DOUBT = 0.7; // below this a word is flagged

export const start = () => LINE.map((_, i) => [i === 4 ? "nothing" : "right", i === 6 || i === 3 ? "slip" : "right"]);
export const cycle = (state, col, reader) =>
  state.map((pair, i) => (i === col ? pair.map((r, k) => (k === reader ? READINGS[(READINGS.indexOf(r) + 1) % 3] : r)) : pair));

export const textOf = (col, reader, reading) => (reading === "right" ? LINE[col].right : reading === "slip" ? LINE[col].slips[reader] : "");
/** Numbers and names are never handed to the LLM. */
export const isProtected = (word) => /\d/.test(word) || /^[A-Z]/.test(word);

/** Counts the votes for one column. */
export function count(col, pair) {
  const score = new Map();
  pair.forEach((reading, reader) => {
    const text = textOf(col, reader, reading);
    score.set(text, (score.get(text) || 0) + SURE[reading][reader]);
  });
  for (const text of score.keys()) if (KNOWN.has(text)) score.set(text, score.get(text) + BONUS);
  const total = [...score.values()].reduce((a, b) => a + b, 0);
  const [word, best] = [...score.entries()].reduce((a, b) => (b[1] > a[1] ? b : a));
  const backing = Math.max(...pair.map((r, k) => (textOf(col, k, r) === word ? SURE[r][k] : 0)));
  const confidence = (best / total) * backing;
  const flagged = confidence < DOUBT;
  const locked = !word || isProtected(word); // with no word there is nothing to correct
  return { word, confidence, bonus: KNOWN.has(word), flagged, locked, llm: flagged && !locked };
}
