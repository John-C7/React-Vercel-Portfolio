// The terminal's commands as plain functions: no React and no DOM, so they can be tested in Node.
// A command returns { out, action }. `out` is a list of lines, each a list of [className, text]
// segments (classes map to terminal colours in CSS). `action` is what the page should do next.
import { drawingBoard, education, featured, hackathonWins, links, profile, projectFilters, projects, research, resumes, schooling, skills } from "../data/content.js";
import { caseStudies, findCase } from "../data/caseStudies.js";
import { DEMOS, pathOf } from "../places.js";

const k = (t) => ["k", t];
const o = (t) => ["o", t];
const g = (t) => ["g", t];
const y = (t) => ["y", t];
const c = (t) => ["c", t];
const pad = (t, n) => t.padEnd(n, " ");

const FILTERS = projectFilters.filter((f) => f.key !== "all").map((f) => f.key);
const CASE_IDS = caseStudies.map((x) => x.id);

const HELP = [
  ...DEMOS.map((d) => [d.cmd, d.what]),
  ["about", "who I am"],
  ["projects [--filter x]", `list the work (${FILTERS.join(", ")})`],
  ["case-study <name>", "open a flagship's case study"],
  ["architecture <name>", "print its layers right here"],
  ["papers", "published research"],
  ["stack", "what I work with"],
  ["education", "degree and schooling"],
  ["awards", "hackathons and awards"],
  ["contact", "get in touch"],
  ["theme [dark|light]", "switch the theme"],
  ["github", "open GitHub"],
  ["history", "commands you've run"],
  ["clear", "clear the screen"],
];

const NAMES = [
  ...DEMOS.map((d) => d.cmd), "help", "about", "projects", "case-study", "architecture", "papers", "stack", "education", "awards",
  "download", "contact", "theme", "github", "history", "clear", "whoami", "sudo hire-me",
];

const ALIAS = {
  ls: "help", "?": "help", whoami: "about", work: "projects", "case": "case-study", cs: "case-study", open: "case-study",
  vote: "read", keys: "lastseen", proofgate: "merge", arch: "architecture", research: "papers", skills: "stack", edu: "education", email: "contact", resume: "download", "hire-me": "sudo hire-me",
};

/** Everything `input` could complete to, as whole command lines. */
export function completions(input) {
  const q = input.trimStart().toLowerCase();
  const args = {
    "case-study ": CASE_IDS,
    "architecture ": CASE_IDS,
    "projects ": FILTERS.map((f) => `--filter ${f}`),
    "theme ": ["dark", "light"],
    ...(resumes.length ? { "download ": resumes.map((r) => r.key) } : {}),
  };
  for (const [head, values] of Object.entries(args)) {
    if (q.startsWith(head)) return values.map((v) => head + v).filter((v) => v.startsWith(q));
  }
  return NAMES.filter((n) => n.startsWith(q));
}

/** The longest text all `hits` share. */
export function commonPrefix(hits) {
  let common = hits[0] || "";
  for (const h of hits) while (!h.startsWith(common)) common = common.slice(0, -1);
  return common;
}

const caseList = () => caseStudies.map((x) => [k(pad(x.id, 20)), o(x.tagline)]);

function unknownCase(name, verb) {
  return { out: [[y("! "), o(name ? `no case study called "${name}". Try one of:` : `${verb} needs a name:`)], ...caseList()] };
}

/** A case study's diagram as text, one line per layer. */
function architecture(study) {
  const { nodes, rows } = study.diagram;
  const out = [[c(study.title)]];
  for (let r = 0; r < rows; r++) {
    if (r) out.push([o("  ↓")]);
    const layer = nodes.filter((n) => n.row === r);
    out.push([o("  "), ...layer.flatMap((n, i) => [...(i ? [o("  ·  ")] : []), [n.tone ? "g" : "k", n.title]])]);
  }
  out.push([o("open the drawing with "), k(`case-study ${study.id}`)]);
  return out;
}

function listProjects(rest) {
  const m = rest.match(/^(?:--filter|-f)(?:[ =](.*))?$/);
  if (rest && !m) return { out: [[y("! "), o("usage: "), k("projects --filter "), o(FILTERS.join(" | "))]] };
  const want = m?.[1]?.trim();
  if (m && !FILTERS.includes(want)) return { out: [[y("! "), o("filters: "), k(FILTERS.join(", "))]] };
  if (want) {
    const hits = projects.filter((p) => p.tags.includes(want));
    return { out: hits.map((p) => [k(pad(p.title, 24)), o(p.stack.join(", "))]), action: { type: "filter", key: want } };
  }
  return {
    out: [
      [c("flagships")],
      ...featured.map((f) => [k(`  ${pad(f.id, 20)}`), o(f.visibility === "private" ? "private, case study only" : "public repo")]),
      [c("hackathon podiums")],
      ...hackathonWins.map((f) => [k(`  ${pad(f.title, 20)}`), o(f.kicker.replace(/^\W+/, ""))]),
      [c("on the drawing board")],
      ...drawingBoard.map((d) => [k(`  ${pad(d.title, 20)}`), o(d.status)]),
      [o("read more with "), k("case-study <name>")],
    ],
    action: { type: "scroll", id: "work" },
  };
}

export function runCommand(raw, { history = [] } = {}) {
  const line = raw.trim().replace(/\s+/g, " ");
  const lower = line.toLowerCase();
  if (!lower) return { out: [] };
  const [first, ...tail] = lower.split(" ");
  const rest = tail.join(" ");
  const name = lower === "sudo hire-me" ? lower : ALIAS[first] || first;

  const demo = DEMOS.find((d) => d.cmd.split(" ")[0] === name);
  if (demo) {
    const about = demo.cmd.split(" ")[1];
    if (about && rest && rest !== about) return { out: [[y("! "), o(`only the ${about} are lost here. Try `), k(demo.cmd)]] };
    return { out: [[g("→ "), o(`running in ${pathOf(`work-${demo.id}`)}`)]], action: { type: "demo", id: demo.id } };
  }

  switch (name) {
    case "help":
      return { out: [...HELP.map(([cmd, what]) => [k(pad(cmd, 23)), o(what)]), [o("Tab completes, ↑ and ↓ recall")]] };
    case "about":
      return { out: [[o(profile.summary)]] };
    case "projects":
      return listProjects(rest);
    case "case-study": {
      const study = findCase(rest);
      if (!study) return unknownCase(rest, "case-study");
      return { out: [[g("→ "), o(`opening ${study.title}`)]], action: { type: "case", id: study.id } };
    }
    case "architecture": {
      const study = findCase(rest);
      return study ? { out: architecture(study) } : unknownCase(rest, "architecture");
    }
    case "papers":
      return {
        out: research.flatMap((r) => [[k(r.date), o(`  ${r.title}`)], [o(`  ${r.venue}`)]]),
        action: { type: "scroll", id: "research" },
      };
    case "stack":
      return { out: skills.flatMap((s) => [[k(s.group)], [o(`  ${s.items.join(", ")}`)]]), action: { type: "scroll", id: "skills" } };
    case "education":
      return {
        out: [
          [k("B.E. CSE  "), o(`${education.school} · ${education.period} · ${education.score}`)],
          ...schooling.map((s) => [k(pad(s.level, 10)), o(`${s.school} · ${s.score}`)]),
        ],
        action: { type: "scroll", id: "education" },
      };
    case "awards":
      return { out: [[o("2nd Place, TechTonic 2024, and 1st Place, Hack-A-League 2024")]], action: { type: "scroll", id: "awards" } };
    case "download": {
      if (!resumes.length) return { out: [[y("! "), o("no résumé PDF is published yet. Write to "), k(profile.email)]] };
      const r = rest && rest !== "resume" ? resumes.find((x) => x.key === rest) : resumes[0];
      if (!r) return { out: [[o("try "), k(resumes.map((x) => `download ${x.key}`).join(" or "))]] };
      return { out: [[g("↓ "), o(`downloading ${r.file}`)]], action: { type: "download", href: r.href, file: r.file } };
    }
    case "contact":
      return { out: [[o(profile.email)]], action: { type: "scroll", id: "contact" } };
    case "github":
      return { out: [[g("→ "), o(links.github)]], action: { type: "open", href: links.github } };
    case "theme":
      if (rest && rest !== "dark" && rest !== "light") return { out: [[y("! "), o("usage: "), k("theme [dark|light]")]] };
      return { out: [[g("ok "), o(rest ? `theme set to ${rest}` : "theme toggled")]], action: { type: "theme", value: rest || undefined } };
    case "history":
      return { out: history.map((h, i) => [k(String(i + 1).padStart(4, " ")), o(`  ${h}`)]) };
    case "clear":
      return { out: [], action: { type: "clear" } };
    case "sudo hire-me":
      return { out: [[g("ok "), o("permission granted, opening contact")]], action: { type: "scroll", id: "contact" } };
    default: {
      const near = NAMES.find((n) => n.startsWith(first.slice(0, 3)));
      return { out: [[o(`command not found: ${first}. Try `), k(near || "help")]] };
    }
  }
}
