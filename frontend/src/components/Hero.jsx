import { memo, useEffect, useRef } from "react";
import { caseById } from "../data/caseStudies";
import { featured, links, profile, proof } from "../data/content";
import { Machine } from "../machine/Machine";
import { Icon } from "./Icon";

/** The part of the drawing a shut machine fills. */
export const SHUT = "36 138 348 362";
const NAMES = { "ocr-llm": "Handwriting OCR" };
export const shortName = (f) => NAMES[f.id] || f.title;

/** The three machines, standing side by side. Each one leads to its section. */
export function Trio({ motion, arrive = false }) {
  const root = useRef(null);
  const apis = [useRef(null), useRef(null), useRef(null)];

  // They turn a few degrees towards the pointer. Only a mouse has one to follow.
  useEffect(() => {
    if (!motion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const field = root.current.closest("section");
    const move = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      apis.forEach((a, i) => {
        const over = e.target.closest?.("[data-stand]")?.dataset.stand === String(i);
        a.current?.to(over ? 0.24 : 0, -x * 6);
      });
    };
    const leave = () => apis.forEach((a) => a.current?.to(0, 0));
    field.addEventListener("pointermove", move, { passive: true });
    field.addEventListener("pointerleave", leave);
    return () => {
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [motion]);

  // At the foot of the page they arrive half apart and close up.
  useEffect(() => {
    if (!arrive || !motion || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        apis.forEach((a) => a.current?.to(0));
        io.disconnect();
      },
      { threshold: 0.6 },
    );
    io.observe(root.current);
    return () => io.disconnect();
  }, [arrive, motion]);

  return (
    <div className={`trio${arrive ? "" : " drop"}`} ref={root}>
      {featured.map((f, i) => (
        <a key={f.id} className="stand" href={`#work-${f.id}`} data-stand={i} style={{ "--n": i }}>
          <Machine id={f.id} api={apis[i]} lean crop={SHUT} open={arrive && motion ? 0.3 : 0} />
          <span className="stand-name">{shortName(f)}</span>
        </a>
      ))}
    </div>
  );
}

export const Hero = memo(function Hero({ motion, onOpenCase }) {
  return (
    <>
      <section className="hero f-yellow" id="top" aria-label="Introduction">
        <div className="wrap hero-in">
          <h1>
            {profile.name.split(" ").map((w, i) => (
              <span key={w}>{i ? ` ${w}` : w}</span>
            ))}
          </h1>
          <div className="hero-copy">
            <p className="lead">{profile.summary}</p>
            <div className="btns">
              <a className="btn" href="#work">
                See the projects <Icon name="arrowDown" />
              </a>
              <a className="btn btn-line" href="#contact">
                Get in touch
              </a>
              {profile.resumeUrl && (
                <a className="btn btn-line" href={profile.resumeUrl} target="_blank" rel="noreferrer">
                  <Icon name="download" /> Résumé
                </a>
              )}
            </div>
            <ul className="meta">
              <li>
                <Icon name="pin" /> {profile.location}
              </li>
              <li>
                <a href={links.github} target="_blank" rel="noreferrer">
                  <Icon name="github" /> GitHub
                </a>
              </li>
              <li>
                <a href={links.linkedin} target="_blank" rel="noreferrer">
                  <Icon name="linkedin" /> LinkedIn
                </a>
              </li>
            </ul>
          </div>
          <Trio motion={motion} />
        </div>
      </section>
      <section className="proof" aria-label="Measured results">
        <ul className="wrap proof-in">
          {proof.map((p) => (
            <li key={p.value}>
              <b>{p.value}</b>
              <span>{p.label}</span>
              {p.caseId && (
                <button onClick={() => onOpenCase(p.caseId)} aria-haspopup="dialog">
                  How<span className="sr-only"> the {caseById[p.caseId].title} figure was measured</span> <Icon name="arrowRight" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
});
