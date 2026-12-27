import { memo } from "react";
import { achievements, certifications, education, experience, profile, schooling, skills } from "../data/content";
import { plain } from "./Shared";

// "Associate Engineer, handwriting OCR researcher, systems builder"
const roles = profile.roles.map((r, i) => (i ? r.replace(/\b[A-Z](?=[a-z])/g, (c) => c.toLowerCase()) : r)).join(", ");

export const Record = memo(function Record() {
  return (
    <section className="band" id="record" aria-labelledby="record-title">
      <div className="wrap">
        <div className="head" id="about">
          <h2 id="record-title">Record</h2>
          <div>
            <p className="roles">{roles}</p>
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
        </div>

        <div className="record-row" id="experience">
          <h3>By day</h3>
          <ol>
            {experience.map((job) => (
              <li key={job.company}>
                <p className="when">{plain(job.period)}</p>
                <div>
                  <h4>
                    {job.role}, {job.company}
                  </h4>
                  {job.lines.map((l) => (
                    <p key={l}>{l}</p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="record-row" id="awards">
          <h3>Awards and events</h3>
          <ol className="timeline">
            {achievements.map((a, i) => (
              <li key={a.title} className={a.tier}>
                <p className="when">{achievements[i - 1]?.date === a.date ? <span className="sr-only">{a.date}</span> : a.date}</p>
                <div>
                  <h4>{plain(a.title)}</h4>
                  <p className="org">{plain(a.org)}</p>
                  {a.body && <p>{a.body}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="record-row" id="education">
          <h3>Education</h3>
          <ol>
            <li>
              <p className="when">{plain(education.period)}</p>
              <div>
                <h4>{education.degree}</h4>
                <p>{education.school}, Bangalore</p>
                <p>{education.score}</p>
              </div>
            </li>
            {schooling.map((s) => (
              <li key={s.level}>
                <p className="when">{s.period ? plain(s.period) : s.level}</p>
                <div>
                  <h4>{s.school}</h4>
                  <p>
                    {s.period ? `${s.level}, ` : ""}
                    {s.board}
                  </p>
                  <p>{s.score}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="record-row">
          <h3>Beyond code</h3>
          <ol>
            <li>
              <p className="when">Speaking</p>
              <div>
                <h4>Toastmasters International</h4>
                <p>IGrow India Leaders Toastmasters, Presentation Mastery pathway</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
});

export const Skills = memo(function Skills() {
  return (
    <section className="band band-grey" id="skills" aria-labelledby="skills-title">
      <div className="wrap">
        <div className="head">
          <h2 id="skills-title">What I work with</h2>
        </div>
        <div className="skills">
          {skills.map((g) => (
            <div key={g.group}>
              <h3>{g.group.replace(" & ", " and ")}</h3>
              <ul>
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="certs">
          <h3>Certifications</h3>
          <ul>
            {certifications.map((c) => (
              <li key={c}>{plain(c)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
});
