// Run with: npm test
// Checks what the type checker cannot see in the lessons: answers that point at a real option,
// addresses that are unique, markup that is closed, and lists that agree with each other.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { mix, mixQuiz, mostInOnePlace } from "../lib/mix.ts";
import { grade } from "../lib/readability.ts";
import { anchor, define, glossary } from "./glossary.ts";
import { plain } from "./plain.ts";
import { levels, needs, tracks } from "./tracks.ts";
import { tricks } from "./tricks.ts";
import type { Module, Question } from "./types.ts";

const here = import.meta.dirname;
const numberIn = (name: string) => Number(/\d+/.exec(name)![0]);
const files = readdirSync(here)
  .filter((name) => /^module\d+\.ts$/.test(name))
  .sort((a, b) => numberIn(a) - numberIn(b));
const modules: Module[] = await Promise.all(files.map(async (name) => (await import(`./${name}`))[name.replace(".ts", "")]));
const lessonIds = modules.flatMap((m) => m.lessons.map((l) => `${m.slug}/${l.slug}`));

const repeated = (list: string[]) => [...new Set(list.filter((item, i) => list.indexOf(item) !== i))];

// Every piece of text that is drawn with the lesson markup, with a label that says where it is.
function texts(mod: Module): [where: string, text: string][] {
  const out: [string, string][] = [[`${mod.slug} summary`, mod.summary], ...mod.tips.map((tip, i): [string, string] => [`${mod.slug} tip ${i + 1}`, tip])];
  const question = (where: string, q: Question) => out.push([`${where} question`, q.q], [`${where} why`, q.why], ...q.options.map((option, i): [string, string] => [`${where} option ${i + 1}`, option]));
  for (const lesson of mod.lessons) {
    const at = `${mod.slug}/${lesson.slug}`;
    lesson.body.forEach((block, i) => {
      const where = `${at} block ${i + 1}`;
      if (typeof block === "string") out.push([where, block]);
      else if ("tip" in block) out.push([where, block.tip]);
      else if ("warn" in block) out.push([where, block.warn]);
      else if ("real" in block) out.push([where, block.real]);
      else if ("wow" in block) out.push([where, block.wow]);
      else if ("away" in block) out.push([where, block.away]);
      else if ("rows" in block) for (const row of [...(block.head ? [block.head] : []), ...block.rows]) out.push([where, row[0]], [where, row[1]]);
    });
    for (const trick of lesson.tricks ?? tricks[at] ?? []) out.push([`${at} trick`, trick]);
    question(`${at} check`, lesson.check);
  }
  mod.quiz.forEach((q, i) => question(`${mod.slug} quiz ${i + 1}`, q));
  return out;
}

test("every module file is in the course, in order", () => {
  assert.ok(modules.length >= 21);
  modules.forEach((mod, i) => assert.ok(mod?.slug, `${files[i]} does not export ${files[i].replace(".ts", "")}`));
  const index = readFileSync(join(here, "index.ts"), "utf8");
  const written = /const written = \[([^\]]+)\]/.exec(index)![1].split(",").map((name) => name.trim());
  assert.deepEqual(written, files.map((name) => name.replace(".ts", "")));
});

test("addresses are unique and safe to put in a link", () => {
  assert.deepEqual(repeated(modules.map((m) => m.slug)), []);
  assert.deepEqual(repeated(lessonIds), []);
  for (const id of lessonIds) assert.match(id, /^[a-z0-9-]+\/[a-z0-9-]+$/);
  // "quiz" is the address of a module's quiz, so no lesson may take it.
  for (const mod of modules) assert.ok(!mod.lessons.some((l) => l.slug === "quiz"), mod.slug);
});

test("every module has lessons, a quiz and tips", () => {
  for (const mod of modules) {
    assert.ok(mod.title && mod.summary, mod.slug);
    assert.ok(mod.lessons.length >= 3, `${mod.slug} has too few lessons`);
    assert.ok(mod.quiz.length >= 8, `${mod.slug} has too few quiz questions`);
    assert.ok(mod.tips.length >= 3, `${mod.slug} has too few tips`);
    for (const lesson of mod.lessons) assert.ok(lesson.title && lesson.body.length >= 3, `${mod.slug}/${lesson.slug} is too thin`);
  }
});

test("every question has one right answer among distinct options", () => {
  for (const mod of modules) {
    const check = (where: string, q: Question) => {
      assert.ok(q.q.trim() && q.why.trim(), `${where}: a question needs its text and its explanation`);
      assert.ok(q.options.length >= 2 && q.options.length <= 5, `${where}: ${q.options.length} options`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${where}: the answer points at no option`);
      assert.deepEqual(repeated(q.options), [], `${where}: the same option twice`);
    };
    for (const lesson of mod.lessons) check(`${mod.slug}/${lesson.slug}`, lesson.check);
    mod.quiz.forEach((q, i) => check(`${mod.slug} quiz ${i + 1}`, q));
    assert.deepEqual(repeated(mod.quiz.map((q) => q.q)), [], `${mod.slug}: the same quiz question twice`);
  }
});

test("bold and code markup is always closed", () => {
  for (const mod of modules)
    for (const [where, text] of texts(mod)) {
      const left = text.replace(/\*\*[^*]+\*\*|`[^`]+`/g, "");
      assert.ok(!left.includes("**") && !left.includes("`"), `${where}: unclosed ** or \` in "${text.slice(0, 70)}"`);
    }
});

test("lessons only point at modules that exist", () => {
  for (const mod of modules)
    for (const [where, text] of texts(mod))
      for (const [, number] of text.matchAll(/\bmodules? (\d+)/gi)) assert.ok(+number >= 1 && +number <= modules.length, `${where}: there is no module ${number}`);
});

test("every lesson has its line of plain words, and no line is left over", () => {
  assert.deepEqual(lessonIds.filter((id) => !plain[id]), []);
  assert.deepEqual(Object.keys(plain).filter((id) => !lessonIds.includes(id)), []);
  for (const [id, line] of Object.entries(plain)) {
    assert.ok(line.length >= 40 && line.length <= 330, `${id}: ${line.length} characters`);
    assert.ok(!/\*\*|`/.test(line), `${id}: plain words carry no markup`);
  }
});

test("tips and tricks belong to lessons that exist", () => {
  assert.deepEqual(Object.keys(tricks).filter((id) => !lessonIds.includes(id)), []);
  for (const mod of modules) for (const lesson of mod.lessons) assert.ok((lesson.tricks ?? tricks[`${mod.slug}/${lesson.slug}`])?.length, `${mod.slug}/${lesson.slug} has no tips`);
});

test("every module sits in exactly one subject and has a level", () => {
  const placed = tracks.flatMap((track) => track.groups.flatMap((group) => group.modules));
  assert.deepEqual(repeated(placed), []);
  assert.deepEqual([...placed].sort(), modules.map((m) => m.slug).sort());
  assert.deepEqual(Object.keys(levels).sort(), modules.map((m) => m.slug).sort());
  for (const mod of modules) assert.ok(needs(mod.slug).length > 10, mod.slug);
  // Each subject must open with a module that needs nothing.
  for (const track of tracks) assert.equal(levels[track.groups[0].modules[0]], "Beginner", track.id);
});

test("the glossary can be linked to and looked up", () => {
  assert.deepEqual(repeated(glossary.map(anchor)), []);
  for (const entry of glossary) {
    assert.match(anchor(entry), /^[a-z]+-[a-z0-9-]+$/, entry.term);
    assert.ok(entry.term.trim() && /[.?]$/.test(entry.means), `${entry.term}: an explanation ends with a full stop`);
    assert.ok(!/\*\*|`/.test(entry.means), `${entry.term}: explanations carry no markup`);
    for (const name of entry.also ?? []) assert.equal(name, name.toLowerCase(), `${entry.term}: other spellings are written in lower case`);
    // Inside its own subject, a word must lead to its own entry and not to a namesake.
    assert.equal(define(entry.term, entry.track), entry, entry.term);
  }
  for (const track of tracks) {
    const names = glossary.filter((entry) => entry.track === track.id).flatMap((entry) => [entry.term.toLowerCase(), ...(entry.also ?? [])]);
    assert.deepEqual(repeated(names), [], `${track.id}: two entries answer to the same word`);
  }
});

test("a word is looked up in any letter case, in the lesson's own subject first", () => {
  assert.equal(define("packets", "network")?.term, "Packet");
  assert.equal(define("PACKET", "security")?.term, "Packet");
  assert.equal(define("loop", "network")?.track, "network");
  assert.equal(define("loop", "linux")?.track, "linux");
  // A word with a special meaning in one subject is explained only there.
  assert.equal(define("loop", "security"), undefined);
  assert.equal(define("no such word", "network"), undefined);
});

test("every glossary entry is a word that some lesson prints in bold", () => {
  // A lesson turns the first bold mention of a glossary word into a button that explains it.
  // An entry that no lesson reaches has usually been renamed in one place and not in the other.
  const reached = new Set<unknown>();
  for (const mod of modules) {
    const track = tracks.find((t) => t.groups.some((group) => group.modules.includes(mod.slug)))!;
    for (const lesson of mod.lessons)
      for (const block of lesson.body) {
        const parts = typeof block === "string" ? [block] : "tip" in block ? [block.tip] : "warn" in block ? [block.warn] : "real" in block ? [block.real] : "wow" in block ? [block.wow] : "away" in block ? [block.away] : "rows" in block ? block.rows.flat() : [];
        for (const part of parts) for (const [, name] of part.matchAll(/\*\*([^*]+)\*\*/g)) reached.add(define(name, track.id));
      }
  }
  assert.deepEqual(
    glossary.filter((entry) => !reached.has(entry)).map((entry) => entry.term),
    [],
  );
});

test("no quiz can be passed by always picking the same position", () => {
  for (const m of modules) {
    const mixed = mixQuiz(m.quiz);
    assert.ok(mostInOnePlace(mixed) <= Math.ceil(m.quiz.length * 0.4), `${m.slug}: too many right answers in one place`);
    mixed.forEach((q, i) => assert.equal(q.options[q.answer], m.quiz[i].options[m.quiz[i].answer], `${m.slug} quiz ${i + 1}: the answer moved`));
  }
  const q = modules[0].quiz[0];
  assert.deepEqual(mix(q), mix(q));
});

test("no quiz can be passed by always picking the longest option", () => {
  for (const m of modules) {
    const longest = m.quiz.filter((q) => q.options.every((option, i) => i === q.answer || option.length < q.options[q.answer].length));
    assert.ok(longest.length / m.quiz.length < 0.7, `${m.slug}: ${longest.length} of ${m.quiz.length}`);
  }
});

test("the newest Linux and cybersecurity modules stay in plain words", () => {
  for (const slug of ["linux-rescue", "web-security", "security-operations"]) {
    const grades = modules.find((m) => m.slug === slug)!.lessons.flatMap((l) => l.body.filter((b) => typeof b === "string")).map((text) => grade(text.replace(/[*`]/g, "")));
    assert.ok(grades.reduce((sum, g) => sum + g, 0) / grades.length <= 5, slug);
    assert.ok(Math.max(...grades) <= 9, slug);
  }
});
