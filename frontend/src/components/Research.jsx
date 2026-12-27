import { memo } from "react";
import { links, profile, research } from "../data/content";
import { Icon } from "./Icon";
import { LinkButtons, plain } from "./Shared";

export const Research = memo(function Research() {
  return (
    <section className="band" id="research" aria-labelledby="research-title">
      <div className="wrap">
        <div className="head">
          <h2 id="research-title">Published work</h2>
          <p>Two published papers from my final-year project on handwritten-document digitization: the survey, then the system.</p>
        </div>
        {research.map((r) => (
          <article className="paper" key={r.title}>
            <p className="paper-when">
              <b>{r.date}</b>
              <span>{plain(r.venue)}</span>
              <span>{plain(r.detail)}</span>
            </p>
            <div>
              <h3>{r.title}</h3>
              <p className="abstract">{plain(r.abstract)}</p>
              <p className="authors">
                {r.authors.split(", ").map((name, i) => (
                  <span key={name}>
                    {i ? ", " : ""}
                    {name === profile.name ? <b>{name}</b> : name}
                  </span>
                ))}
              </p>
              <div className="btns">
                <LinkButtons items={r.links} about={r.title} />
              </div>
            </div>
          </article>
        ))}
        <div className="btns after">
          <a className="btn" href={links.notebook} target="_blank" rel="noreferrer">
            My research page <Icon name="arrowUpRight" />
          </a>
          <a className="btn btn-line" href="https://github.com/John-C7/Document-Digitization-OCR-LLM" target="_blank" rel="noreferrer">
            <Icon name="github" /> The implementation
          </a>
        </div>
      </div>
    </section>
  );
});
