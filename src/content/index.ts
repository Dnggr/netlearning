import "server-only";
import { module1 } from "./module1";
import { module2 } from "./module2";
import { module3 } from "./module3";
import { module4 } from "./module4";
import { module5 } from "./module5";
import { module6 } from "./module6";
import { module7 } from "./module7";
import { module8 } from "./module8";
import { module9 } from "./module9";
import { module10 } from "./module10";
import { module11 } from "./module11";
import { module12 } from "./module12";
import { module13 } from "./module13";
import { module14 } from "./module14";
import { module15 } from "./module15";
import { module16 } from "./module16";
import { module17 } from "./module17";
import { module18 } from "./module18";
import { module19 } from "./module19";
import { module20 } from "./module20";
import { module21 } from "./module21";
import { module22 } from "./module22";
import { module23 } from "./module23";
import { module24 } from "./module24";
import { module25 } from "./module25";
import { module26 } from "./module26";
import { module27 } from "./module27";
import { module28 } from "./module28";
import { module29 } from "./module29";
import { plain } from "./plain";
import { labelOf, levels, trackOf } from "./tracks";
import { tricks } from "./tricks";
import type { Block, Lesson, Level, Module, OutlineModule, Question } from "./types";

// The questions are written with the right answer wherever it reads best, which
// ends up in second place far too often. Reorder the options, seeded by the
// question text so the server and the browser agree on the order.
function mix(question: Question): Question {
  let seed = 0;
  for (const char of question.q) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
  const order = question.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822519) >>> 0;
    seed = (seed ^ (seed >>> 13)) >>> 0;
    const j = Math.floor((seed / 2 ** 32) * (i + 1)); // the high bits are the well-mixed ones
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...question, options: order.map((i) => question.options[i]), answer: order.indexOf(question.answer) };
}

// New modules go on the end. A module's number is its place in this list, and lessons
// refer to each other as "module 6", so the order of the existing ones never changes.
const written = [module1, module2, module3, module4, module5, module6, module7, module8, module9, module10, module11, module12, module13, module14, module15, module16, module17, module18, module19, module20, module21, module22, module23, module24, module25, module26, module27, module28, module29];

export const modules: Module[] = written.map((m) => ({
  ...m,
  lessons: m.lessons.map((l) => ({
    ...l,
    check: mix(l.check),
    tricks: l.tricks ?? tricks[`${m.slug}/${l.slug}`],
    plain: l.plain ?? plain[`${m.slug}/${l.slug}`],
  })),
  quiz: m.quiz.map(mix),
}));

// A module with no lessons is listed on the home page as not ready yet.
export const ready = modules.filter((m) => m.lessons.length > 0);

export const getModule = (slug: string) => modules.find((m) => m.slug === slug);

// The easy lesson that leads to a fuller one: from "addressing/ipv4" back to its Explorers version.
const easier = new Map<string, { href: string; title: string }>();
for (const m of ready) for (const l of m.lessons) if (l.deeper && !easier.has(l.deeper)) easier.set(l.deeper, { href: `/learn/${m.slug}/${l.slug}`, title: l.title });
export const easierThan = (id: string) => easier.get(id);

// "Module 6": a module's place in the whole course, counted from 1.
export const numberOf = (slug: string) => modules.findIndex((m) => m.slug === slug) + 1;

export const levelOf = (slug: string): Level => levels[slug] ?? "Beginner";

// The same text with the **bold** and `code` marks taken out.
const strip = (text: string) => text.replace(/\*\*|`/g, "");

// The words of a block that a person reads. Diagrams and screens of code have none.
function prose(block: Block): string {
  if (typeof block === "string") return block;
  if ("tip" in block) return block.tip;
  if ("real" in block) return block.real;
  if ("warn" in block) return block.warn;
  if ("wow" in block) return block.wow;
  if ("away" in block) return block.away;
  if ("rows" in block) return [...(block.head ?? []), ...block.rows.flat()].join(" ");
  return "";
}

// The first sentences of a lesson, as plain text, for search results and page descriptions.
export function summarise(blocks: Block[], limit = 155): string {
  const text = strip(blocks.filter((b): b is string => typeof b === "string").join(" "));
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit);
  return cut.slice(0, cut.lastIndexOf(" ")) + "...";
}

// The exercises that take real time: a command line to work through, or a drill.
const HANDS_ON = /^(shell-|ios-|cli-|ticket-|capture-|linux-(explore|service|dns|process|packages)$|terminal$|subnet-trainer$|subnet-planner$)/;

// A fair guess at how long a lesson takes: reading at an unhurried pace, plus time to
// play with each diagram and to work through each exercise, plus the quick check.
export function minutes(lesson: Lesson): number {
  let words = 0;
  let doing = 1;
  for (const block of lesson.body) {
    if (typeof block !== "string" && "visual" in block) doing += HANDS_ON.test(block.visual) ? 5 : 2;
    else if (typeof block !== "string" && "code" in block) doing += 0.5;
    else words += prose(block).split(/\s+/).length;
  }
  for (const trick of lesson.tricks ?? []) words += trick.split(/\s+/).length;
  return Math.max(3, Math.round(words / 160 + doing));
}

// The course without its text: what client components are given to draw menus and progress.
// The lessons themselves stay on the server. That is what the "server-only" line at the top enforces.
export const outline: OutlineModule[] = ready.map((m) => {
  const lessons = m.lessons.map((l) => ({ slug: l.slug, title: l.title, minutes: minutes(l) }));
  return {
    slug: m.slug,
    title: m.title,
    summary: m.summary,
    number: numberOf(m.slug),
    label: labelOf(m.slug, numberOf(m.slug)),
    level: levelOf(m.slug),
    track: trackOf(m.slug)?.id ?? "network",
    minutes: lessons.reduce((sum, l) => sum + l.minutes, 0),
    questions: m.quiz.length,
    lessons,
  };
});

// What the whole course adds up to, so that no page has to hard-code a number.
export const totals = {
  modules: ready.length,
  lessons: ready.reduce((sum, m) => sum + m.lessons.length, 0),
  questions: ready.reduce((sum, m) => sum + m.quiz.length + m.lessons.length, 0),
  exercises: ready.reduce((sum, m) => sum + m.lessons.reduce((n, l) => n + l.body.filter((b) => typeof b !== "string" && "visual" in b).length, 0), 0),
  minutes: ready.reduce((sum, m) => sum + m.lessons.reduce((n, l) => n + minutes(l), 0), 0),
};

// Every lesson as one searchable record. Imported by the search page only.
export const searchIndex = ready.flatMap((m) =>
  m.lessons.map((l) => ({
    module: m.title,
    slug: `${m.slug}/${l.slug}`,
    title: l.title,
    text: strip([l.plain ?? "", ...l.body.map((b) => (typeof b !== "string" && "code" in b ? `${b.title ?? ""} ${b.code}` : prose(b))), ...(l.tricks ?? []), l.check.q].join(" ")),
  })),
);
