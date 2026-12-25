"use client";
import Link from "next/link";
import { challenges } from "@/lab/challenges";
import { useProgress } from "@/lib/progress";
import { wires, wireStyle } from "@/lib/wire";
import { useCourse, useLessons, useNextLesson, usePaths } from "./Course";
import { TrackArt } from "./TrackArt";

// Sends the learner on from the lesson they finished last.
export function ContinueButton() {
  const { started, next } = useNextLesson();
  if (!next)
    return (
      <Link className="btn text-xl" href="/lab">
        Every lesson done. Open the lab
      </Link>
    );
  return (
    <Link className="btn text-xl whitespace-normal" href={next.href} transitionTypes={["nav-forward"]}>
      {started ? `Continue: ${next.title}` : "Start the first lesson"}
    </Link>
  );
}

// The Explorers path and the three subjects, each with its own progress and its own way in.
export function TrackCards() {
  const paths = usePaths();
  const { done } = useProgress();
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {paths.map(({ track, modules, lessons }) => {
        const finished = lessons.filter((lesson) => done.includes(lesson.id)).length;
        const next = lessons.find((lesson) => !done.includes(lesson.id));
        return (
          <article key={track.id} className="card card-lift relative flex flex-col overflow-hidden p-5 pt-7">
            <span className="absolute inset-x-0 top-0 h-2.5 border-b-2 border-ink" style={{ background: `var(--color-pair-${track.color})` }} aria-hidden />
            <TrackArt track={track.id} />
            <h3 className="mt-4 text-3xl">{track.name}</h3>
            <p className="mt-1 font-bold">{track.tagline}</p>
            <p className="mt-2 flex-1 text-base">{track.intro}</p>
            <p className="mt-4 text-base text-muted">
              {modules.length} modules, {lessons.length} lessons
            </p>
            <div className="mt-1 flex items-center gap-3">
              <span className={`led ${finished === lessons.length ? "led-on" : ""}`} aria-hidden />
              <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-panel">
                <div className="h-full transition-[width] duration-700" style={{ width: `${(finished / lessons.length) * 100}%`, background: `var(--color-pair-${track.color})` }} />
              </div>
              <span className="text-base font-bold whitespace-nowrap">
                {finished} of {lessons.length}
              </span>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {next && (
                <Link className="btn" href={next.href} transitionTypes={["nav-forward"]} aria-label={`${finished ? "Continue" : "Start"} ${track.name}: ${next.title}`}>
                  {finished ? "Continue" : "Start"}
                </Link>
              )}
              <Link className="btn btn-quiet" href={`/courses#${track.id}`} aria-label={`See the modules: ${track.name}`}>
                See the modules
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function HomePanels() {
  const course = useCourse();
  const lessons = useLessons();
  const { done, quiz } = useProgress();
  const lessonsDone = lessons.filter((lesson) => done.includes(lesson.id)).length;
  const solved = challenges.filter((c) => done.includes(`lab/${c.slug}`)).length;
  // One bar per module, coloured like the wires of a network cable.
  const bars = course.map((m) => m.lessons.filter((l) => done.includes(`${m.slug}/${l.slug}`)).length / m.lessons.length);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Link href="/progress" className="card p-5">
        <div className="flex h-28 items-end gap-1" aria-hidden>
          {bars.map((fraction, i) => (
            <span key={i} className="flex h-full flex-1 items-end overflow-hidden rounded-t border-2 border-ink bg-panel">
              <span className="w-full transition-[height] duration-700" style={{ ...wireStyle(wires[i % wires.length]), height: `${Math.max(8, fraction * 100)}%` }} />
            </span>
          ))}
        </div>
        <h3 className="mt-4 text-3xl">Your progress</h3>
        <p className="mt-1">One bar for each of the {course.length} modules. See what you have earned, and save a copy to carry to another device.</p>
        <p className="mt-3 font-bold">
          {lessonsDone} of {lessons.length} lessons done
        </p>
      </Link>

      <Link href="/lab" className="card p-5">
        <svg viewBox="0 0 240 112" className="h-28 w-full" aria-hidden>
          <path d="M30 80H120L210 30M120 80L210 90" fill="none" stroke="var(--ink)" strokeWidth={3} />
          {[
            [30, 80],
            [210, 30],
            [210, 90],
          ].map(([x, y]) => (
            <rect key={y + x} x={x - 14} y={y - 11} width={28} height={22} rx={3} fill="var(--surface)" stroke="var(--ink)" strokeWidth={2.5} />
          ))}
          <circle cx={120} cy={80} r={15} fill="var(--surface)" stroke="var(--ink)" strokeWidth={2.5} />
          <circle className="motion-only" r={7} fill="#e8731a" stroke="var(--ink)" strokeWidth={2}>
            <animateMotion dur="3s" repeatCount="indefinite" path="M30 80H120L210 30L120 80Z" />
          </circle>
        </svg>
        <h3 className="mt-4 text-3xl">Lab</h3>
        <p className="mt-1">Build a network, break it, and send a ping that tells you why it failed.</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 font-bold">
          <span className="flex gap-1.5" aria-hidden>
            {challenges.map((c) => (
              <span key={c.slug} className={`led ${done.includes(`lab/${c.slug}`) ? "led-on" : ""}`} />
            ))}
          </span>
          <span className="whitespace-nowrap">
            {solved} of {challenges.length} challenges solved
          </span>
        </p>
      </Link>

      <Link href="/exam" className="card p-5">
        <svg viewBox="0 0 240 112" className="h-28 w-full" aria-hidden>
          <circle cx={120} cy={56} r={46} fill="var(--surface)" stroke="var(--ink)" strokeWidth={3} />
          {[0, 90, 180, 270].map((turn) => (
            <path key={turn} d="M120 14v9" stroke="var(--ink)" strokeWidth={3} transform={`rotate(${turn} 120 56)`} />
          ))}
          <g className="spin-slow" style={{ transformOrigin: "120px 56px", transformBox: "view-box" }}>
            <path d="M120 56V22" stroke="#e8731a" strokeWidth={5} strokeLinecap="round" />
          </g>
          <circle cx={120} cy={56} r={5} fill="var(--ink)" />
        </svg>
        <h3 className="mt-4 text-3xl">Test yourself</h3>
        <p className="mt-1">Optional. A timed test on one path or all three subjects, with a full review at the end.</p>
        <p className="mt-3 font-bold">{quiz.exam === undefined ? "Not taken yet" : `Best score ${quiz.exam}%`}</p>
      </Link>
    </div>
  );
}
