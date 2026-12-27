import { memo } from "react";
import { achievements, certifications, education, experience, profile, schooling, skills } from "../data/content";
import { pathOf } from "../places";
import { Head, plain } from "./Shared";

/** One part of the record: its path and name on the left, its entries in rows on the right. */
function Part({ id, title, children }) {
  return (
    <div className="part" id={id}>
      <div className="part-head">
        {id && <p className="path">{pathOf(id)}</p>}
        <h3>{title}</h3>
      </div>
      <ol>{children}</ol>
    </div>
  );
}
const Line = ({ when, children, ...rest }) => (
  <li {...rest}>
    <p className="when">{when}</p>
    <div>{children}</div>
  </li>
);

export const Record = memo(function Record() {
  return (
    <section id="about" aria-labelledby="about-title">
      <div className="wrap">
        <Head at="about" id="about-title" title="I build systems, and teach small models to read">
          <div className="story">
            <p>{profile.summary}</p>
            <p>
              My research is on handwriting recognition. It began as a final-year project, became two published papers, and is now a compact model I
              trained to run on a laptop CPU.
            </p>
            <p>
              My projects start from things I want to exist: lastseen remembers where everything at home is, with git as its database, and Financial
              Tracker does the same for money without a byte leaving localhost.
            </p>
            <p>Before IG Group I won or placed at hackathons across Bangalore, most recently 2nd place at TechTonic 2024.</p>
          </div>
        </Head>

        <Part id="experience" title="Day job">
          {experience.map((job) => (
            <Line key={job.company} when={plain(job.period)}>
              <h4>
                {job.role}, {job.company}
              </h4>
              {job.lines.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </Line>
          ))}
        </Part>

        <Part id="awards" title="Recognition">
          {achievements.map((a, i) => (
            <Line key={a.title} when={achievements[i - 1]?.date === a.date ? <span className="sr-only">{a.date}</span> : a.date}>
              <h4>
                {plain(a.title)} <span className="soft">{plain(a.org)}</span>
              </h4>
              {a.body && <p>{a.body}</p>}
            </Line>
          ))}
        </Part>

        <Part id="education" title="Education">
          <Line when={plain(education.period)}>
            <h4>
              {education.degree} <span className="soft">{education.score}</span>
            </h4>
            <p>{education.school}, Bangalore</p>
          </Line>
          {schooling.map((s) => (
            <Line key={s.level} when={s.period ? plain(s.period) : s.level}>
              <h4>
                {s.school} <span className="soft">{s.score}</span>
              </h4>
              <p>
                {s.period ? `${s.level}, ` : ""}
                {s.board}
              </p>
            </Line>
          ))}
        </Part>

        <Part title="Beyond code">
          <Line when="Speaking">
            <h4>Toastmasters International</h4>
            <p>IGrow India Leaders Toastmasters, Presentation Mastery pathway</p>
          </Line>
        </Part>
      </div>
    </section>
  );
});

export const Skills = memo(function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title">
      <div className="wrap">
        <Head at="skills" id="skills-title" title="What I work with" />
        <dl className="tools">
          {skills.map((g) => (
            <div key={g.group}>
              <dt>{g.group.replace(" & ", " and ")}</dt>
              <dd>
                <ul>
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
          <div>
            <dt>Certifications</dt>
            <dd>
              <ul className="certs">
                {certifications.map((c) => (
                  <li key={c}>{plain(c)}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
});
