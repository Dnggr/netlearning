import assert from "node:assert/strict";
import { test } from "node:test";
import { grade, longestSentence } from "../lib/readability.ts";
import { cases } from "./cases.ts";
import { caseScenes, props, rooms } from "./caseScenes.ts";

test("every case has a scene with a thing for each clue", () => {
  assert.deepEqual(Object.keys(caseScenes).sort(), cases.map((c) => c.slug).sort());
  for (const c of cases) {
    const [, things] = caseScenes[c.slug];
    assert.equal(things.length, c.clues.length, c.slug);
    assert.equal(new Set(things).size, things.length, `${c.slug} shows the same thing twice`);
  }
});

test("every room and every thing is used", () => {
  const all = Object.values(caseScenes);
  assert.deepEqual(rooms.filter((r) => !all.some(([room]) => room === r)), []);
  assert.deepEqual(props.filter((p) => !all.some(([, things]) => things.includes(p))), []);
});

test("a ten-year-old can read what the people say", () => {
  const says = Object.values(caseScenes).map(([, , , thanks]) => thanks);
  assert.equal(new Set(says).size, says.length);
  assert.deepEqual(says.filter((t) => grade(t) > 4 || longestSentence(t) > 20), []);
});
