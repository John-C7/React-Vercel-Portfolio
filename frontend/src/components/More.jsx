import { memo, useLayoutEffect, useRef } from "react";
import { drawingBoard, hackathonWins, links, projectFilters, projects } from "../data/content";
import { HandCover, MemoryCover } from "./Covers";
import { Icon } from "./Icon";
import { LinkButtons, VisibilityBadge, plain } from "./Shared";

const COVERS = { forensiclens: { Cover: MemoryCover, field: "violet" }, asl: { Cover: HandCover, field: "yellow" } };

/** When the list changes, rows that stay glide from where they were and new ones fade in. */
function useGlide(ref, key, on) {
  const was = useRef(new Map());
  useLayoutEffect(() => {
    const rows = [...ref.current.children];
    const top = ref.current.getBoundingClientRect().top;
    const is = new Map(rows.map((el) => [el.dataset.key, el.getBoundingClientRect().top - top]));
    if (on && was.current.size)
      for (const el of rows) {
        const before = was.current.get(el.dataset.key);
        const move =
          before === undefined
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [{ transform: `translateY(${before - is.get(el.dataset.key)}px)` }, { transform: "none" }];
        if (before !== is.get(el.dataset.key)) el.animate?.(move, { duration: 280, easing: "cubic-bezier(.2,.7,.2,1)" });
      }
    was.current = is;
  }, [key]);
}

export const More = memo(function More({ filter, onFilter, motion }) {
  const list = useRef(null);
  const shown = projects.filter((p) => filter === "all" || p.tags.includes(filter));
  useGlide(list, filter, motion);

  return (
    <section className="band band-grey" id="more" aria-labelledby="more-title">
      <div className="wrap">
        <div className="head">
          <h2 id="more-title">More work</h2>
        </div>

        <h3 className="sub">Hackathon podiums</h3>
        <div className="wins">
          {hackathonWins.map((f) => {
            const { Cover, field } = COVERS[f.id];
            return (
              <article className={`win f-${field}`} key={f.id} id={`work-${f.id}`}>
                <Cover />
                <div className="win-text">
                  <p className="kicker">{plain(f.kicker)}</p>
                  <h4>{f.title}</h4>
                  <p>{plain(f.summary)}</p>
                  <ul className="points">
                    {f.points.map((p) => (
                      <li key={p}>{plain(p)}</li>
                    ))}
                  </ul>
                  <p className="stack">Built with {f.stack.join(", ")}.</p>
                  <div className="btns">
                    <LinkButtons items={f.links} about={f.title} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <h3 className="sub">On the drawing board</h3>
        <div className="board">
          {drawingBoard.map((d) => (
            <article key={d.title}>
              <div className="board-top">
                <h4>{d.title}</h4>
                <VisibilityBadge visibility={d.visibility} />
              </div>
              <p className="board-status">{d.status}</p>
              <p>{d.blurb}</p>
              <p className="stack">{d.stack.join(", ")}</p>
            </article>
          ))}
        </div>

        <div className="list-head" id="more-projects">
          <h3 className="sub">More projects</h3>
          <div className="filters" role="group" aria-label="Filter projects">
            {projectFilters.map((f) => (
              <button key={f.key} aria-pressed={filter === f.key} onClick={() => onFilter(f.key)}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" role="status">
          Showing {shown.length} of {projects.length} projects
        </p>
        <ul className="list" ref={list}>
          {shown.map((p) => (
            <li key={p.title} data-key={p.title}>
              <h4>{p.title}</h4>
              <p>{plain(p.blurb)}</p>
              <p className="stack">{p.stack.join(", ")}</p>
              <p className="list-links">
                <a href={p.code} target="_blank" rel="noreferrer">
                  <Icon name="github" /> Code<span className="sr-only"> for {p.title}</span>
                </a>
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer">
                    <Icon name="arrowUpRight" /> Live<span className="sr-only"> demo of {p.title}</span>
                  </a>
                )}
              </p>
            </li>
          ))}
        </ul>
        <div className="btns after">
          <a className="btn btn-line" href={`${links.github}?tab=repositories`} target="_blank" rel="noreferrer">
            <Icon name="github" /> All repositories on GitHub
          </a>
        </div>
      </div>
    </section>
  );
});
