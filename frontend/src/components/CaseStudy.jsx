import { useLayoutEffect, useRef } from "react";
import { caseStudies } from "../data/caseStudies";
import { featured } from "../data/content";
import { pathOf } from "../places";
import { Diagram } from "./Diagram";
import { Icon } from "./Icon";
import { LinkButtons, VisibilityBadge, capital } from "./Shared";

/**
 * One case study in a window of its own. A native modal <dialog> supplies the focus trap, the inert page
 * behind it and Escape. It opens in a layout effect, so that it is already there when the browser takes
 * its second picture for the window to grow into (see motion/morph.js).
 */
export function CaseStudy({ study, onClose, onOpen }) {
  const ref = useRef(null);
  const scroller = useRef(null);
  const title = useRef(null);
  const open = Boolean(study);

  useLayoutEffect(() => {
    const d = ref.current;
    if (!open || !d) return;
    const opener = document.activeElement;
    d.showModal();
    return () => {
      // The dialog has left the page by now, so hand focus back ourselves.
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);

  // A new study starts at the top, with its heading announced.
  useLayoutEffect(() => {
    if (!study) return;
    scroller.current?.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, [study]);

  if (!study) return null;
  const at = caseStudies.indexOf(study);
  const next = caseStudies[(at + 1) % caseStudies.length];

  return (
    <dialog
      ref={ref}
      className="case"
      aria-labelledby="case-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The browser may close it without asking, as it does for Escape on a page nobody has touched yet.
      onClose={onClose}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="case-sheet">
        <div className="case-bar">
          <p className="win-path">
            <span>{pathOf(`work-${study.id}`)}</span> <b>case study</b>
          </p>
          <button className="tool" onClick={onClose} aria-label="Close case study">
            <Icon name="close" />
          </button>
        </div>

        <div className="case-scroll" ref={scroller} tabIndex={-1}>
          <header className="case-head">
            <div className="case-tags">
              <VisibilityBadge visibility={study.visibility} />
              <span className="case-status">{study.status}</span>
            </div>
            <h2 id="case-title" tabIndex={-1} ref={title}>
              {study.title}
            </h2>
            <p className="case-tagline">{study.tagline}</p>
            <p className="case-problem">{study.problem}</p>
          </header>

          <section aria-labelledby="case-short">
            <h3 id="case-short">In short</h3>
            <ul className="points">
              {featured[at].points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="case-arch">
            <h3 id="case-arch">Architecture</h3>
            <Diagram diagram={study.diagram} key={study.id} />
          </section>

          <section aria-labelledby="case-decisions">
            <h3 id="case-decisions">{study.decisionsTitle || "Decisions and their cost"}</h3>
            <ol className="decisions">
              {study.decisions.map((d) => (
                <li key={d.choice}>
                  <h4>{d.choice}</h4>
                  <p>{d.why}</p>
                  {d.cost && (
                    <p className="cost">
                      <span>Cost</span> {d.cost}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="case-numbers">
            <h3 id="case-numbers">Numbers, and where they come from</h3>
            <dl className="case-metrics">
              {study.metrics.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>
                    <b>{m.value}</b>
                    <span>{capital(m.on)}</span>
                    <span>Source: {m.source}</span>
                  </dd>
                </div>
              ))}
            </dl>
            {study.table && <Comparison table={study.table} />}
            {study.more && <p className="case-more">{study.more}</p>}
          </section>

          <section aria-labelledby="case-stack">
            <h3 id="case-stack">Built with</h3>
            <p>{study.stack.join(", ")}</p>
            <div className="btns">
              {study.links.length ? (
                <LinkButtons items={study.links} />
              ) : (
                <p className="note">The source is private, so there is no code link here.</p>
              )}
            </div>
          </section>

          <button className="case-next" onClick={() => onOpen(next.id)}>
            <span>Next case study</span>
            <b>
              {next.title} <Icon name="arrowRight" />
            </b>
          </button>
        </div>
      </div>
    </dialog>
  );
}

function Comparison({ table }) {
  return (
    <div className="case-table">
      <table>
        <caption>{table.caption}</caption>
        <thead>
          <tr>
            {table.head.map((h) => (
              <th scope="col" key={h}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={row[0]}>
              {row.map((cell, c) =>
                c === 0 ? (
                  <th scope="row" key={c}>
                    {cell}
                  </th>
                ) : (
                  <td key={c} className={table.best[r] === c ? "best" : undefined}>
                    {cell}
                    {table.best[r] === c && <span className="sr-only"> (better)</span>}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="note">{table.note}</p>
    </div>
  );
}
