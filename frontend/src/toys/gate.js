// A toy version of Financial Tracker's gate: what a request from outside has to get past before it
// touches the ledger. Plain functions, no page.

export const STOPS = [
  { id: "host", name: "Host check" },
  { id: "token", name: "Token and scopes" },
  { id: "dry", name: "Dry run" },
  { id: "confirm", name: "Confirm" },
  { id: "log", name: "Audit log" },
];
export const REQUESTS = [
  { id: "read", label: "Read my net worth" },
  { id: "delete", label: "Delete 12 rows" },
  { id: "foreign", label: "Call in from another website" },
];
export const ROWS = 12;

export const start = () => ({ rows: ROWS, request: null, steps: [], token: null, end: null, message: "", audit: [], canUndo: false });

/** Sends a request. `steps` lists each stop it reached and what happened there: pass, stop, skip or wait. */
export function send(state, request) {
  // While the rows are gone, whatever is asked next, they can still be brought back.
  const base = { ...state, request, steps: [], token: null, end: null, canUndo: !state.rows };
  if (request === "foreign")
    return {
      ...base,
      steps: [["host", "stop"]],
      end: "stopped",
      message: "Stopped at the host check. The request came from another website, so nothing behind it ran.",
    };
  if (request === "read")
    return {
      ...base,
      steps: [
        ["host", "pass"],
        ["token", "pass"],
        ["dry", "skip"],
        ["confirm", "skip"],
        ["log", "pass"],
      ],
      end: "answered",
      message: "Allowed. A read needs no dry run, and what identifies you is blacked out before it leaves.",
      audit: [...state.audit, "read net worth, identifiers redacted"],
    };
  if (!state.rows)
    return {
      ...base,
      steps: [
        ["host", "pass"],
        ["token", "pass"],
        ["dry", "stop"],
      ],
      end: "stopped",
      message: "The dry run found nothing to delete. Undo to bring the 12 rows back.",
    };
  return {
    ...base,
    steps: [
      ["host", "pass"],
      ["token", "pass"],
      ["dry", "wait"],
    ],
    token: "fresh",
    end: "waiting",
    message: `This would delete ${ROWS} rows. Nothing has changed yet. Confirm uses a token that works once.`,
  };
}

/** Spends the token. A second press finds it used and changes nothing. */
export function confirm(state) {
  if (state.token === "used") return { ...state, message: "Refused. That token has already been used." };
  if (state.token !== "fresh") return state;
  return {
    ...state,
    rows: 0,
    token: "used",
    steps: [
      ["host", "pass"],
      ["token", "pass"],
      ["dry", "pass"],
      ["confirm", "pass"],
      ["log", "pass"],
    ],
    end: "written",
    message: `${ROWS} rows deleted, and written to the audit log. You can still undo it.`,
    audit: [...state.audit, `deleted ${ROWS} rows, confirmed once`],
    canUndo: true,
  };
}

export function undo(state) {
  if (!state.canUndo) return state;
  return {
    ...state,
    rows: ROWS,
    canUndo: false,
    end: "undone",
    message: `Undone. All ${ROWS} rows are back, and the audit log says so.`,
    audit: [...state.audit, `restored ${ROWS} rows`],
  };
}
