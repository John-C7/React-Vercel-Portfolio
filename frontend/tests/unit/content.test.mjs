// Keeps the site honest: what it links to, what it calls private, and where its numbers come from.
import test from "node:test";
import assert from "node:assert/strict";
import * as content from "../../src/data/content.js";
import { caseStudies, findCase } from "../../src/data/caseStudies.js";

// Repositories of mine that are public. A link to any other one would be a dead end for a visitor.
const PUBLIC_REPOS = [
  "home-inventory-agent", "Document-Digitization-OCR-LLM", "TechTonic-2B", "ECE-Hackathon", "Hackathon-Dashboard", "Web-Tutor",
  "Automated-Attendance", "Multiplayer-React-Game-1", "EV-Charging-Stations", "grama-yojane-suchana",
];

test("every link to one of my repositories is to a public one", () => {
  const repos = [...JSON.stringify([content, caseStudies]).matchAll(/github\.com\/John-C7\/([\w.-]+)/gi)].map((m) => m[1]);
  assert.ok(repos.length > 0);
  for (const repo of repos) assert.ok(PUBLIC_REPOS.includes(repo), repo);
});

test("private work has no code link, public work has one", () => {
  for (const item of [...content.featured, ...caseStudies]) {
    const code = item.links.some((l) => l.kind === "github");
    assert.equal(code, item.visibility === "public", item.id);
  }
  for (const item of content.drawingBoard) assert.ok(item.status, item.title);
});

test("every flagship has a case study with the same visibility and links", () => {
  assert.deepEqual(content.featured.map((f) => f.id), caseStudies.map((c) => c.id));
  for (const f of content.featured) {
    const c = caseStudies.find((x) => x.id === f.id);
    assert.equal(c.visibility, f.visibility);
    assert.deepEqual(c.links, f.links);
  }
});

test("every number says what it was measured on and where it comes from", () => {
  for (const c of caseStudies) for (const m of c.metrics) assert.ok(m.value && m.label && m.on && m.source, `${c.id}: ${m.label}`);
  for (const p of content.proof) if (p.caseId) assert.ok(findCase(p.caseId), p.caseId);
});

test("diagrams are complete: known nodes, inside the drawing, no overlaps, all connected", () => {
  for (const { id, diagram } of caseStudies) {
    const nodes = Object.fromEntries(diagram.nodes.map((n) => [n.id, n]));
    assert.equal(Object.keys(nodes).length, diagram.nodes.length, `${id}: duplicate node id`);
    for (const n of diagram.nodes) {
      assert.ok(n.detail, `${id}/${n.id} has no detail`);
      assert.ok(n.row < diagram.rows && n.x - n.w / 2 >= 0 && n.x + n.w / 2 <= 1, `${id}/${n.id} is outside the drawing`);
      for (const m of diagram.nodes)
        if (m !== n && m.row === n.row) assert.ok(Math.abs(m.x - n.x) >= (m.w + n.w) / 2, `${id}: ${n.id} overlaps ${m.id}`);
      assert.ok(diagram.edges.some((e) => e[0] === n.id || e[1] === n.id), `${id}/${n.id} is not connected`);
    }
    for (const [a, b] of diagram.edges) assert.ok(nodes[a] && nodes[b], `${id}: ${a} to ${b}`);
  }
});

test("external links are https", () => {
  for (const [, url] of JSON.stringify([content, caseStudies]).matchAll(/"href":"([^"]+)"/g)) assert.match(url, /^https:\/\//);
});
