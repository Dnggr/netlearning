import assert from "node:assert/strict";
import { test } from "node:test";
import { grade, longestSentence } from "../lib/readability.ts";
import { module25 } from "./module25.ts";
import { module26 } from "./module26.ts";
import { module27 } from "./module27.ts";
import { module28 } from "./module28.ts";
import { module29 } from "./module29.ts";
import { module30 } from "./module30.ts";
import { module31 } from "./module31.ts";
import { module32 } from "./module32.ts";
import { module36 } from "./module36.ts";
import { story } from "./story.ts";
import { kindOf, labelOf } from "./tracks.ts";

const missions = [module25, module26, module27, module28, module29, module30, module31, module32, module36];

test("every Explorers lesson has a start and an end to its story, and no story is left over", () => {
  assert.deepEqual(Object.keys(story), missions.map((m) => m.slug));
  for (const m of missions) assert.deepEqual(Object.keys(story[m.slug].lessons), m.lessons.map((l) => l.slug));
  assert.deepEqual(missions.map((m) => labelOf(m.slug, 99)), missions.map((_, i) => `Mission ${i + 1}`));
  assert.deepEqual([...missions.map((m) => kindOf(m.slug)), kindOf("the-layers")], [...missions.map(() => "mission"), "module"]);
  assert.equal(new Set(Object.values(story).map((s) => s.place)).size, missions.length);
});

test("a ten-year-old can read the story", () => {
  const all = Object.values(story).flatMap((s) => [s.arrive, s.leave, ...Object.values(s.lessons).flat()]);
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(all.filter((t) => grade(t) > 4 || longestSentence(t) > 20), []);
});

test("the start of a story does not give away the answer to the quick check", () => {
  const told = missions.flatMap((m) => m.lessons.filter((l) => story[m.slug].lessons[l.slug][0].toLowerCase().includes(l.check.options[l.check.answer].toLowerCase())).map((l) => l.slug));
  assert.deepEqual(told, []);
});
