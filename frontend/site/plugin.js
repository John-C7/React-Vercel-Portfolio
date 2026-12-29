// Build-time page setup: meta tags, structured data, robots.txt, sitemap, the no-JavaScript page
// and the words of the first screen.
import { achievements, featured, links, profile, proof, research } from "../src/data/content.js";
import { caseStudies } from "../src/data/caseStudies.js";
import { TRY } from "../src/places.js";

export const HOME = "https://john-charles.vercel.app/";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;

export function jsonLd() {
  const person = {
    "@type": "Person",
    "@id": `${HOME}#person`,
    name: profile.name,
    jobTitle: "Associate Engineer",
    worksFor: { "@type": "Organization", name: "IG Group" },
    alumniOf: "Dayananda Sagar Academy of Technology and Management",
    address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" },
    url: HOME,
    image: `${HOME}og.png`,
    knowsAbout: ["Handwriting recognition", "OCR", "Machine learning", "Java", "Python", "Model Context Protocol"],
    sameAs: [links.github, links.linkedin, links.notebook],
  };
  const papers = research.map((r) => ({
    "@type": "ScholarlyArticle",
    headline: r.title,
    datePublished: r.isoDate,
    isPartOf: r.venue,
    url: r.links[0].href,
    author: r.authors.split(", ").map((name) => (name === profile.name ? { "@id": person["@id"] } : { "@type": "Person", name })),
  }));
  const code = caseStudies
    .filter((c) => c.visibility === "public")
    .map((c) => ({
      "@type": "SoftwareSourceCode",
      name: c.title,
      description: c.tagline,
      codeRepository: c.links.find((l) => l.kind === "github").href,
      author: { "@id": person["@id"] },
    }));
  // "<" is escaped so no string in the data can close the script tag.
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [person, ...papers, ...code] }).replace(/</g, "\\u003c");
}

export function noscript() {
  return `<noscript>
      <style>#root { display: none }</style>
      <main style="max-width:720px;margin:0 auto;padding:24px;font-family:system-ui;line-height:1.6">
        <h1>${esc(profile.name)}</h1>
        <p>${esc(profile.summary)}</p>
        <h2>Systems</h2>
        ${list(featured.map((f) => `<b>${esc(f.title)}</b>${f.visibility === "private" ? " (private)" : ""}: ${esc(f.summary)}${f.links.map((l) => ` ${link(l.href, l.label)}`).join("")}`))}
        <h2>Research</h2>
        ${list(research.map((r) => `${link(r.links[0].href, r.title)}, ${esc(r.venue)}, ${esc(r.date)}`))}
        <h2>Awards</h2>
        ${list(achievements.map((a) => `${esc(a.title)}, ${esc(a.org)} (${esc(a.date)})`))}
        <p>${link(links.github, "GitHub")} · ${link(links.linkedin, "LinkedIn")} · ${link(`mailto:${profile.email}`, "Email")}</p>
      </main>
    </noscript>`;
}

/**
 * The top of the page as plain HTML, so the name, the first sentence, the ways on from there and the
 * terminal's frame stand in their places before the script runs. The icons are empty until then, at their
 * full size. The script then takes these elements over: keep them in step with Header.jsx, Hero.jsx and Terminal.jsx.
 */
export function shell() {
  const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"></svg>';
  const button = (href, text, more = "") => `<a class="btn${more}" href="${esc(href)}">${text}</a>`;
  const btns = [button("#work", "See my projects", " btn-go"), button("#contact", "Get in touch"), profile.resumeUrl ? button(profile.resumeUrl, "Résumé") : ""].join("");
  const meta = [`${icon} ${esc(profile.location)}`, `<a href="${links.github}">${icon} GitHub</a>`, `<a href="${links.linkedin}">${icon} LinkedIn</a>`];
  const copy = [
    `<p class="status">${esc(profile.status)}</p>`,
    `<h1><span>${esc(profile.shortName)}</span> <span class="jt">JT.</span></h1>`,
    `<p class="roles"><span aria-hidden="true">~/</span> ${esc(profile.roles.slice(1).join(", "))}</p>`,
    `<p class="lead">I build <strong>systems end to end</strong> and research <strong>handwriting recognition</strong>: a home inventory with git as its database, a finance tracker that never leaves localhost, and a model that reads handwriting on a laptop CPU.</p>`,
    `<div class="btns">${btns}</div>`,
    list(meta).replace("<ul>", '<ul class="meta">'),
  ].join("");
  const terminal = `<div class="win terminal"><div class="win-bar"><p class="win-path"><span>~/john-charles</span> <b aria-hidden="true">zsh</b></p></div><div class="term-body"></div><div class="term-chips">${TRY.map((t) => `<button class="term-chip">${t}</button>`).join("")}</div></div>`;
  const figures = list(proof.map((p) => `<b>${esc(p.value)}</b><span>${esc(p.label)}</span>${p.caseId ? `<button class="more">How ${icon}</button>` : ""}`)).replace("<ul>", '<ul class="proof">');
  const brand = `<a href="#top" class="brand"><i class="mark" aria-hidden="true">JC</i><span>${esc(profile.shortName)}</span></a>`;
  return `<a class="skip-link" href="#main">Skip to content</a><header class="bar"><div class="wrap bar-in">${brand}</div></header><main id="main" tabindex="-1"><section class="hero" id="top" aria-label="Introduction"><div class="lit" aria-hidden="true"></div><div class="wrap"><div class="hero-in"><div class="hero-copy">${copy}</div>${terminal}</div>${figures}</div></section></main>`;
}

export const robots = `User-agent: *\nAllow: /\n\nSitemap: ${HOME}sitemap.xml\n`;
export const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${HOME}</loc></url>\n</urlset>\n`;

export function sitePlugin() {
  return {
    name: "site",
    transformIndexHtml: {
      order: "pre",
      handler: (html) =>
        html
          .replaceAll("__SITE__", HOME)
          .replace("__JSON_LD__", () => `<script type="application/ld+json">${jsonLd()}</script>`)
          .replace("__NOSCRIPT__", () => noscript())
          .replace("__SHELL__", () => shell()),
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap });
    },
  };
}
