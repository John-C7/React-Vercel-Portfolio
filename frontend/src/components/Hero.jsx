import { memo } from "react";
import { caseById } from "../data/caseStudies";
import { links, profile, proof } from "../data/content";
import { Icon } from "./Icon";
import { Terminal } from "./Terminal";

// site/plugin.js writes the same words into the page before the script runs. Keep the two in step.
export const Hero = memo(function Hero({ session, onOpenCase }) {
  return (
    <section className="hero" id="top" aria-label="Introduction">
      <div className="lit" aria-hidden="true" />
      <div className="wrap">
        <div className="hero-in">
          <div className="hero-copy">
            <p className="status">{profile.status}</p>
            <h1>
              <span>{profile.shortName}</span> <span className="jt">JT.</span>
            </h1>
            <p className="roles">
              <span aria-hidden="true">~/</span> {profile.roles.slice(1).join(", ")}
            </p>
            <p className="lead">
              I build <strong>systems end to end</strong> and research <strong>handwriting recognition</strong>: a home inventory with git as its
              database, a finance tracker that never leaves localhost, and a model that reads handwriting on a laptop CPU.
            </p>
            <div className="btns">
              <a className="btn btn-go" href="#work">
                See my projects
              </a>
              <a className="btn" href="#contact">
                Get in touch
              </a>
              {profile.resumeUrl && (
                <a className="btn" href={profile.resumeUrl} target="_blank" rel="noreferrer">
                  Résumé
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
          <Terminal session={session} />
        </div>
        <ul className="proof" aria-label="Measured results">
          {proof.map((p) => (
            <li key={p.value}>
              <b>{p.value}</b>
              <span>{p.label}</span>
              {p.caseId && (
                <button className="more" onClick={() => onOpenCase(p.caseId)} aria-haspopup="dialog">
                  How<span className="sr-only"> the {caseById[p.caseId].title} figure was measured</span> <Icon name="arrowRight" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
});
