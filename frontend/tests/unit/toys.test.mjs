import test from "node:test";
import assert from "node:assert/strict";
import * as vote from "../../src/toys/vote.js";
import * as locate from "../../src/toys/locate.js";
import * as gate from "../../src/toys/gate.js";

test("vote: agreement wins, a real word beats a slip, and silence can win", () => {
  const both = vote.count(0, ["right", "right"]);
  assert.equal(both.word, "meet");
  assert.equal(both.flagged, false);
  const split = vote.count(6, ["right", "slip"]);
  assert.equal(split.word, "library");
  assert.ok(split.confidence < both.confidence);
  assert.equal(vote.count(0, ["slip", "right"]).word, "meet");
  assert.equal(vote.count(0, ["nothing", "nothing"]).word, "");
});

test("vote: only flagged words may go to the LLM, and never a number or a name", () => {
  for (let col = 0; col < vote.LINE.length; col++)
    for (const a of vote.READINGS)
      for (const b of vote.READINGS) {
        const r = vote.count(col, [a, b]);
        assert.ok(r.confidence > 0 && r.confidence <= 1);
        assert.equal(r.llm, r.flagged && !r.locked);
        if (vote.isProtected(r.word)) assert.equal(r.llm, false);
      }
  assert.equal(vote.count(3, ["right", "slip"]).flagged, true);
  assert.equal(vote.count(3, ["right", "slip"]).llm, false);
  assert.equal(vote.count(6, ["right", "slip"]).llm, true);
});

test("vote: tapping goes round three readings and touches one cell", () => {
  let s = vote.start();
  const before = structuredClone(s);
  for (let i = 0; i < 3; i++) s = vote.cycle(s, 2, 1);
  assert.deepEqual(s, before);
  assert.deepEqual(
    vote.cycle(s, 2, 1).map((p, i) => (i === 2 ? null : p)),
    before.map((p, i) => (i === 2 ? null : p)),
  );
});

const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
test("locate: a miss lowers one place and raises every other", () => {
  const log = locate.notThere(locate.start(), "desk");
  const [a, b] = [locate.chances([]), locate.chances(log)];
  assert.ok(Math.abs(total(b) - 1) < 1e-9);
  for (const p of locate.PLACES) assert.ok(p.id === "desk" ? b.desk < a.desk && b.desk > 0 : b[p.id] > a[p.id], p.id);
});

test("locate: undo adds a line and brings the numbers back exactly", () => {
  const one = locate.notThere(locate.start(), "desk");
  const two = locate.notThere(one, "sofa");
  const back = locate.undo(two);
  assert.equal(back.length, 3);
  assert.equal(back.at(-1).type, "retract");
  assert.deepEqual(locate.chances(back), locate.chances(one));
  assert.deepEqual(locate.chances(locate.undo(back)), locate.chances([]));
  const empty = locate.undo(locate.undo(back));
  assert.equal(empty.length, 4, "nothing left to take back");
});

test("locate: found ends the search, percentages add up to 100, and entry ids are unique", () => {
  let log = locate.start();
  for (const p of ["desk", "desk", "sofa", "bag", "coat", "shelf"]) {
    log = locate.notThere(log, p);
    assert.equal(total(locate.percents(log)), 100);
  }
  log = locate.found(log, "counter");
  assert.equal(locate.percents(log).counter, 100);
  assert.equal(locate.notThere(log, "desk"), log);
  assert.equal(new Set(log.map((e) => e.id)).size, log.length);
});

test("gate: another website stops at the host check and leaves nothing behind", () => {
  const s = gate.send(gate.start(), "foreign");
  assert.deepEqual(s.steps, [["host", "stop"]]);
  assert.equal(s.rows, gate.ROWS);
  assert.deepEqual(s.audit, []);
});

test("gate: a delete waits, a token works once, and undo brings the rows back", () => {
  const asked = gate.send(gate.start(), "delete");
  assert.equal(asked.rows, gate.ROWS);
  assert.equal(asked.end, "waiting");
  const done = gate.confirm(asked);
  assert.equal(done.rows, 0);
  const again = gate.confirm(done);
  assert.match(again.message, /already been used/);
  assert.equal(again.audit.length, done.audit.length);
  const back = gate.undo(again);
  assert.equal(back.rows, gate.ROWS);
  assert.equal(gate.undo(back), back);
  assert.equal(gate.confirm(gate.start()).rows, gate.ROWS, "no token, no write");
});

test("gate: a read passes without touching the ledger, and is logged", () => {
  const s = gate.send(gate.start(), "read");
  assert.equal(s.rows, gate.ROWS);
  assert.equal(s.audit.length, 1);
  assert.equal(s.token, null);
});
