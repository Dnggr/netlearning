import assert from "node:assert/strict";
import { test } from "node:test";
import { awards, earnedAwards } from "./awardList.ts";

const course = [
  { slug: "security-basics", lessons: [{ slug: "a" }, { slug: "b" }] },
  { slug: "other", lessons: [{ slug: "c" }, { slug: "d" }] },
];
const names = (done: string[], quiz: Record<string, number> = {}) => earnedAwards({ done, quiz, again: {} }, course, [{ slug: "one" }, { slug: "two", starter: true }, { slug: "three", warmup: true }]).map((a) => a.name);

test("nothing done earns nothing", () => {
  assert.deepEqual(names([]), []);
  assert.equal(new Set(awards.map((a) => a.name)).size, awards.length);
});

test("each award comes at the moment its rule is met", () => {
  assert.deepEqual(names(["other/c"]), ["First packet"]);
  assert.deepEqual(names(["security-basics/a", "security-basics/b"]), ["First packet", "Halfway there", "Hard target"]);
  assert.ok(names(["security-basics/a", "security-basics/b", "other/c", "other/d"]).includes("The whole course"));
  assert.deepEqual(names([], { exam: 100 }), ["Under pressure"]);
  assert.deepEqual(names([], { other: 100 }), ["Full marks"]);
  assert.deepEqual(names(["lab/one"]), ["Lab builder"]);
  assert.deepEqual(names(["lab/two"]), ["Plugged in"]);
  assert.deepEqual(names([1, 2, 3, 4, 5].map((n) => `activity/${n}`)), []);
  assert.deepEqual(names([1, 2, 3, 4, 5, 6].map((n) => `activity/${n}`)), ["Hands on"]);
});
