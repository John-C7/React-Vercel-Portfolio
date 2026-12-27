import { memo } from "react";
import { links, profile, research } from "../data/content";
import { Icon } from "./Icon";
import { Head, LinkButtons, plain } from "./Shared";

export const Research = memo(function Research() {
  return (
    <section id="research" aria-labelledby="research-title">
      <div className="wrap">
        <Head at="research" id="research-title" title="Published work">
          <p>Two published papers from my final-year project on handwritten-document digitization: the survey, then the system.</p>
        </Head>
        <ul className="rows-list">
          {research.map((r) => (
            <li className="entry paper" key={r.title}>
              <div className="entry-side">
                <p className="when">{r.date}</p>
                <p>{plain(r.venue)}</p>
                <p className="soft">{plain(r.detail)}</p>
              </div>
              <div className="entry-main">
                <h3>{r.title}</h3>
                <p>{plain(r.abstract)}</p>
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
            </li>
          ))}
        </ul>
        <div className="after">
          <a className="more" href={links.notebook} target="_blank" rel="noreferrer">
            My research page <Icon name="arrowUpRight" />
          </a>
          <a className="more" href="https://github.com/John-C7/Document-Digitization-OCR-LLM" target="_blank" rel="noreferrer">
            The implementation <Icon name="arrowUpRight" />
          </a>
        </div>
      </div>
    </section>
  );
});
