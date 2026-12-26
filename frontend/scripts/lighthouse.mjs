// Runs Lighthouse on this build and on the live site, and writes one table to the job summary.
// Only this build can fail the job, and only on the scores that don't swing with the runner's speed.
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";

const TARGETS = [
  ["this build", "http://127.0.0.1:4173/"],
  ["live, Vercel", "https://john-charles.vercel.app/"],
];
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
const FLOOR = { accessibility: 95, "best-practices": 90, seo: 90 };

const rows = [];
let failed = false;
for (const [name, url] of TARGETS)
  for (const form of ["mobile", "desktop"]) {
    const file = `lighthouse/${name.replace(/\W+/g, "-")}-${form}`;
    const args = ["--yes", "lighthouse@13", url, "--quiet", "--output=json", "--output=html", `--output-path=${file}`, "--chrome-flags=--headless=new"];
    if (form === "desktop") args.push("--preset=desktop");
    try {
      // The first run on a cold machine is slow, so this build gets three and keeps the middle one.
      const runs = Array.from({ length: name === "this build" ? 3 : 1 }, () => {
        execFileSync("npx", args, { stdio: ["ignore", "ignore", "inherit"] });
        return JSON.parse(readFileSync(`${file}.report.json`, "utf8"));
      }).sort((a, b) => a.categories.performance.score - b.categories.performance.score);
      const { categories, audits } = runs[runs.length >> 1];
      const scores = CATEGORIES.map((c) => Math.round(categories[c].score * 100));
      rows.push([name, form, ...scores, audits["largest-contentful-paint"].displayValue, audits["cumulative-layout-shift"].displayValue]);
      if (name === "this build") {
        // What to fix first, in the log.
        const shifts = (audits["layout-shifts"]?.details?.items || []).map((i) => `${i.score.toFixed(3)} ${i.node?.selector || ""}`);
        console.log(form, "| blocking time", audits["total-blocking-time"].displayValue, "| speed index", audits["speed-index"].displayValue, "| shifts", shifts);
        for (const a of Object.values(audits)) if (a.score !== null && a.score < 0.9) console.log("  ", a.score, a.id, a.displayValue || "");
      }
      if (name === "this build") for (const [c, min] of Object.entries(FLOOR)) if (scores[CATEGORIES.indexOf(c)] < min) failed = true;
    } catch (e) {
      rows.push([name, form, "could not run", "", "", "", "", ""]);
      if (name === "this build") failed = true;
    }
  }

const table = [["Site", "Device", "Performance", "Accessibility", "Best practices", "SEO", "LCP", "CLS"], Array(8).fill("---"), ...rows]
  .map((r) => `| ${r.join(" | ")} |`)
  .join("\n");
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Lighthouse\n\n${table}\n\nThis build: middle of three runs, served locally. Live site: one run. Treat performance as a rough figure.\n`);
process.exit(failed ? 1 : 0);
