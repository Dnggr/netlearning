// Run with: npm test
// The Explorers path promises that a ten-year-old can read it alone. These tests hold it to that.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DETECTIVE_CASES, EXPLORER_MISSIONS } from "../lib/awards.ts";
import { grade, longestSentence, syllables } from "../lib/readability.ts";
import { define, glossary } from "./glossary.ts";
import { module1 } from "./module1.ts";
import { module25 } from "./module25.ts";
import { module26 } from "./module26.ts";
import { module27 } from "./module27.ts";
import { module28 } from "./module28.ts";
import { module29 } from "./module29.ts";
import { cases } from "./cases.ts";
import { hints } from "./hints.ts";
import { tips } from "./tips.ts";
import { module30 } from "./module30.ts";
import { module31 } from "./module31.ts";
import { module32 } from "./module32.ts";
import { module36 } from "./module36.ts";
import { plain } from "./plain.ts";
import { tracks } from "./tracks.ts";
import type { Block, Lesson } from "./types.ts";

const MAX_GRADE = 4; // a ten-year-old is in grade 4 or 5, so this leaves room for the new words
const MAX_SENTENCE = 20; // words

const missions = [module25, module26, module27, module28, module29, module30, module31, module32, module36];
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
  for (const i of [...Array.from({ length: 24 }, (_, n) => n + 1), 33, 34, 35]) {
    const m = (await import(`./module${i}.ts`))[`module${i}`] as typeof module1;
    for (const l of m.lessons) slugs.add(`${m.slug}/${l.slug}`);
  }
  for (const { at, lesson } of lessons) {
    assert.ok(lesson.body.some((b) => typeof b !== "string" && "visual" in b), `${at} has nothing to try`);
    assert.ok(lesson.deeper && slugs.has(lesson.deeper), `${at} points at ${lesson.deeper}`);
  }
});

test("the Explorers path comes first and holds exactly the nine missions", () => {
  assert.equal(tracks[0].id, "junior");
  assert.deepEqual(tracks[0].groups.flatMap((g) => g.modules), missions.map((m) => m.slug));
});

test("every case file is easy to read, points at a real lesson and hides its answers in different places", () => {
  const ids = new Set(lessons.map(({ at }) => at));
  for (const c of cases) {
    const parts = [c.story, c.learned, ...c.clues.flatMap((k) => [k.look, k.find]), ...[...c.causes, ...c.fixes].flatMap((k) => [k.name, k.says])].map(strip);
    assert.ok(grade(parts.map((t) => (/[.!?]$/.test(t) ? t : `${t}.`)).join(" ")) <= MAX_GRADE, `${c.slug} is too hard`);
    assert.deepEqual(parts.filter((t) => longestSentence(t) > MAX_SENTENCE), [], c.slug);
    assert.ok(ids.has(c.lesson), `${c.slug}: no lesson ${c.lesson}`);
    assert.ok(c.causes[c.cause].says.startsWith("Yes!") && c.fixes[c.fix].says.startsWith("Yes!"), `${c.slug}: wrong answer marked`);
    assert.equal([...c.causes, ...c.fixes].filter((k) => k.says.startsWith("Yes!")).length, 2, c.slug);
  }
  for (const key of ["cause", "fix"] as const) for (const c of cases) assert.ok(cases.filter((other) => other[key] === c[key]).length <= Math.ceil(cases.length / (key === "cause" ? 4 : 3)), `${key} ${c[key]} is right too often`);
  assert.equal(new Set(cases.map((c) => c.slug)).size, cases.length);
  for (const [key, list] of [["cause", "causes"], ["fix", "fixes"]] as const) {
    const longest = cases.filter((c) => c[list].every((k, i) => i === c[key] || k.name.length < c[list][c[key]].name.length));
    assert.ok(longest.length <= cases.length / 2, `the right ${key} is the longest choice in ${longest.map((c) => c.slug)}`);
  }
});

test("every case has a hint that points at a real clue and does not give the answer away", () => {
  assert.deepEqual(Object.keys(hints).sort(), cases.map((c) => c.slug).sort());
  for (const c of cases) {
    const [clue, think] = hints[c.slug];
    assert.ok(c.clues[clue], c.slug);
    assert.ok(longestSentence(think) <= MAX_SENTENCE && /[?.]$/.test(think), c.slug);
    assert.ok(!think.toLowerCase().includes(c.causes[c.cause].name.toLowerCase()), c.slug);
  }
});

test("the tips are short and easy, and none is said twice", () => {
  const all = tips.flatMap((group) => group.list);
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(all.filter((tip) => longestSentence(tip) > 16), []);
  assert.ok(grade(all.join(" ")) <= MAX_GRADE);
});

test("the certificates can be earned: the missions exist and there are enough cases", () => {
  for (const slug of EXPLORER_MISSIONS) assert.ok(missions.some((m) => m.slug === slug), slug);
  assert.ok(cases.length >= DETECTIVE_CASES);
});
