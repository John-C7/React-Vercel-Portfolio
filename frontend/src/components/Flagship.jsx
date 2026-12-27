import { memo } from "react";
import { caseById } from "../data/caseStudies";
import { Icon } from "./Icon";
import { LinkButtons, VisibilityBadge, capital, plain } from "./Shared";
import { GateToy } from "./toys/GateToy";
import { HomeToy } from "./toys/HomeToy";
import { MergeToy } from "./toys/MergeToy";
import { VoteToy } from "./toys/VoteToy";

const TOYS = { "ocr-llm": VoteToy, lastseen: HomeToy, "financial-tracker": GateToy, proofgate: MergeToy };

/** A project in two parts: what it is, and a window where its main idea runs. */
function Row({ id, flip, motion, run, intro, points, proof }) {
  const Toy = TOYS[id];
  return (
    <article className={`flag${flip ? " flip" : ""}`} id={`work-${id}`} aria-labelledby={`title-${id}`}>
      <div className="flag-intro">{intro}</div>
      {/* Commands scroll here and not to the window, whose own place shifts while it settles. */}
      <div className="flag-run" id={`run-${id}`}>
        <Toy motion={motion} run={run} />
        {points && (
          <ul className="points">
            {points.map((p) => (
              <li key={p}>{plain(p)}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="flag-proof">{proof}</div>
    </article>
  );
}

export const Flagship = memo(function Flagship({ f, flip, motion, run, onOpenCase }) {
  const study = caseById[f.id];
  return (
    <Row
      id={f.id}
      flip={flip}
      motion={motion}
      run={run}
      intro={
        <>
          <p className="kicker">{plain(f.kicker)}</p>
          <h3 id={`title-${f.id}`}>{f.title}</h3>
          <p className="tagline">{study.tagline}</p>
          <p className="summary">{f.summary}</p>
        </>
      }
      points={f.points}
      proof={
        <>
          <dl className="figures">
            {study.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>
                  <b>{m.value}</b>
                  <span>
                    {capital(m.on)}. Source: {m.source}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="btns">
            <button className="btn btn-go btn-small" onClick={() => onOpenCase(f.id)} aria-haspopup="dialog">
              Open the case study<span className="sr-only">: {f.title}</span> <Icon name="arrowRight" />
            </button>
            <LinkButtons items={f.links} about={f.title} />
          </div>
          <p className="stack">
            {f.stack.join(", ")} <VisibilityBadge visibility={f.visibility} />
          </p>
        </>
      }
    />
  );
});

export const Drawing = memo(function Drawing({ d, motion, run }) {
  return (
    <Row
      id={d.title}
      flip
      motion={motion}
      run={run}
      intro={
        <>
          <h4 className="flag-title" id={`title-${d.title}`}>
            {d.title}
          </h4>
          <p className="summary">{d.blurb}</p>
        </>
      }
      proof={
        <>
          <p className="where-now">
            <b>Where it stands</b> {d.status}
          </p>
          <p className="stack">
            {d.stack.join(", ")} <VisibilityBadge visibility={d.visibility} />
          </p>
        </>
      }
    />
  );
});
