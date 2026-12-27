"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { finale, FINALE_PLACES } from "@/content/finale";
import { challenges } from "@/lab/challenges";
import { casesSolved, PASS } from "@/lib/awards";
import { hasFinale, lessonsLeft, LIT } from "@/lib/finale";
import { markDone, useProgress } from "@/lib/progress";
import { play } from "@/lib/sound";
import { useLessons, useCourse, useNextLesson, usePaths } from "./Course";
import { PrintCertificate } from "./PrintCertificate";
import { Ping, PlaceArt, SkyArt } from "./Scene";

const ALL = FINALE_PLACES.length;
const rockets = [
  { left: 14, top: 26, color: "#ffd35c" },
  { left: 72, top: 16, color: "#ff8a5c" },
  { left: 44, top: 12, color: "#7fd6a0" },
  { left: 88, top: 34, color: "#8ab8ff" },
  { left: 28, top: 10, color: "#ff9ad0" },
];

// The end of the whole course. The learner throws the switch, and the city lights up one place at a time.
export function Finale({ cases, activities }: { cases: number; activities: number }) {
  const p = useProgress();
  const lessons = useLessons();
  const ids = lessons.map((l) => l.id);
  const [step, setStep] = useState<number | null>(null);
  const after = useRef<HTMLDivElement>(null);

  const open = hasFinale(p, ids);
  // Someone who comes back finds the lights still on.
  const lit = step ?? (p.done.includes(LIT) ? ALL : 0);
  const running = step !== null && step < ALL;
  const finished = open && lit === ALL;
  const fresh = finished && step !== null;

  useEffect(() => {
    if (step === null || step >= ALL) return;
    const timer = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 < ALL) return play("tap");
      play("award");
      markDone(LIT);
    }, 450);
    return () => clearTimeout(timer);
  }, [step]);

  const start = () => {
    play("send");
    setStep(matchMedia("(prefers-reduced-motion: reduce)").matches ? ALL - 1 : 0);
  };

  const left = lessonsLeft(p, ids);
  return (
    <>
      <div className="scene finale print:hidden">
        <SkyArt />
        {fresh && (
          <div className="motion-only" aria-hidden>
            {rockets.map((r, i) => (
              <span key={r.left} className="firework" style={{ left: `${r.left}%`, top: `${r.top}%`, color: r.color, "--wait": `${i * 0.55}s` } as CSSProperties}>
                {Array.from({ length: 14 }, (_, n) => (
                  <i key={n} style={{ "--turn": `${(n * 360) / 14}deg` } as CSSProperties} />
                ))}
              </span>
            ))}
          </div>
        )}
        <div className="relative mx-auto w-full max-w-6xl px-4 pt-8 sm:px-5 sm:pt-12">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-end sm:gap-6">
            <Ping happy={finished} className="h-28 w-28 sm:h-40 sm:w-40" />
            <div className="w-full max-w-3xl flex-1 rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-orange)] sm:p-7">
              <h1 className="text-4xl sm:text-5xl">{!open ? "The big switch" : finished ? "The whole city is lit!" : "You did every lesson!"}</h1>
              <p role="status" className="mt-3 text-xl">
                <strong className="font-display">Ping: </strong>
                {!open ? finale.locked : running ? finale.waking : finished ? finale.thanks : finale.ready}
              </p>
              {open ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button className={`btn text-xl ${finished ? "btn-quiet" : ""}`} disabled={running} onClick={start}>
                    {finished ? "Throw the switch again" : "Throw the big switch"}
                  </button>
                  {finished && (
                    <button className="btn text-xl" onClick={() => after.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
                      Get my certificate
                    </button>
                  )}
                </div>
              ) : (
                <Locked done={ids.length - left} total={ids.length} />
              )}
            </div>
          </div>
          <div className="finale-city" role="img" aria-label={finished ? "The city with every light on" : `The city at night, with ${lit} of ${ALL} places lit`}>
            {FINALE_PLACES.map((place, i) => (
              <svg key={place} viewBox="0 0 360 206" className={open && i < lit ? "finale-on" : ""}>
                <PlaceArt place={place} lit={open && i < lit ? 1 : 0} at={{ x: 0, y: 0, width: 360 }} />
              </svg>
            ))}
          </div>
        </div>
      </div>
      {finished && (
        <div ref={after} className="scroll-mt-20 pt-10 print:pt-0">
          <h2 className="mb-2 text-4xl print:hidden">Your certificate</h2>
          <p className="mb-6 max-w-[62ch] print:hidden">This is just for fun. It is not a real exam, but you did all the work for it.</p>
          <PrintCertificate did="has finished every lesson in the whole course and is now a" title="Keeper of the Network">
            {finale.certificate}
          </PrintCertificate>
          <WhatNext cases={cases} activities={activities} />
        </div>
      )}
    </>
  );
}

function Locked({ done, total }: { done: number; total: number }) {
  const paths = usePaths();
  const have = useProgress().done;
  const { started, next } = useNextLesson();
  return (
    <>
      <p className="mt-4 text-xl font-bold">
        {done} of {total} lessons done
      </p>
      <ul className="mt-2 space-y-1">
        {paths.map(({ track, lessons }) => {
          const n = lessons.filter((l) => have.includes(l.id)).length;
          return (
            <li key={track.id} className="flex items-center gap-3">
              <span className={`led ${n === lessons.length ? "led-on" : ""}`} aria-hidden />
              {track.name}: {n} of {lessons.length}
            </li>
          );
        })}
      </ul>
      {next && (
        <Link className="btn mt-5 whitespace-normal" href={next.href} transitionTypes={["nav-forward"]}>
          {started ? `Continue: ${next.title}` : "Start the first lesson"}
        </Link>
      )}
    </>
  );
}

// What there is still to do, with how far the learner has got.
function WhatNext({ cases, activities }: { cases: number; activities: number }) {
  const p = useProgress();
  const course = useCourse();
  const quizzes = course.filter((m) => p.quiz[m.slug] >= PASS).length;
  const count = (kind: string) => p.done.filter((id) => id.startsWith(`${kind}/`)).length;
  const labs = challenges.filter((c) => p.done.includes(`lab/${c.slug}`)).length;
  const jobs = [
    { href: "/progress", title: "Show what you know", text: "There is a quiz at the end of each module. See which ones you have not passed yet.", have: quizzes, of: course.length, what: "quizzes passed" },
    { href: "/lab", title: "Fix the lab", text: "Real faults, and you find them. This is what people do at work.", have: labs, of: challenges.length, what: "jobs done" },
    { href: "/cases", title: "Be a detective", text: "Look for clues and find out what went wrong. Solve 40 for one more certificate.", have: casesSolved(p), of: cases, what: "cases solved" },
    { href: "/activities", title: "Teach someone", text: "Do one of these with a friend or at home. If you can teach it, you know it.", have: count("activity"), of: activities, what: "activities done" },
  ];
  return (
    <section className="mt-14 print:hidden">
      <h2 className="text-4xl">What now?</h2>
      <p className="mt-2 max-w-[62ch]">You do not have to stop here. These are open to you.</p>
      <ul className="mt-5 grid gap-5 sm:grid-cols-2">
        {jobs.map((job) => (
          <li key={job.href} className="flex">
            <Link href={job.href} className="card w-full p-5">
              <h3 className="text-2xl">{job.title}</h3>
              <p className="mt-1">{job.text}</p>
              <p className="mt-3 flex items-center gap-2 font-bold">
                <span className={`led ${job.have >= job.of ? "led-on" : ""}`} aria-hidden />
                {job.have} of {job.of} {job.what}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-[62ch]">
        Older, and want this as a job? Try the{" "}
        <Link href="/exam" className="font-bold underline underline-offset-4">
          timed test
        </Link>{" "}
        and look at{" "}
        <Link href="/learn/getting-hired" className="font-bold underline underline-offset-4">
          Getting hired
        </Link>{" "}
        again. A real exam, such as the CCNA, is booked and paid for somewhere else.
      </p>
    </section>
  );
}
