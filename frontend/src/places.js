// The page as a folder tree. Header, windows and prompt all take their paths from here.
// In the order the parts stand on the page: `where` depends on it.
import { drawingBoard, featured } from "./data/content.js";

const work = (id) => ({ id: `work-${id}`, path: `~/work/${id}` });
export const PLACES = [
  { id: "top", path: "~" },
  { id: "work", path: "~/work" },
  ...featured.map((f) => work(f.id)),
  ...drawingBoard.map((d) => work(d.title)),
  { id: "hackathons", path: "~/work/hackathons" },
  { id: "more-projects", path: "~/work/more" },
  { id: "research", path: "~/research" },
  { id: "about", path: "~/about" },
  { id: "experience", path: "~/experience" },
  { id: "awards", path: "~/awards" },
  { id: "education", path: "~/education" },
  { id: "skills", path: "~/toolbox" },
  { id: "contact", path: "~/contact" },
];
export const pathOf = (id) => PLACES.find((p) => p.id === id).path;

/** Which place the reader is at: the last one whose top has passed the reading line, or the last of all at the foot of the page. */
export function where(tops, line, atEnd = false) {
  if (atEnd) return tops.length - 1;
  let at = 0;
  tops.forEach((top, i) => {
    if (top <= line) at = i;
  });
  return at;
}

/** The four windows that have something running in them, and the command that starts each. */
export const DEMOS = [
  { id: "ocr-llm", cmd: "read", what: "two readers vote on a line" },
  { id: "lastseen", cmd: "lastseen keys", what: "look for the lost keys" },
  { id: "financial-tracker", cmd: "gate", what: "send a delete at the ledger" },
  { id: "proofgate", cmd: "merge", what: "send a change at the gate" },
];
export const commandOf = (id) => DEMOS.find((d) => d.id === id).cmd;

/** What the first screen's terminal suggests. */
export const TRY = ["lastseen keys", "read", "gate", "papers"];
