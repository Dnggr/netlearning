"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Case, Choice } from "@/content/cases";
import { areas, inArea } from "@/lib/caseOrder";
import { DETECTIVE_CASES, isDetective } from "@/lib/awards";
import { solveCase, useNow, useProgress } from "@/lib/progress";
import { due } from "@/lib/review";
import { rich } from "@/lib/rich";
import { Burst } from "./Burst";

const FIX_HINT = "Look for the one that ends the trouble for good, and does no harm to anyone.";

// A question with several goes: a wrong pick says why it is wrong and stays marked.
// The first hint gives something to think about. After that, each hint crosses out a wrong
// choice, but always leaves two, so there is still something to work out.
function Pick({ title, choices, answer, hint, onWrong, onRight }: { title: string; choices: Choice[]; answer: number; hint: string; onWrong: () => void; onRight: () => void }) {
  const [hinted, setHinted] = useState(false);
  const [crossed, setCrossed] = useState<number[]>([]);
  const [tried, setTried] = useState<number[]>([]);
  const last = tried.at(-1);
  const right = last === answer;
  const open = choices.map((_, i) => i).filter((i) => i !== answer && !tried.includes(i) && !crossed.includes(i));
  return (
    <section className="pop mt-8">
      <h3 className="text-2xl">{title}</h3>
      <div className="mt-3 grid gap-2">
        {choices.map((choice, i) => {
          const used = tried.includes(i);
          const out = crossed.includes(i);
          return (
            <button
              key={choice.name}
              disabled={used || out || right}
              onClick={() => {
                setTried([...tried, i]);
                if (i === answer) onRight();
                else onWrong();
              }}
              className={`rounded-lg border-2 bg-surface px-4 py-3 text-left ${used ? (i === answer ? "border-pair-green bg-pair-green/10" : "border-pair-brown") : right || out ? "border-line" : "cursor-pointer border-line hover:border-ink"}`}
            >
              {used && <strong>{i === answer ? "Yes: " : "No: "}</strong>}
              {out && <strong>Not this one: </strong>}
              {choice.name}
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-3 min-h-[3.5em]">
        {last !== undefined && choices[last].says}
      </p>
      {!right && (
        <div className="mt-2">
          <p role="status" className={hinted ? "pop mb-3 border-l-8 border-pair-orange bg-panel px-4 py-2" : ""}>
            {hinted && (
              <>
                <strong>Hint:</strong> {hint}
              </>
            )}
          </p>
          {(!hinted || open.length > 1) && (
            <button className="btn btn-quiet" onClick={() => (hinted ? setCrossed([...crossed, open[0]]) : setHinted(true))}>
              {hinted ? "Cross out a wrong one" : "Give me a hint"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function OpenCase({ item, hint, lesson, next, onNext, onClose }: { item: Case; hint: Hint; lesson: string; next?: Case; onNext: () => void; onClose: () => void }) {
  const [seen, setSeen] = useState<number[]>([]);
  const [stage, setStage] = useState(0);
  const [clean, setClean] = useState(true);
  const slip = () => setClean(false);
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

      {seen.length >= 2 && <Pick title="2. What is going on?" choices={item.causes} answer={item.cause} hint={`${hint[1]} Look once more at this clue: ${item.clues[hint[0]].look}.`} onWrong={slip} onRight={() => setStage(1)} />}
      {stage >= 1 && (
        <Pick
          title="3. What should they do?"
          choices={item.fixes}
          answer={item.fix}
          hint={FIX_HINT}
          onWrong={slip}
          onRight={() => {
            setStage(2);
            solveCase(item.slug, clean);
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
          {!clean && <p className="mt-2">You took a wrong turn or two. That is how we learn! This case will come back in a few days, so you can try it once more.</p>}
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

// A link such as /cases#slow-saturday opens that case.
const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const useHash = () => useSyncExternalStore(onHash, () => location.hash.slice(1), () => "");

type Hint = [clue: number, think: string];

// `lessons` gives the title of each lesson a case points at.
export function CaseFiles({ cases, hints, lessons }: { cases: Case[]; hints: Record<string, Hint>; lessons: Record<string, string> }) {
  const progress = useProgress();
  const { done, again } = progress;
  const now = useNow();
  const back = due(again, now).flatMap((slug) => cases.find((c) => c.slug === slug) ?? []);
  const later = Object.keys(again).length - back.length;
  const hash = useHash();
  // Undefined until something is opened or shut here. Until then the address decides.
  const [picked, setOpen] = useState<string | null>();
  const open = picked === undefined ? hash : picked;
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
    return <OpenCase key={item.slug} item={item} hint={hints[item.slug]} lesson={lessons[item.lesson]} next={next} onNext={() => next && setOpen(next.slug)} onClose={() => setOpen(null)} />;
  }
  return (
    <>
      <p className="mb-5 text-xl font-bold">
        {solved} of {cases.length} solved
      </p>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        {solved < cases.length && (
          <button className="btn" onClick={pickOne}>
            Pick a case for me
          </button>
        )}
        <Link className={isDetective(progress) ? "btn btn-quiet" : "font-bold underline underline-offset-4"} href="/certificate/detective">
          {isDetective(progress) ? "Get your detective certificate" : `Solve ${DETECTIVE_CASES} for a certificate`}
        </Link>
      </div>
      {back.length > 0 && (
        <section className="mb-10 rounded-xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-orange)]">
          <h2 className="text-3xl">Time for another look</h2>
          <p className="mt-2">You took a wrong turn in these a few days ago. Can you solve them now with no wrong picks?</p>
          <div className="mt-4 flex flex-col items-start gap-2">
            {back.slice(0, 3).map((c) => (
              <button key={c.slug} className="cursor-pointer rounded-lg border-2 border-ink bg-panel px-4 py-2 text-left font-bold" onClick={() => setOpen(c.slug)}>
                Try again: {c.title}
              </button>
            ))}
          </div>
          {back.length > 3 && <p className="mt-3 text-base text-muted">Do these first. There are {back.length - 3} more after that.</p>}
        </section>
      )}
      {later > 0 && (
        <p className="mb-8 text-base text-muted">
          {later} {later === 1 ? "case" : "cases"} will come back in a few days for another look.
        </p>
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
