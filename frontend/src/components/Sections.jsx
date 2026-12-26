import { useState } from "react";
import {
  achievements,
  certifications,
  education,
  experience,
  schooling,
  drawingBoard,
  featured,
  hackathonWins,
  links,
  profile,
  projectFilters,
  projects,
  research,
  skills,
} from "../data/content";
import { copyText } from "../hooks/hooks";
import { CoverArt } from "./CoverArt";
import { Icon } from "./Icon";
import { LinkButtons, VisibilityBadge } from "./Shared";

function SectionHead({ index, eyebrow, title, children }) {
  return (
    <div className="section-head reveal">
      <span className="eyebrow">
        {index} · {eyebrow}
      </span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

/* --------------------------------------------------------------------- About */

export function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container">
        <SectionHead index="01" eyebrow="about" title={<span id="about-title">I build systems, and teach small models to read.</span>} />
        <div className="about-grid">
          <div className="about-copy reveal">
            <p>
              My research is on <strong>handwriting recognition</strong>. It began as a final-year project, became{" "}
              <strong>two published papers</strong>, and is now a compact model I trained to run on a laptop CPU.
            </p>
            <p>
              My projects start from things I want to exist: <strong>lastseen</strong> remembers where everything at home is, with git as
              its database, and <strong>Financial Tracker</strong> does the same for money without a byte leaving localhost.
            </p>
            <p>
              By day I'm an <strong>Associate Engineer at IG Group</strong>. Before that I won or placed at hackathons across Bangalore, most
              recently <strong>2nd Place at TechTonic 2024</strong>.
            </p>
          </div>
          <div className="about-side">
            <div className="card fact reveal" style={{ "--d": "60ms" }}>
              <span className="mono">currently</span>
              <b>{experience[0].role}</b>
              <span>
                {experience[0].company} · joined Sep 2025
              </span>
            </div>
            <div className="card fact reveal" style={{ "--d": "120ms" }}>
              <span className="mono">education</span>
              <b>{education.degree}</b>
              <span>
                {education.school} · {education.score}
              </span>
            </div>
            <div className="card fact reveal" style={{ "--d": "180ms" }}>
              <span className="mono">beyond code</span>
              <b>Toastmasters International</b>
              <span>IGrow India Leaders Toastmasters · Presentation Mastery pathway</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Experience */

export function Experience() {
  return (
    <section className="section section-sm" id="experience" aria-labelledby="exp-title">
      <div className="container">
        <SectionHead index="06" eyebrow="experience" title={<span id="exp-title">Day job.</span>} />
        <ol className="jobs">
          {experience.map((job, i) => (
            <li className="job reveal" key={job.company} style={{ "--d": `${i * 70}ms` }}>
              <div>
                <h3>{job.company}</h3>
                <span>{job.role}</span>
                <span className="mono">{job.period}</span>
              </div>
              <div>
                {job.lines.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- Education */

export function Education() {
  return (
    <section className="section section-sm" id="education" aria-labelledby="edu-title">
      <div className="container">
        <SectionHead index="04" eyebrow="education" title={<span id="edu-title">Education.</span>} />
        <ol className="edu-list">
          <li className="card spot edu edu-main reveal">
            <span className="edu-icon" aria-hidden="true">
              <Icon name="cap" />
            </span>
            <div className="edu-text">
              <span className="mono">{education.period}</span>
              <b>{education.degree}</b>
              <span>{education.school}, Bangalore</span>
            </div>
            <span className="edu-score">{education.score}</span>
          </li>
          {schooling.map((s, i) => (
            <li className="card spot edu reveal" key={s.level} style={{ "--d": `${(i + 1) * 70}ms` }}>
              <span className="edu-icon" aria-hidden="true">
                <Icon name="book" />
              </span>
              <div className="edu-text">
                <span className="mono">{[s.level, s.period].filter(Boolean).join(" · ")}</span>
                <b>{s.school}</b>
                <span>{s.board}</span>
              </div>
              <span className="edu-score">{s.score}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- Work */

function FlagshipCard({ f, onOpenCase }) {
  return (
    <article className="card spot tilt feature reveal" style={{ "--h": f.hue }} id={`work-${f.id}`}>
      <div className="cover">
        <CoverArt glyph={f.glyph} />
      </div>
      <div className="feature-body">
        <div className="feature-meta">
          <span className="kicker">{f.kicker}</span>
          <VisibilityBadge visibility={f.visibility} />
        </div>
        <h3>
          {/* Stretched over the whole card in CSS, so a click anywhere opens the case study. */}
          <button className="feature-open" onClick={() => onOpenCase(f.id)} aria-haspopup="dialog">
            {f.title}
          </button>
        </h3>
        <p>{f.summary}</p>
        <ul className="points">
          {f.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <Chips items={f.stack} />
        <div className="feature-foot">
          <span className="btn btn-sm btn-case" aria-hidden="true">
            <Icon name="layers" /> Open case study
          </span>
          <LinkButtons items={f.links} />
        </div>
      </div>
    </article>
  );
}

function Chips({ items }) {
  return (
    <div className="tag-row" style={{ marginTop: 0 }}>
      {items.map((s) => (
        <span className="chip" key={s}>
          {s}
        </span>
      ))}
    </div>
  );
}

function WinCard({ f }) {
  return (
    <article className="card spot tilt win reveal" style={{ "--h": f.hue }} id={`work-${f.id}`}>
      <div className="cover">
        <CoverArt glyph={f.glyph} />
      </div>
      <div className="feature-body">
        <span className="kicker">{f.kicker}</span>
        <h4>{f.title}</h4>
        <p>{f.summary}</p>
        <Chips items={f.stack} />
        <div className="feature-foot">
          <LinkButtons items={f.links} />
        </div>
      </div>
    </article>
  );
}

export function Work({ filter, onFilter, onOpenCase }) {
  const shown = projects.filter((p) => filter === "all" || p.tags.includes(filter));

  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <div className="container">
        <SectionHead index="02" eyebrow="projects" title={<span id="work-title">Systems I've built.</span>}>
          Three flagships, each with its architecture, the decisions behind it and the numbers I can back up.
        </SectionHead>

        <div className="featured">
          {featured.map((f) => (
            <FlagshipCard key={f.id} f={f} onOpenCase={onOpenCase} />
          ))}
        </div>

        <h3 className="sub-head reveal">Hackathon podiums</h3>
        <div className="wins">
          {hackathonWins.map((f) => (
            <WinCard key={f.id} f={f} />
          ))}
        </div>

        <h3 className="sub-head reveal">On the drawing board</h3>
        <div className="board">
          {drawingBoard.map((d) => (
            <article className="card board-item reveal" key={d.title}>
              <div className="feature-meta">
                <h4>{d.title}</h4>
                <VisibilityBadge visibility={d.visibility} />
              </div>
              <p>{d.blurb}</p>
              <p className="board-status">{d.status}</p>
              <Chips items={d.stack} />
            </article>
          ))}
        </div>

        <div className="filters reveal" id="more-projects" role="group" aria-label="Filter projects">
          <h3>More projects</h3>
          {projectFilters.map((f) => (
            <button key={f.key} className="filter" aria-pressed={filter === f.key} onClick={() => onFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid" aria-live="polite">
          {shown.map((p, i) => (
            <article className="card spot tilt proj" key={`${filter}-${p.title}`} style={{ "--h": p.hue, animationDelay: `${i * 40}ms` }}>
              <div className="proj-top">
                <span className="proj-icon" aria-hidden="true">
                  {p.title[0]}
                </span>
                <h4>{p.title}</h4>
              </div>
              <p>{p.blurb}</p>
              <div className="proj-stack">
                {p.stack.map((s) => (
                  <span className="chip" key={s}>
                    {s}
                  </span>
                ))}
              </div>
              <div className="proj-links">
                <a href={p.code} target="_blank" rel="noreferrer" aria-label={`${p.title} source code on GitHub`}>
                  <Icon name="github" /> Code
                </a>
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer" aria-label={`${p.title} live demo`}>
                    <Icon name="arrowUpRight" /> Live
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="more-link">
          <a className="btn" href={`${links.github}?tab=repositories`} target="_blank" rel="noreferrer">
            <Icon name="github" /> All repositories on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Research */

export function Research() {
  return (
    <section className="section" id="research" aria-labelledby="research-title">
      <div className="container">
        <SectionHead index="03" eyebrow="research" title={<span id="research-title">Published work.</span>}>
          Two published papers from my final-year project on handwritten-document digitization — the survey, then the system.
        </SectionHead>
        <div className="papers">
          {research.map((r, i) => (
            <article className="card spot tilt paper reveal" key={r.title} style={{ "--d": `${i * 80}ms` }}>
              <div className="paper-meta">
                <b>Paper {String(i + 1).padStart(2, "0")}</b>
                <span>{r.date}</span>
              </div>
              <h3>{r.title}</h3>
              <p className="venue">
                {r.venue} <span>· {r.detail}</span>
              </p>
              <p className="abstract">{r.abstract}</p>
              <p className="authors">
                {r.authors.split("John Charles JT").map((part, k, arr) => (
                  <span key={k}>
                    {part}
                    {k < arr.length - 1 && <b>John Charles JT</b>}
                  </span>
                ))}
              </p>
              <div className="paper-links">
                {r.links.map((l) => (
                  <a key={l.href} className="btn btn-sm" href={l.href} target="_blank" rel="noreferrer">
                    <Icon name={l.label === "PDF" ? "file" : "book"} /> {l.label}
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
        <div className="more-link reveal">
          <a className="btn" href="https://github.com/John-C7/Document-Digitization-OCR-LLM" target="_blank" rel="noreferrer">
            <Icon name="github" /> Implementation: Document-Digitization-OCR-LLM
          </a>
          <a className="btn" href={links.notebook} target="_blank" rel="noreferrer">
            <Icon name="book" /> Research page
          </a>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- Awards */

const TIER = {
  gold: { color: "var(--gold)", label: "1st", icon: null },
  silver: { color: "var(--silver)", label: "2nd", icon: null },
  bronze: { color: "var(--bronze)", label: "3rd", icon: null },
  award: { color: "var(--accent)", icon: "trophy" },
  org: { color: "var(--accent-2)", icon: "users" },
};

export function Awards() {
  return (
    <section className="section" id="awards" aria-labelledby="awards-title">
      <div className="container">
        <SectionHead index="05" eyebrow="awards" title={<span id="awards-title">Recognition.</span>}>
          Hackathon podiums, a performance award, and events I organised.
        </SectionHead>
        <ol className="awards">
          {achievements.map((a, i) => {
            const t = TIER[a.tier];
            return (
              <li
                key={a.title}
                className={`card spot award reveal${a.highlight ? " highlight" : ""}`}
                style={{ "--tc": t.color, "--d": `${Math.min(i, 5) * 50}ms` }}
              >
                <span className="award-date">{a.date}</span>
                <span className="medal" aria-hidden="true">
                  {t.icon ? <Icon name={t.icon} /> : t.label}
                </span>
                <div>
                  <h3>
                    {a.title}
                    {a.highlight && <span className="new">TechTonic</span>}
                  </h3>
                  <div className="org">{a.org}</div>
                  {a.body && <p>{a.body}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- Skills */

export function Skills() {
  return (
    <section className="section" id="skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHead index="07" eyebrow="toolbox" title={<span id="skills-title">What I work with.</span>} />
        <div className="skills">
          {skills.map((g, i) => (
            <div className="card skill-group reveal" key={g.group} style={{ "--d": `${(i % 3) * 60}ms` }}>
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="card certs reveal">
          <h3 className="mono" style={{ fontSize: 13, color: "var(--text-3)", letterSpacing: 0, textTransform: "uppercase" }}>
            Certifications
          </h3>
          <ul>
            {certifications.map((c) => (
              <li key={c}>
                <Icon name="check" /> {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- Contact */

export function Contact({ toast }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const ok = await copyText(profile.email);
    if (ok) {
      setCopied(true);
      toast("Email copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    }
  };
  const socials = [
    { name: "github", href: links.github, label: "GitHub" },
    { name: "linkedin", href: links.linkedin, label: "LinkedIn" },
    { name: "leetcode", href: links.leetcode, label: "LeetCode" },
    { name: "kaggle", href: links.kaggle, label: "Kaggle" },
    { name: "codepen", href: links.codepen, label: "CodePen" },
  ];
  return (
    <section className="section" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="card contact-card reveal">
          <span className="eyebrow">08 · contact</span>
          <h2 id="contact-title">
            Let's build something <span className="grad-text">solid.</span>
          </h2>
          <p>Open to conversations about handwriting recognition, applied AI and well-built systems. The fastest way to reach me is email.</p>
          <div className="email-row">
            <a className="btn btn-primary" href={`mailto:${profile.email}`}>
              <Icon name="mail" /> {profile.email}
            </a>
            <button className="btn" onClick={copy} aria-label="Copy email address">
              <Icon name={copied ? "check" : "copy"} /> {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <div className="socials">
            {socials.map((s) => (
              <a key={s.name} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label}>
                <Icon name={s.name} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span>© {new Date().getFullYear()} {profile.name} · Bangalore</span>
        <span className="mono">
          Built with Preact + Vite<span className="touch-hide"> · press <span className="kbd">/</span> to search</span>
        </span>
      </div>
    </footer>
  );
}
