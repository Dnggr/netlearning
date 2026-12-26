"use client";
import { useState } from "react";
import type { Case } from "@/content/cases";
import { areas, inArea } from "@/lib/caseOrder";
import { rich } from "@/lib/rich";

const letter = (i: number) => "ABCD"[i];

function Sheet({ item }: { item: Case }) {
  return (
    <article className="sheet mt-6 rounded-lg border-2 border-ink bg-surface p-6">
      <p className="flex flex-wrap justify-between gap-x-6 gap-y-2 text-base">
        <span>Name: ____________________________</span>
        <span>Date: ______________</span>
      </p>
      <h3 className="mt-4 text-3xl">{item.title}</h3>
      <p className="mt-2">{item.story}</p>
      <h4 className="mt-4 text-xl">1. The clues</h4>
      <p>Read them all. Cross out any that do not help.</p>
      <ul className="mt-2 space-y-1.5">
        {item.clues.map((clue) => (
          <li key={clue.look} className="rounded border border-ink px-3 py-1.5">
            <strong>{clue.look}.</strong> {rich(clue.find)}
          </li>
        ))}
      </ul>
      {[
        { title: "2. What is going on? Circle one.", choices: item.causes },
        { title: "3. What should they do? Circle one.", choices: item.fixes },
      ].map(({ title, choices }) => (
        <div key={title}>
          <h4 className="mt-4 text-xl">{title}</h4>
          <ul className="mt-1 space-y-1">
            {choices.map((choice, i) => (
              <li key={choice.name} className="flex gap-3">
                <strong>{letter(i)}</strong>
                <span>{choice.name}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <h4 className="mt-4 text-xl">4. Which clue told you the most? Why?</h4>
      <div className="mt-8 border-b border-ink" aria-hidden />
      <div className="mt-8 border-b border-ink" aria-hidden />
    </article>
  );
}

function Answer({ item, lesson }: { item: Case; lesson: string }) {
  return (
    <article className="answer mt-5 rounded-lg border-2 border-ink bg-surface p-4 text-base">
      <h3 className="text-xl">
        {item.title}: {letter(item.cause)}, then {letter(item.fix)}
      </h3>
      {[item.causes, item.fixes].map((choices, n) => (
        <ul key={n} className="mt-2 space-y-0.5">
          {choices.map((choice, i) => {
            const right = i === (n === 0 ? item.cause : item.fix);
            return (
              <li key={choice.name} className={right ? "font-bold" : ""}>
                {n === 0 ? "Cause" : "Fix"} {letter(i)}: {rich(choice.says)}
              </li>
            );
          })}
        </ul>
      ))}
      <p className="mt-2">
        <strong>To remember:</strong> {item.learned} <strong>Lesson:</strong> {lesson}.
      </p>
    </article>
  );
}

// Worksheets and answers are printed one at a time, so that the key never ends up in the pile for the class.
export function TeacherPack({ cases, lessons }: { cases: Case[]; lessons: Record<string, string> }) {
  const shown = areas.flatMap((area) => inArea(cases, area.id));
  const starter = areas.flatMap((area) => inArea(cases, area.id).slice(0, 3)).map((c) => c.slug);
  const [picked, setPicked] = useState<string[]>(starter);
  const [view, setView] = useState<"sheets" | "answers">("sheets");
  const chosen = shown.filter((c) => picked.includes(c.slug));
  const pages = chosen.length === 1 ? "1 page" : `${chosen.length} pages`;

  const sets = [
    { name: "Starter set", slugs: starter },
    { name: "All the easier ones", slugs: shown.filter((c) => !c.hard).map((c) => c.slug) },
    { name: "All the harder ones", slugs: shown.filter((c) => c.hard).map((c) => c.slug) },
    { name: "All of them", slugs: shown.map((c) => c.slug) },
    { name: "None", slugs: [] },
  ];

  return (
    <div className="mt-10">
      <div className="print:hidden">
        <h2 className="text-3xl">Pick your cases</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {sets.map((set) => (
            <button key={set.name} className="btn btn-quiet" onClick={() => setPicked(set.slugs)}>
              {set.name}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {areas.map((area) => (
            <fieldset key={area.id}>
              <legend className="font-display text-xl font-bold">{area.title}</legend>
              <div className="mt-2 space-y-1">
                {inArea(cases, area.id).map((c) => (
                  <label key={c.slug} className="flex cursor-pointer items-start gap-3 py-1">
                    <input type="checkbox" className="mt-1.5 h-5 w-5 shrink-0" checked={picked.includes(c.slug)} onChange={() => setPicked(picked.includes(c.slug) ? picked.filter((slug) => slug !== c.slug) : [...picked, c.slug])} />
                    <span>
                      {c.title}
                      {c.hard && <span className="text-base text-muted"> (harder)</span>}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3" role="group" aria-label="What to print">
          <button className={`btn ${view === "sheets" ? "" : "btn-quiet"}`} aria-pressed={view === "sheets"} onClick={() => setView("sheets")}>
            Worksheets
          </button>
          <button className={`btn ${view === "answers" ? "" : "btn-quiet"}`} aria-pressed={view === "answers"} onClick={() => setView("answers")}>
            Answer key
          </button>
        </div>
        <p role="status" className="mt-4">
          {chosen.length === 0 ? "Pick at least one case." : view === "sheets" ? `${pages}, one for each case. There are no answers on them.` : "The answer key for the cases you picked. Keep this one for yourself."}
        </p>
        <button className="btn mt-3" disabled={chosen.length === 0} onClick={() => window.print()}>
          {view === "sheets" ? "Print the worksheets" : "Print the answer key"}
        </button>
      </div>
      <section className="print-pack" aria-label={view === "sheets" ? "Worksheets" : "Answer key"}>
        {view === "answers" && chosen.length > 0 && <h2 className="mt-8 text-3xl">Answer key</h2>}
        {chosen.map((c) => (view === "sheets" ? <Sheet key={c.slug} item={c} /> : <Answer key={c.slug} item={c} lesson={lessons[c.lesson]} />))}
      </section>
    </div>
  );
}
