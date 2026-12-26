import assert from "node:assert/strict";
import { test } from "node:test";
import type { Progress } from "./progress.ts";
import { grade, longestSentence } from "./readability.ts";
import { city, isDone, pickJob, readToday, says, skyAt, type Things, turnFor } from "./today.ts";

const lessons = ["a/1", "a/2", "b/1", "b/2"].map((id) => ({ id, title: id, href: `/learn/${id}`, minutes: 5 }));
const things = (next?: string): Things => ({
  next,
  lessons,
  modules: [
    { slug: "a", title: "A", lessons: ["a/1", "a/2"] },
    { slug: "b", title: "B", lessons: ["b/1", "b/2"] },
  ],
  cases: [
    { slug: "hard", title: "H", lesson: "a/1", hard: true },
    { slug: "easy", title: "E", lesson: "a/1", hard: false },
    { slug: "later", title: "L", lesson: "b/2", hard: false },
  ],
  activities: [{ slug: "make", title: "M", lesson: "a/1", time: "10 minutes" }],
});
const at = (done: string[], more: Partial<Progress> = {}): Progress => ({ done, quiz: {}, again: {}, ...more });
const id = (p: Progress, turn: number, next?: string, skip: string[] = [], now = 1000) => pickJob(things(next), p, now, turn, skip)?.id;

test("a new learner gets the first lesson on every turn, as nothing else is open yet", () => {
  for (let turn = 0; turn < 6; turn++) assert.equal(id(at([]), turn, "a/1"), "a/1");
});

test("jobs take turns, and a case or activity waits for its lesson", () => {
  const p = at(["a/1"]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((turn) => id(p, turn, "a/2")), ["a/2", "a/2", "case/easy", "a/2", "a/2", "activity/make", "a/2"]);
  assert.equal(id(at(["a/1", "case/easy"]), 2, "a/2"), "case/hard");
});

test("a case that is due comes first, then the quiz of the mission just finished", () => {
  const p = at(["a/1", "a/2", "case/easy"], { again: { easy: 900 } });
  assert.equal(id(p, 0, "b/1"), "case/easy");
  assert.equal(pickJob(things("b/1"), p, 1000, 0, [])?.kind, "review");
  assert.equal(id(p, 0, "b/1", ["case/easy"]), "quiz/a");
  assert.equal(id({ ...p, quiz: { a: 70 } }, 0, "b/1", ["case/easy"]), "b/1");
  assert.equal(id(at(["a/1", "a/2"], { again: { easy: 5000 } }), 0, "b/1"), "quiz/a");
});

test("skipped jobs are not offered, and there is an end", () => {
  assert.equal(id(at(["a/1"]), 0, "a/2", ["a/2"]), "case/easy");
  assert.equal(id(at(["a/1"]), 0, undefined, ["case/easy", "case/hard", "activity/make"]), undefined);
});

test("a job is done when it was done since it was taken on", () => {
  assert.ok(isDone("a/1", 0, at(["a/1"])));
  assert.ok(!isDone("quiz/a", 0, at([], { quiz: { a: 69 } })));
  const old = (again: Progress["again"]) => at(["case/easy"], { again });
  assert.ok(!isDone("case/easy", 1000, old({ easy: 900 })));
  assert.ok(isDone("case/easy", 1000, old({ easy: 9000 })));
  assert.ok(isDone("case/easy", 1000, old({})));
});

test("the turn moves on only after a finished day", () => {
  const today = { day: "mon", id: "a/1", at: 0, turn: 3, skip: [], seen: false };
  assert.equal(turnFor(at([]), "mon"), 0);
  assert.equal(turnFor(at(["a/1"], { today }), "mon"), 3);
  assert.equal(turnFor(at(["a/1"], { today }), "tue"), 4);
  assert.equal(turnFor(at([], { today }), "tue"), 3);
});

test("a broken record is dropped and a good one is kept", () => {
  assert.equal(readToday({ day: 1 }), undefined);
  assert.equal(readToday({ day: "mon", id: "x", at: 1, turn: -1 }), undefined);
  assert.deepEqual(readToday({ day: "mon", id: "x", at: 1, turn: 2, skip: ["a", 3], extra: 1 }), { day: "mon", id: "x", at: 1, turn: 2, skip: ["a"], seen: false });
});

test("the city has one window for each thing, and each lights up once", () => {
  for (const n of [1, 61, 122, 164, 183]) {
    const { spots } = city(n);
    assert.equal(spots.length, n);
    assert.deepEqual(spots.map((s) => s.order).sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i));
    assert.equal(new Set(spots.map((s) => `${s.x},${s.y}`)).size, n);
  }
});

test("the sky follows the clock, and Ping is easy to read", () => {
  assert.deepEqual([3, 7, 12, 18, 22].map(skyAt), ["night", "dawn", "day", "dusk", "night"]);
  for (const text of Object.values(says).flat()) assert.ok(longestSentence(text) <= 20 && grade(text) <= 4, text);
});
