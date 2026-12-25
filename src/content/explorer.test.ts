// Run with: npm test
// The Explorers path promises that a ten-year-old can read it alone. These tests hold it to that.
import assert from "node:assert/strict";
import { test } from "node:test";
import { grade, longestSentence, syllables } from "../lib/readability.ts";
import { define, glossary } from "./glossary.ts";
import { module1 } from "./module1.ts";
import { module25 } from "./module25.ts";
import { module26 } from "./module26.ts";
import { module27 } from "./module27.ts";
import { module28 } from "./module28.ts";
import { module29 } from "./module29.ts";
import { plain } from "./plain.ts";
import { tracks } from "./tracks.ts";
import type { Block, Lesson } from "./types.ts";

const MAX_GRADE = 4; // a ten-year-old is in grade 4 or 5, so this leaves room for the new words
const MAX_SENTENCE = 20; // words

const missions = [module25, module26, module27, module28, module29];
const lessons = missions.flatMap((m) => m.lessons.map((l) => ({ at: `${m.slug}/${l.slug}`, lesson: l })));

const strip = (text: string) => text.replace(/\*\*/g, "").replace(/`[^`]+`/g, "this");
function read(block: Block): string[] {
  if (typeof block === "string") return [block];
  if ("rows" in block) return block.rows.map(([, means]) => means);
  if ("visual" in block || "code" in block) return [];
  return Object.values(block);
}
const prose = (l: Lesson) => l.body.flatMap(read).map(strip).join("\n");

test("the readability measure puts easy and hard text in the right order", () => {
  assert.equal(syllables("cat"), 1);
  assert.equal(syllables("router"), 2);
  assert.equal(syllables("computer"), 3);
  assert.ok(grade("The cat sat on the mat. It was a big red mat.") < 1);
  assert.ok(grade("Organisations increasingly require comprehensive authentication infrastructure to mitigate sophisticated adversaries.") > 15);
});

test("a ten-year-old can read every Explorers lesson", () => {
  const hard = lessons.map(({ at, lesson }) => `${at}: grade ${grade(prose(lesson)).toFixed(1)}`).filter((line) => +line.split("grade ")[1] > MAX_GRADE);
  assert.deepEqual(hard, []);
});

test("no Explorers sentence is too long to read in one breath", () => {
  const long = lessons.flatMap(({ at, lesson }) =>
    [...lesson.body.flatMap(read), plain[at] ?? "", ...(lesson.tricks ?? []), lesson.check.q, lesson.check.why].map(strip).filter((t) => t && longestSentence(t) > MAX_SENTENCE).map((t) => `${at}: ${t.slice(0, 90)}`),
  );
  for (const m of missions) for (const q of m.quiz) for (const t of [q.q, q.why]) if (longestSentence(t) > MAX_SENTENCE) long.push(`${m.slug} quiz: ${t.slice(0, 90)}`);
  assert.deepEqual(long, []);
});

test("every new word in an Explorers lesson is explained in words a child knows", () => {
  const missing = new Set<string>();
  for (const { at, lesson } of lessons)
    for (const text of lesson.body.flatMap((b) => (typeof b !== "string" && "rows" in b ? b.rows.flat() : read(b))))
      for (const [, name] of text.matchAll(/\*\*([^*]+)\*\*/g)) if (define(name, "junior")?.track !== "junior") missing.add(`${at}: ${name}`);
  assert.deepEqual([...missing], []);
  const entries = glossary.filter((e) => e.track === "junior");
  assert.deepEqual(entries.filter((e) => grade(e.means) > 7 || longestSentence(e.means) > MAX_SENTENCE).map((e) => `${e.term}: ${grade(e.means).toFixed(1)}`), []);
});

test("Explorers explanations never replace the ones in the other subjects", () => {
  assert.equal(define("packet", "junior")?.track, "junior");
  assert.equal(define("packet", "security")?.track, "network");
});

test("every Explorers lesson has something to do and a deeper lesson to grow into", async () => {
  const slugs = new Set<string>();
  for (let i = 1; i <= 24; i++) {
    const m = (await import(`./module${i}.ts`))[`module${i}`] as typeof module1;
    for (const l of m.lessons) slugs.add(`${m.slug}/${l.slug}`);
  }
  for (const { at, lesson } of lessons) {
    assert.ok(lesson.body.some((b) => typeof b !== "string" && "visual" in b), `${at} has nothing to try`);
    assert.ok(lesson.deeper && slugs.has(lesson.deeper), `${at} points at ${lesson.deeper}`);
  }
});

test("the Explorers path comes first and holds exactly the five missions", () => {
  assert.equal(tracks[0].id, "junior");
  assert.deepEqual(tracks[0].groups.flatMap((g) => g.modules), missions.map((m) => m.slug));
});
