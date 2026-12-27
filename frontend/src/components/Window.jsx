import { forwardRef } from "react";
import { commandOf, pathOf } from "../places";
import { Icon } from "./Icon";

/** A project's window: its path and command on top, the thing itself inside, and what it is not underneath. */
export const Window = forwardRef(function Window({ id, title, onRun, note, children }, ref) {
  return (
    <div className="win settle" id={`win-${id}`} ref={ref} role="group" aria-label={`${title}, a small working model`} tabIndex={-1}>
      <div className="win-bar">
        <p className="win-path">
          <span>{pathOf(`work-${id}`)}</span> <b aria-hidden="true">{commandOf(id)}</b>
        </p>
        <button className="win-run" onClick={onRun}>
          <Icon name="play" /> Run<span className="sr-only"> {title}</span>
        </button>
      </div>
      <div className="win-body">{children}</div>
      <p className="win-note">{note}</p>
    </div>
  );
});
