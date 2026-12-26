"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Activity } from "@/content/activities";
import type { ActivityScene } from "@/content/activityScenes";
import { useHash } from "@/lib/hash";
import { useProgress } from "@/lib/progress";
import { Bench, Made } from "./ActivityArt";
import { ActivityTick } from "./ActivityTick";
import { Burst } from "./Burst";
import { PrintButton } from "./PrintButton";
import { ReadAloud } from "./ReadAloud";
import { Ping, SkyArt } from "./Scene";

type Props = { activities: Activity[]; scenes: Record<string, ActivityScene>; lessons: Record<string, string> };

// The address says which activity is open and how far along it is: /activities#cup-phone/2 is its second step.
// So the Back button goes one step back, and a tablet that went to sleep comes back to the same place.
export function ActivityDen({ activities, scenes, lessons }: Props) {
  const [slug, at] = useHash().split("/");
  const item = activities.find((a) => a.slug === slug);
  const step = item ? Math.min(Math.max(0, Math.trunc(Number(at)) || 0), item.steps.length + 1) : 0;
  return (
    <>
      {item ? <Play key={item.slug} item={item} scene={scenes[item.slug]} step={step} lesson={lessons[item.lesson]} /> : <Shelves activities={activities} />}
      <noscript>
        <style>{".den-paper{display:block!important}"}</style>
      </noscript>
      {/* The paper version. With an activity open it prints that one, and from the shelves it prints them all. */}
      <div className="print-pack den-paper hidden print:block">
        {(item ? [item] : activities).map((a) => (
          <Sheet key={a.slug} item={a} lesson={lessons[a.lesson]} />
        ))}
        <section>
          <h2 className="text-2xl">{item ? "Answer" : "Answers"}</h2>
          {(item ? [item] : activities).map((a) => (
            <p key={a.slug} className="answer mt-2">
              <strong>{a.title}:</strong> {a.answer}
            </p>
          ))}
        </section>
      </div>
    </>
  );
}

function Shelves({ activities }: { activities: Activity[] }) {
  const { done } = useProgress();
  const count = activities.filter((a) => done.includes(`activity/${a.slug}`)).length;
  const heading = useRef<HTMLHeadingElement>(null);
  // Back from an activity: start at the top again.
  useEffect(() => {
    if (location.hash !== "#shelf") return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <>
      <div className="scene den">
        <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-10 sm:px-5 sm:pt-8">
          <div className="flex items-end gap-6">
            <div className="max-w-3xl min-w-0 flex-1 rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-green)] sm:p-7">
              <h1 ref={heading} tabIndex={-1} className="text-4xl sm:text-5xl">
                Activities
              </h1>
              <p className="mt-3 text-xl">
                <strong className="font-display">Ping: </strong>
                Welcome to my den! Pick a job from the shelf. I tell you what to do, and you do it for real, with your own hands.
              </p>
              <p className="mt-4 text-xl font-bold">
                {count} of {activities.length} done
              </p>
            </div>
            <Ping happy={count > 0} className="hidden h-44 w-44 lg:block" />
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {activities.map((a) => {
              const made = done.includes(`activity/${a.slug}`);
              return (
                <li key={a.slug} className="den-shelf flex">
                  <a href={`#${a.slug}`} className="flex w-full flex-col items-center px-1.5 text-center">
                    <span className="mb-2 rounded-md border-2 border-ink bg-surface px-2 py-1 text-base leading-tight font-bold text-ink">
                      {a.title}
                      <span className="block text-sm font-normal text-muted">{made ? "Done!" : a.time}</span>
                    </span>
                    <svg viewBox="-60 -86 120 88" className="den-made mt-auto h-24" aria-hidden>
                      <Made slug={a.slug} built={made ? 1 : 0} />
                    </svg>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="den-work flex flex-wrap items-center gap-4">
        <PrintButton>Print them all</PrintButton>
        <p>No screen to hand? Each one prints on a page of its own.</p>
      </div>
    </>
  );
}

function Play({ item, scene, step, lesson }: { item: Activity; scene: ActivityScene; step: number; lesson: string }) {
  const { done } = useProgress();
  const made = done.includes(`activity/${item.slug}`);
  const [packed, setPacked] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const before = useRef<number | null>(null);
  const n = item.steps.length;
  const end = step > n;
  const href = (to: number) => `#${item.slug}${to ? `/${to}` : ""}`;

  // A screen left on a table should not go dark in the middle of a job. Not every browser can do this.
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const hold = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock
        ?.request("screen")
        .then((l) => (gone ? void l.release() : (lock = l)))
        .catch(() => {});
    };
    hold();
    document.addEventListener("visibilitychange", hold);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", hold);
      lock?.release().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const first = before.current === null;
    if (before.current === step) return;
    before.current = step;
    if (first) window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    if (!first) heading.current?.scrollIntoView({ block: "nearest" });
  }, [step]);

  return (
    <article>
      <div className="scene den" style={scene.where === "yard" ? { background: "linear-gradient(#5fa8df, #c5e8f8)" } : undefined}>
        {scene.where === "yard" && <SkyArt />}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-6 sm:px-5 sm:pt-8">
          <div className="max-w-3xl rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-green)] sm:p-7">
            <p className="text-base font-bold text-muted">
              Activity: {item.time}. Players: {item.who}.
            </p>
            <h1 className="mt-1 text-3xl sm:text-5xl">{item.title}</h1>
            {step === 0 && (
              <p className="mt-3 text-xl">
                <strong className="font-display">Ping: </strong>
                {scene.brief}
              </p>
            )}
          </div>
        </div>
        <Bench where={scene.where} slug={item.slug} built={made && end ? 1 : (Math.min(step, n) / n) * 0.9}>
          <Ping happy={made && end} size={96} />
        </Bench>
      </div>

      <div className="den-work max-w-3xl">
        <ol className="mb-5 flex gap-2" aria-hidden>
          {item.steps.map((s, i) => (
            <li key={s} className={`h-3 flex-1 rounded-full border-2 border-ink ${i < step ? "bg-pair-green" : "bg-surface"}`} />
          ))}
        </ol>

        <div key={step} className="rise">
          <h2 ref={heading} tabIndex={-1} className="scroll-mt-20 text-3xl outline-none">
            {step === 0 ? "Get your things" : end ? "Think about it" : `Step ${step} of ${n}`}
          </h2>

          {step === 0 && (
            <>
              <p className="mt-2">Tick each thing as you find it.</p>
              <ul className="mt-3 space-y-2">
                {item.need.map((thing) => (
                  <li key={thing}>
                    <label className="flex cursor-pointer items-center gap-4 rounded-lg border-2 border-ink bg-surface px-4 py-3 text-xl">
                      <input type="checkbox" className="h-6 w-6 flex-none" checked={packed.includes(thing)} onChange={() => setPacked(packed.includes(thing) ? packed.filter((p) => p !== thing) : [...packed, thing])} />
                      {thing}
                    </label>
                  </li>
                ))}
              </ul>
              <p role="status" className="mt-3 min-h-[1.6em] font-bold">
                {packed.length === item.need.length && "You have it all. Let us go!"}
              </p>
            </>
          )}

          {step > 0 && !end && (
            <div data-read className="mt-3">
              <p className="text-2xl leading-snug sm:text-3xl">{item.steps[step - 1]}</p>
            </div>
          )}
          {step > 0 && !end && scene.seconds?.[0] === step && <Countdown seconds={scene.seconds[1]} />}
          {step > 0 && <Extra item={item} />}

          {end && (
            <>
              <div data-read className="mt-3">
                <p className="text-2xl leading-snug">{item.ask}</p>
              </div>
              <details className="mt-4 rounded-lg border-2 border-ink bg-surface">
                <summary className="cursor-pointer px-4 py-3 font-bold">Show the answer</summary>
                <p className="px-4 pb-4 text-xl">{item.answer}</p>
              </details>
              <ActivityTick slug={item.slug} title={item.title} />
              <div role="status">
                {made && (
                  <div className="pop relative mt-5 border-l-8 border-pair-green bg-surface px-5 py-4">
                    <p className="text-xl">
                      <strong className="font-display">Ping: </strong>
                      {scene.done}
                    </p>
                    <p className="mt-2">It is on your shelf in the den now.</p>
                    <Burst />
                  </div>
                )}
              </div>
              <p className="mt-5">
                Goes with the lesson{" "}
                <Link href={`/learn/${item.lesson}`} className="font-bold underline underline-offset-4">
                  {lesson}
                </Link>
                .
              </p>
            </>
          )}
        </div>

        <nav aria-label="Steps" className="mt-7 mb-6 flex flex-wrap gap-3">
          {!end && (
            <a className="btn text-xl" href={href(step + 1)}>
              {step === 0 ? "Start" : step === n ? "We are done" : "Next step"}
            </a>
          )}
          {step > 0 && (
            <a className="btn btn-quiet text-xl" href={href(step - 1)}>
              Back
            </a>
          )}
          <a className={end ? "btn text-xl" : "btn btn-quiet text-xl"} href="#shelf">
            {end ? "See the shelf" : "Leave"}
          </a>
          {step === 0 && <PrintButton>Print this one</PrintButton>}
        </nav>
        {step > 0 && <ReadAloud key={`read ${step}`} />}
      </div>
    </article>
  );
}

// The code or the table of words, which has to stay in sight on every step.
function Extra({ item }: { item: Activity }) {
  return (
    <>
      {item.code && <pre className="mt-5 w-fit max-w-full rounded-lg border-2 border-ink bg-panel px-5 py-3 font-mono text-xl leading-snug font-bold">{item.code.join("\n")}</pre>}
      {item.grid && (
        <table className="mt-5 border-collapse bg-surface text-center text-base">
          <caption className="sr-only">Words to pick with two dice</caption>
          <thead>
            <tr>
              {item.grid[0].map((cell, i) =>
                i ? (
                  <th key={i} scope="col" className="border-2 border-line bg-panel px-1.5 py-1 sm:px-4">
                    {cell}
                  </th>
                ) : (
                  <td key={i} />
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {item.grid.slice(1).map(([row, ...words]) => (
              <tr key={row}>
                <th scope="row" className="border-2 border-line bg-panel px-1.5 py-1 sm:px-4">
                  {row}
                </th>
                {words.map((word) => (
                  <td key={word} className="border-2 border-line px-1 py-1 sm:px-4">
                    {word}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

// A clock for a step that has to last a set time. It goes by the real time, so a slow page does not slow it down.
function Countdown({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  const [ends, setEnds] = useState<number | null>(null);
  useEffect(() => {
    if (ends === null) return;
    const timer = setInterval(() => {
      const now = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
      setLeft(now);
      if (now === 0) setEnds(null);
    }, 200);
    return () => clearInterval(timer);
  }, [ends]);
  return (
    <div className="mt-5 flex flex-wrap items-center gap-5 rounded-xl border-2 border-ink bg-surface p-4">
      <p className="min-w-[2ch] text-center font-mono text-6xl font-bold" aria-hidden>
        {left}
      </p>
      <button
        className="btn"
        disabled={ends !== null}
        onClick={() => {
          setLeft(seconds);
          setEnds(Date.now() + seconds * 1000);
        }}
      >
        {left === seconds ? "Start the clock" : left ? "Go!" : "Once more"}
      </button>
      <p role="status" className="font-bold">
        {left === 0 && "Time is up!"}
      </p>
    </div>
  );
}

function Sheet({ item: a, lesson }: { item: Activity; lesson: string }) {
  return (
    <section className="sheet">
      <h2 className="text-3xl">{a.title}</h2>
      <p className="mt-1 text-base text-muted">
        {a.time}. Players: {a.who}.
      </p>
      <h3 className="mt-5 text-xl">You need</h3>
      <ul className="mt-1 list-disc pl-6">
        {a.need.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <Extra item={a} />
      <h3 className="mt-5 text-xl">What to do</h3>
      <ol className="mt-1 list-decimal space-y-2 pl-6">
        {a.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <h3 className="mt-5 text-xl">Think about it</h3>
      <p className="mt-1">{a.ask}</p>
      <p className="mt-4 text-base">Goes with the lesson {lesson}.</p>
    </section>
  );
}
