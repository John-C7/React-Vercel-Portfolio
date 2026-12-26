import { useEffect, useState } from "react";
import { profile, links, proof } from "../data/content";
import { prefersReducedMotion } from "../hooks/hooks";
import { Icon } from "./Icon";
import { Terminal } from "./Terminal";

function RoleRotator({ roles }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = setInterval(() => setI((n) => (n + 1) % roles.length), 2600);
    return () => clearInterval(t);
  }, [roles.length]);
  const prev = (i - 1 + roles.length) % roles.length;
  return (
    <span className="role-rotator">
      {roles.map((r, k) => (
        <span key={r} aria-hidden={k !== i} className={k === prev && k !== i ? "leaving" : undefined}>
          {r}
        </span>
      ))}
    </span>
  );
}

export function Hero({ session, terminalActive, onOpenCase }) {
  return (
    <section className="hero" id="top" aria-label="Introduction">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-grid" />
        <div className="hero-grid hero-grid-lit" />
        <div className="hero-glow" />
        <div className="blob blob-a" />
        <div className="blob blob-b" />
      </div>
      <div className="container">
        <div className="hero-inner">
          <div>
            <div className="status-pill reveal">
              <span className="pulse" />
              <span>{profile.status}</span>
            </div>
            <h1 className="reveal" style={{ "--d": "60ms" }}>
              <span className="line">John Charles</span>
              <span className="line grad-text">JT.</span>
            </h1>
            <p className="role-line reveal" style={{ "--d": "120ms" }}>
              <span>~/</span>
              <RoleRotator roles={profile.roles} />
            </p>
            <p className="hero-lead reveal" style={{ "--d": "180ms" }}>
              I build <strong>systems end to end</strong> and research <strong>handwriting recognition</strong>: a home inventory with git as its
              database, a finance tracker that never leaves localhost, and a model that reads handwriting on a laptop CPU.
            </p>
            <div className="hero-cta reveal" style={{ "--d": "240ms" }}>
              <a className="btn btn-primary" href="#work">
                See my projects <Icon name="arrowRight" />
              </a>
              <a className="btn" href="#contact">
                <Icon name="mail" /> Get in touch
              </a>
              {profile.resumeUrl && (
                <a className="btn" href={profile.resumeUrl} target="_blank" rel="noreferrer">
                  <Icon name="download" /> Résumé
                </a>
              )}
            </div>
            <div className="hero-meta reveal" style={{ "--d": "300ms" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Icon name="pin" /> {profile.location}
              </span>
              <a href={links.github} target="_blank" rel="noreferrer">
                <Icon name="github" /> John-C7
              </a>
              <a href={links.linkedin} target="_blank" rel="noreferrer">
                <Icon name="linkedin" /> john-charles-jt
              </a>
            </div>
          </div>
          <div className="reveal" style={{ "--d": "200ms", minWidth: 0 }}>
            <Terminal session={session} active={terminalActive} />
            <p className="term-hint">
              <Icon name="terminal" width="14" height="14" /> It's interactive — click and type <span className="kbd">help</span>
            </p>
          </div>
        </div>

        <ul className="proof reveal" style={{ "--d": "360ms" }} aria-label="Measured results">
          {proof.map((p) => (
            <li key={p.value}>
              <b>{p.value}</b>
              <span>{p.label}</span>
              {p.caseId && (
                <button onClick={() => onOpenCase(p.caseId)} aria-haspopup="dialog" aria-label={`How: ${p.value} ${p.label}`}>
                  How <Icon name="arrowRight" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
