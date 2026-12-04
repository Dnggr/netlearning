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
import { tricks } from "./tricks";
import type { Block, Module, Question } from "./types";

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

export const modules: Module[] = [module1, module2, module3, module4, module5, module6, module7, module8, module9, module10, module11, module12, module13, module14, module15, module16, module17, module18].map((m) => ({
  ...m,
  lessons: m.lessons.map((l) => ({ ...l, check: mix(l.check), tricks: l.tricks ?? tricks[`${m.slug}/${l.slug}`] })),
  quiz: m.quiz.map(mix),
}));

// A module with no lessons is listed on the home page as not ready yet.
export const ready = modules.filter((m) => m.lessons.length > 0);

export const getModule = (slug: string) => modules.find((m) => m.slug === slug);

// The first sentences of a lesson, as plain text, for search results and page descriptions.
export function summarise(blocks: Block[], limit = 155): string {
  const text = blocks
    .filter((b): b is string => typeof b === "string")
    .join(" ")
    .replace(/\*\*/g, "");
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit);
  return cut.slice(0, cut.lastIndexOf(" ")) + "...";
}

// Every lesson as one searchable record. Imported by the search page only.
export const searchIndex = ready.flatMap((m) =>
  m.lessons.map((l) => ({
    module: m.title,
    slug: `${m.slug}/${l.slug}`,
    title: l.title,
    text: [...l.body.filter((b): b is string => typeof b === "string"), ...(l.tricks ?? []), l.check.q]
      .join(" ")
      .replace(/\*\*/g, ""),
  })),
);
