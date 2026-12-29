import test from "node:test";
import assert from "node:assert/strict";
import { DEMOS, TRY } from "../../src/places.js";
import { commonPrefix, completions, runCommand } from "../../src/hooks/commands.js";

const text = (r) => r.out.map((l) => l.map((s) => s[1]).join("")).join("\n");

test("case-study opens by id, alias and prefix", () => {
  for (const [typed, id] of [["lastseen", "lastseen"], ["OCR", "ocr-llm"], ["finance", "financial-tracker"], ["hand", "ocr-llm"]])
    assert.deepEqual(runCommand(`case-study ${typed}`).action, { type: "case", id });
});

test("an unknown or missing name lists the choices and does nothing", () => {
  for (const cmd of ["case-study nope", "case-study", "architecture"]) {
    const r = runCommand(cmd);
    assert.equal(r.action, undefined);
    assert.match(text(r), /lastseen/);
  }
});

test("projects --filter filters, and rejects what it doesn't know", () => {
  assert.deepEqual(runCommand("projects --filter ai").action, { type: "filter", key: "ai" });
  assert.deepEqual(runCommand("projects --filter=web").action, { type: "filter", key: "web" });
  assert.equal(runCommand("projects --filter cobol").action, undefined);
  assert.equal(runCommand("projects please").action, undefined);
});

test("projects lists the finished work, and what is still being built", () => {
  assert.match(text(runCommand("projects")), /flagships[^]*hackathon podiums[^]*still being built\n  proofgate/);
});

test("theme takes an optional value", () => {
  assert.deepEqual(runCommand("theme").action, { type: "theme", value: undefined });
  assert.deepEqual(runCommand("theme light").action, { type: "theme", value: "light" });
  assert.equal(runCommand("theme pink").action, undefined);
});

test("every command in help runs", () => {
  for (const line of text(runCommand("help")).split("\n").slice(0, -1)) {
    const cmd = line.split(" ")[0];
    assert.doesNotMatch(text(runCommand(cmd)), /command not found/, cmd);
  }
});

test("completion covers commands and their arguments", () => {
  assert.deepEqual(completions("case-study l"), ["case-study lastseen"]);
  assert.deepEqual(completions("projects --f").length, 3);
  assert.equal(commonPrefix(completions("projects ")), "projects --filter ");
  assert.deepEqual(completions("zzz"), []);
  assert.equal(commonPrefix([]), "");
});

test("each running window has a command that starts it, and only the keys are lost", () => {
  for (const d of DEMOS) assert.deepEqual(runCommand(d.cmd).action, { type: "demo", id: d.id });
  assert.deepEqual(runCommand("lastseen").action, { type: "demo", id: "lastseen" });
  assert.equal(runCommand("lastseen wallet").action, undefined);
  for (const cmd of TRY) assert.ok(runCommand(cmd).action, cmd);
  assert.deepEqual(completions("last"), ["lastseen keys"]);
});
