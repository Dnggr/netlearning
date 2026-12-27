import assert from "node:assert/strict";
import { test } from "node:test";
import { finale } from "../content/finale.ts";
import { earnedAwards } from "./awardList.ts";
import { FINALE, hasFinale, lessonsLeft } from "./finale.ts";
import { grade, longestSentence } from "./readability.ts";

const p = (...done: string[]) => ({ done, quiz: {}, again: {} });

test("the finale opens with the last lesson, and not before", () => {
  assert.equal(hasFinale(p("a/1"), ["a/1", "a/2"]), false);
  assert.equal(lessonsLeft(p("a/1", "case/x"), ["a/1", "a/2"]), 1);
  assert.equal(hasFinale(p("a/1", "a/2"), ["a/1", "a/2"]), true);
  assert.equal(hasFinale(p(), []), false);
});

test("a lesson added later takes neither the finale nor its award away", () => {
  const later = p("a/1", "a/2", FINALE);
  assert.equal(hasFinale(later, ["a/1", "a/2", "a/3"]), true);
  const course = [{ slug: "a", lessons: [{ slug: "1" }, { slug: "2" }, { slug: "3" }] }];
  const labs = [{ slug: "x" }, { slug: "y", starter: true }];
  assert.ok(earnedAwards(later, course, labs).some((a) => a.name === "The whole course"));
  assert.ok(!earnedAwards(p("a/1", "a/2"), course, labs).some((a) => a.name === "The whole course"));
});

test("a ten-year-old can read the finale", () => {
  assert.deepEqual(Object.values(finale).filter((t) => grade(t) > 4 || longestSentence(t) > 20), []);
});
