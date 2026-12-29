// A toy version of proofgate's idea: every rule asks a change for one kind of evidence, and only a change
// that keeps them all is merged. Plain functions, no page. The rules and the changes are made up.

export const CHECKS = [
  { id: "proof", rule: "Nobody sells more than they hold", by: "Proof" },
  { id: "bounded", rule: "The best buy stays below the best sell", by: "Bounded check" },
  { id: "property", rule: "Cancelling twice changes nothing", by: "Property test" },
];
export const CHANGES = [
  { id: "rename", label: "Rename a field" },
  {
    id: "balance",
    label: "Skip the balance check",
    breaks: "proof",
    found: "Sent back. The proof no longer holds: a sell can now be larger than what the seller has.",
  },
  {
    id: "batch",
    label: "Cancel orders in batches",
    breaks: "property",
    found: "Sent back. The property test found a case: cancel one order twice and it is refunded twice.",
  },
];
const byId = Object.fromEntries(CHANGES.map((c) => [c.id, c]));

export const start = () => ({ change: null, steps: [], end: null, message: "", main: ["add the order book", "refund on cancel"], merged: [] });

/** Sends a change to the gate. `steps` lists what each check said, in order: it stops at the first one that fails. */
export function send(state, id, fixed = false) {
  const { label, breaks, found } = byId[id];
  if (state.merged.includes(id))
    return { ...state, change: id, steps: [], end: "same", message: `“${label}” is already on main, so there is nothing to check.` };
  const at = fixed || !breaks ? CHECKS.length : CHECKS.findIndex((c) => c.id === breaks);
  const steps = CHECKS.slice(0, at + 1).map((_, i) => (i === at ? "stop" : "pass"));
  if (at < CHECKS.length) return { ...state, change: id, steps, end: "back", message: found };
  return {
    ...state,
    change: id,
    steps,
    end: "merged",
    message: "Merged. Every rule got the evidence it asks for.",
    main: [...state.main, `${label.toLowerCase()}${fixed ? ", fixed" : ""}`],
    merged: [...state.merged, id],
  };
}
export const fix = (state) => (state.end === "back" ? send(state, state.change, true) : state);
