import { memo, useLayoutEffect, useRef, useState } from "react";
import { drawingBoard, featured, hackathonWins, links, projectFilters, projects } from "../data/content";
import { pathOf } from "../places";
import { Drawing, Flagship } from "./Flagship";
import { Icon } from "./Icon";
import { Head, LinkButtons, VisibilityBadge, plain } from "./Shared";

const tops = (list) => {
  const { top } = list.getBoundingClientRect();
  return new Map([...list.children].map((el) => [el.dataset.key, el.getBoundingClientRect().top - top]));
};

/** When the list changes, rows that stay glide from where they were and new ones fade in. */
function useGlide(ref, key, on) {
  const last = useRef(key);
  const was = useRef(null);
  // The new list isn't on the page yet, so this is where the rows stand now, even after a resize or half-way through a glide.
  if (last.current !== key) {
    last.current = key;
    was.current = on ? tops(ref.current) : null;
  }
  useLayoutEffect(() => {
    if (!was.current) return;
    const rows = [...ref.current.children];
    for (const el of rows) el.getAnimations().forEach((a) => a.cancel());
    const is = tops(ref.current);
    for (const el of rows) {
      const [from, to] = [was.current, is].map((all) => all.get(el.dataset.key));
      if (from === to) continue;
      const move = from === undefined ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translateY(${from - to}px)` }, { transform: "none" }];
      el.animate(move, { duration: 280, easing: "cubic-bezier(.22,1,.36,1)" });
    }
    was.current = null;
  }, [key]);
}

const [withWindow, waiting] = [drawingBoard.filter((d) => d.title === "proofgate"), drawingBoard.filter((d) => d.title !== "proofgate")];

export const Work = memo(function Work({ motion, demo, onOpenCase, filter, onFilter }) {
  const runOf = (id) => (demo.id === id ? demo.n : 0);
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap">
        <Head at="work" id="work-title" title="Systems I've built">
          <p>Three flagships. Each window runs a small model of the main idea, and each case study has the architecture, the decisions and the numbers I can back up.</p>
        </Head>
        {featured.map((f, i) => (
          <Flagship key={f.id} f={f} flip={i % 2 === 1} motion={motion} run={runOf(f.id)} onOpenCase={onOpenCase} />
        ))}

        <h3 className="sub">Still being built</h3>
        {withWindow.map((d) => (
          <Drawing key={d.title} d={d} motion={motion} run={runOf(d.title)} />
        ))}
        <ul className="rows-list">
          {waiting.map((d) => (
            <li key={d.title} id={`work-${d.title}`} className="entry">
              <div className="entry-side">
                <h4>{d.title}</h4>
                <VisibilityBadge visibility={d.visibility} />
              </div>
              <div className="entry-main">
                <p>{d.blurb}</p>
                <p className="where-now">
                  <b>Where it stands</b> {d.status}
                </p>
                <p className="stack">{d.stack.join(", ")}</p>
              </div>
            </li>
          ))}
        </ul>

        <div id="hackathons">
          <h3 className="sub">Hackathon podiums</h3>
          <ul className="rows-list">
            {hackathonWins.map((f) => (
              <li key={f.id} id={`work-${f.id}`} className="entry">
                <div className="entry-side">
                  <h4>{f.title}</h4>
                  <p className="kicker">{plain(f.kicker)}</p>
                </div>
                <div className="entry-main">
                  <p>{plain(f.summary)}</p>
                  <ul className="points">
                    {f.points.map((p) => (
                      <li key={p}>{plain(p)}</li>
                    ))}
                  </ul>
                  <p className="stack">{f.stack.join(", ")}</p>
                </div>
                <div className="btns">
                  <LinkButtons items={f.links} about={f.title} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <Others filter={filter} onFilter={onFilter} motion={motion} />
      </div>
    </section>
  );
});

const address = (url) => url.replace(/^https:\/\/|\/$/g, "");
const kinds = (p) => p.tags.map((t) => projectFilters.find((f) => f.key === t).label).join(", ");

function Others({ filter, onFilter, motion }) {
  const list = useRef(null);
  const [over, setOver] = useState(null);
  const shown = projects.filter((p) => filter === "all" || p.tags.includes(filter));
  const seen = shown.find((p) => p.title === over) || shown[0];
  useGlide(list, filter, motion);

  return (
    <div id="more-projects">
      <div className="list-head">
        <h3 className="sub">More projects</h3>
        <div className="filters" role="group" aria-label="Filter projects">
          {projectFilters.map((f) => (
            <button key={f.key} aria-pressed={filter === f.key} onClick={() => onFilter(f.key)}>
              {f.label.replace("&", "and")}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        Showing {shown.length} of {projects.length} projects
      </p>
      <div className="listing">
        <ul className="list" ref={list}>
          {shown.map((p) => (
            <li key={p.title} data-key={p.title} data-seen={p === seen} onPointerEnter={() => setOver(p.title)} onFocusCapture={() => setOver(p.title)}>
              <h4>{p.title}</h4>
              <div>
                <p>{plain(p.blurb)}</p>
                <p className="stack">{p.stack.join(", ")}</p>
              </div>
              <p className="list-links">
                <a href={p.code} target="_blank" rel="noreferrer">
                  Code<span className="sr-only"> for {p.title}</span> <Icon name="arrowUpRight" />
                </a>
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer">
                    Live<span className="sr-only"> demo of {p.title}</span> <Icon name="arrowUpRight" />
                  </a>
                )}
              </p>
            </li>
          ))}
        </ul>
        {/* Says again what the row says, with the addresses, so it is only for the eye. */}
        <div className="win preview" aria-hidden="true">
          <div className="win-bar">
            <p className="win-path">
              <span>{pathOf("more-projects")}</span>
            </p>
          </div>
          <dl key={seen.title}>
            <div>
              <dt>name</dt>
              <dd>{seen.title}</dd>
            </div>
            <div>
              <dt>kind</dt>
              <dd>{kinds(seen)}</dd>
            </div>
            <div>
              <dt>stack</dt>
              <dd>{seen.stack.join(", ")}</dd>
            </div>
            <div>
              <dt>code</dt>
              <dd>{address(seen.code)}</dd>
            </div>
            <div>
              <dt>live</dt>
              <dd>{seen.live ? address(seen.live) : "none"}</dd>
            </div>
          </dl>
        </div>
      </div>
      <a className="more" href={`${links.github}?tab=repositories`} target="_blank" rel="noreferrer">
        All repositories on GitHub <Icon name="arrowUpRight" />
      </a>
    </div>
  );
}
