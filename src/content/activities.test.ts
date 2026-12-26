import assert from "node:assert/strict";
import { test } from "node:test";
import { grade, longestSentence } from "../lib/readability.ts";
import { activities } from "./activities.ts";
import { activityScenes } from "./activityScenes.ts";
import { module25 } from "./module25.ts";
import { module26 } from "./module26.ts";
import { module27 } from "./module27.ts";
import { module28 } from "./module28.ts";
import { module29 } from "./module29.ts";
import { module30 } from "./module30.ts";
import { module31 } from "./module31.ts";
import { module32 } from "./module32.ts";

test("every activity is easy to read and goes with a real lesson", () => {
  const ids = new Set([module25, module26, module27, module28, module29, module30, module31, module32].flatMap((m) => m.lessons.map((l) => `${m.slug}/${l.slug}`)));
  assert.equal(new Set(activities.map((a) => a.slug)).size, activities.length);
  for (const a of activities) {
    const text = [...a.steps, a.ask, a.answer];
    assert.ok(grade(text.join(" ")) <= 4, `${a.slug}: ${grade(text.join(" ")).toFixed(1)}`);
    assert.deepEqual([...text, ...a.need].filter((t) => longestSentence(t) > 20), [], a.slug);
    assert.ok(ids.has(a.lesson), `${a.slug}: ${a.lesson}`);
    assert.ok(a.need.length > 0 && a.steps.length >= 4, a.slug);
  }
});

test("the puzzles have the answers that the activities give", () => {
  const find = (slug: string) => activities.find((a) => a.slug === slug)!;
  const note = find("crack-it").code!.join(" ").replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + 23) % 26) + 65));
  assert.equal(note, "MEET AT THE OLD TREE BRING CAKE");
  const words = find("dice-words").grid!.slice(1).flatMap((row) => row.slice(1));
  assert.equal(new Set(words).size, 36);
  assert.deepEqual(find("secret-picture").code!.map((row) => row.length), Array(8).fill(8));
});

test("every activity has a story that a ten-year-old can read, and its clock is on a real step", () => {
  assert.deepEqual(Object.keys(activityScenes), activities.map((a) => a.slug));
  const said = Object.values(activityScenes).flatMap((s) => [s.brief, s.done]);
  assert.equal(new Set(said).size, said.length);
  assert.deepEqual(said.filter((t) => grade(t) > 4 || longestSentence(t) > 20), []);
  for (const a of activities) {
    const clock = activityScenes[a.slug].seconds;
    if (clock) assert.match(a.steps[clock[0] - 1], clock[1] === 60 ? /one minute/ : /ten seconds/, a.slug);
  }
});
