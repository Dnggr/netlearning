"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Case, Choice } from "@/content/cases";
import { markDone, useProgress } from "@/lib/progress";
import { rich } from "@/lib/rich";
import { Burst } from "./Burst";

// A question with several goes: a wrong pick says why it is wrong and stays marked.
function Pick({ title, choices, answer, onRight }: { title: string; choices: Choice[]; answer: number; onRight: () => void }) {
  const [tried, setTried] = useState<number[]>([]);
  const last = tried.at(-1);
  const right = last === answer;
  return (
    <section className="pop mt-8">
      <h3 className="text-2xl">{title}</h3>
      <div className="mt-3 grid gap-2">
        {choices.map((choice, i) => {
          const used = tried.includes(i);
          return (
            <button
              key={choice.name}
              disabled={used || right}
              onClick={() => {
                setTried([...tried, i]);
                if (i === answer) onRight();
              }}
              className={`rounded-lg border-2 bg-surface px-4 py-3 text-left ${used ? (i === answer ? "border-pair-green bg-pair-green/10" : "border-pair-brown") : right ? "border-line" : "cursor-pointer border-line hover:border-ink"}`}
            >
              {used && <strong>{i === answer ? "Yes: " : "No: "}</strong>}
              {choice.name}
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-3 min-h-[3.5em]">
        {last !== undefined && choices[last].says}
      </p>
    </section>
  );
}

function OpenCase({ item, lesson, next, onNext, onClose }: { item: Case; lesson: string; next?: Case; onNext: () => void; onClose: () => void }) {
  const [seen, setSeen] = useState<number[]>([]);
  const [stage, setStage] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <article className="card max-w-3xl p-5 sm:p-8">
      <h2 ref={heading} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
        {item.title}
      </h2>
      <p className="mt-3 text-xl">{item.story}</p>

      <h3 className="mt-8 text-2xl">1. Look for clues</h3>
      <p className="mt-1">Look at two or more. Not all of them will help!</p>
      <ul className="mt-3 grid gap-2">
        {item.clues.map((clue, i) => (
          <li key={clue.look} className="rounded-lg border-2 border-ink bg-panel">
            <button className="w-full cursor-pointer px-4 py-3 text-left font-bold disabled:cursor-default" disabled={seen.includes(i)} onClick={() => setSeen([...seen, i])}>
              {clue.look}
            </button>
            <p role="status" className={seen.includes(i) ? "pop px-4 pb-3" : ""}>
              {seen.includes(i) && rich(clue.find)}
            </p>
          </li>
        ))}
      </ul>

      {seen.length >= 2 && <Pick title="2. What is going on?" choices={item.causes} answer={item.cause} onRight={() => setStage(1)} />}
      {stage >= 1 && (
        <Pick
          title="3. What should they do?"
          choices={item.fixes}
          answer={item.fix}
          onRight={() => {
            setStage(2);
            markDone(`case/${item.slug}`);
          }}
        />
      )}
      {stage === 2 && (
        <div role="status" className="pop relative mt-6 border-l-8 border-pair-green bg-panel px-5 py-4">
          <p className="font-display text-2xl font-bold">
            Case closed!
            <Burst />
          </p>
          <p className="mt-1">{item.learned}</p>
          <p className="mt-2">
            Want to know more? Read{" "}
            <Link href={`/learn/${item.lesson}`} className="font-bold underline underline-offset-4">
              {lesson}
            </Link>
            .
          </p>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        {stage === 2 && next && (
          <button className="btn" onClick={onNext}>
            Next case
          </button>
        )}
        <button className={`btn ${stage === 2 && !next ? "" : "btn-quiet"}`} onClick={onClose}>
          Back to all the cases
        </button>
      </div>
    </article>
  );
}

const areas = [
  { id: "network", title: "Network cases" },
  { id: "cyber", title: "Cyber cases" },
] as const;

// One group of cases as the page shows it: the harder ones come last.
const inArea = (cases: Case[], area: Case["area"]) => {
  const group = cases.filter((c) => c.area === area);
  return [...group.filter((c) => !c.hard), ...group.filter((c) => c.hard)];
};

// `lessons` gives the title of each lesson a case points at.
export function CaseFiles({ cases, lessons }: { cases: Case[]; lessons: Record<string, string> }) {
  const { done } = useProgress();
  const [open, setOpen] = useState<string | null>(null);
  const item = cases.find((c) => c.slug === open);
  const solved = cases.filter((c) => done.includes(`case/${c.slug}`)).length;

  // Any case not solved yet, but the harder ones only once the others are done.
  const pickOne = () => {
    const left = cases.filter((c) => !done.includes(`case/${c.slug}`));
    const easy = left.filter((c) => !c.hard);
    const from = easy.length ? easy : left;
    setOpen(from[Math.floor(Math.random() * from.length)].slug);
  };

  if (item) {
    // The next one not solved yet, in the order the page shows them, going round to the start.
    const shown = areas.flatMap((area) => inArea(cases, area.id));
    const at = shown.indexOf(item);
    const next = [...shown.slice(at + 1), ...shown.slice(0, at)].find((c) => !done.includes(`case/${c.slug}`));
    return <OpenCase key={item.slug} item={item} lesson={lessons[item.lesson]} next={next} onNext={() => next && setOpen(next.slug)} onClose={() => setOpen(null)} />;
  }
  return (
    <>
      <p className="mb-5 text-xl font-bold">
        {solved} of {cases.length} solved
      </p>
      {solved < cases.length && (
        <button className="btn mb-8" onClick={pickOne}>
          Pick a case for me
        </button>
      )}
      {areas.map((area) => (
        <section key={area.id} className="mb-12">
          <h2 className="mb-4 text-3xl">{area.title}</h2>
          <ul className="grid gap-5 sm:grid-cols-2">
            {inArea(cases, area.id).map((c, i) => {
              const closed = done.includes(`case/${c.slug}`);
              return (
                <li key={c.slug} className="card flex flex-col items-start p-5">
                  <p className="flex items-center gap-2 text-base text-muted">
                    <span className={`led ${closed ? "led-on" : ""}`} aria-hidden />
                    Case {i + 1}
                    {closed && ", solved"}
                {c.hard && <span className="rounded border-2 border-line px-2 font-bold text-ink">Harder</span>}
                  </p>
                  <h3 className="mt-1 text-2xl">{c.title}</h3>
                  <p className="mt-2 mb-4">{c.story}</p>
                  <button className="btn mt-auto" onClick={() => setOpen(c.slug)} aria-label={`Open the case: ${c.title}`}>
                    {closed ? "Open it again" : "Open the case"}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
