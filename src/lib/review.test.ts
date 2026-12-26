import assert from "node:assert/strict";
import { test } from "node:test";
import { DETECTIVE_CASES, EXPLORER_MISSIONS, isDetective, isExplorer } from "./awards.ts";
import { afterCase, due, WAIT } from "./review.ts";

test("a case with a wrong turn comes back after the wait, and leaves once it is solved cleanly", () => {
  let again = afterCase({}, "a", false, 1000);
  assert.deepEqual(due(again, 1000), []);
  assert.deepEqual(due(again, 1000 + WAIT), ["a"]);
  again = afterCase(again, "b", false, 500);
  assert.deepEqual(due(again, 1000 + WAIT), ["b", "a"]);
  again = afterCase(again, "a", true, 2000);
  assert.deepEqual(Object.keys(again), ["b"]);
  assert.deepEqual(afterCase({}, "c", true, 0), {});
});

test("certificates rest on fixed rules, so new content never takes one away", () => {
  const quiz = Object.fromEntries(EXPLORER_MISSIONS.map((slug) => [slug, 70]));
  assert.ok(isExplorer({ done: [], quiz, again: {} }));
  assert.ok(!isExplorer({ done: [], quiz: { ...quiz, [EXPLORER_MISSIONS[0]]: 69 }, again: {} }));
  const done = Array.from({ length: DETECTIVE_CASES }, (_, i) => `case/${i}`);
  assert.ok(isDetective({ done, quiz: {}, again: {} }));
  assert.ok(!isDetective({ done: [...done.slice(1), "lab/x"], quiz: {}, again: {} }));
  assert.equal(EXPLORER_MISSIONS.length, 5);
  assert.equal(DETECTIVE_CASES, 40);
});
