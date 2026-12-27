"use client";
import { kindOf } from "@/content/tracks";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { OutlineModule } from "@/content/types";
import { challenges } from "@/lab/challenges";
import { useHash } from "@/lib/hash";
import { useProgress } from "@/lib/progress";
import { duration } from "@/lib/time";
import { wires, wireStyle } from "@/lib/wire";
import { useCourse, useNextLesson, usePaths } from "./Course";
import { LessonList } from "./LessonList";
import { TrackArt } from "./TrackArt";

// Heading: the level of the title, which depends on whether the subject is split into groups.
function ModuleCard({ module: m, Heading }: { module: OutlineModule; Heading: "h3" | "h4" }) {
  const { done, quiz } = useProgress();
  const count = m.lessons.filter((l) => done.includes(`${m.slug}/${l.slug}`)).length;
  const passed = quiz[m.slug] >= 70;
  return (
    <li className="card card-lift relative flex flex-col overflow-hidden p-5 pl-10">
      <span className="absolute inset-y-0 left-0 w-5 border-r-2 border-ink" style={wireStyle(wires[(m.number - 1) % wires.length])} aria-hidden />
      <p className="flex flex-wrap items-center gap-2 text-base text-muted">
        {m.label}
        <span className="chip text-ink">{m.level}</span>
        <span className="chip text-ink">{duration(m.minutes)}</span>
        {passed && <span className="chip border-pair-green text-ink">Quiz passed</span>}
      </p>
      <Heading className="mt-2 font-display text-3xl leading-tight font-bold tracking-tight">
        <Link href={`/learn/${m.slug}`} transitionTypes={["nav-forward"]} className="underline-offset-4 hover:underline">
          {m.title}
        </Link>
      </Heading>
      <p className="mt-2">{m.summary}</p>
      <div className="mt-4 flex items-center gap-3">
        <span className={`led ${count === m.lessons.length ? "led-on" : ""}`} aria-hidden />
        <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-panel">
          <div className="h-full bg-pair-green transition-[width] duration-700" style={{ width: `${(count / m.lessons.length) * 100}%` }} />
        </div>
        <span className="text-base font-bold whitespace-nowrap">
          {count} of {m.lessons.length} lessons
        </span>
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer font-bold">Show the lessons</summary>
        <div className="pop mt-3 ml-2 text-base">
          <LessonList slug={m.slug} times />
        </div>
      </details>
      <div className="mt-5">
        <Link href={`/learn/${m.slug}`} transitionTypes={["nav-forward"]} className="btn btn-quiet" aria-label={`Open the ${kindOf(m.slug)} ${m.title}`}>
          Open the {kindOf(m.slug)}
        </Link>
      </div>
    </li>
  );
}

export function CourseList() {
  const course = useCourse();
  const paths = usePaths();
  const { done, quiz } = useProgress();
  const hash = useHash();
  const { started, next } = useNextLesson();
  // The one in the address, or else the one that the learner is on.
  const shown = (paths.find((p) => p.track.id === hash) ?? paths.find((p) => started && p.lessons.some((l) => l.id === next?.id)) ?? paths[0]).track;
  const solved = challenges.filter((c) => done.includes(`lab/${c.slug}`)).length;

  return (
    <>
      {/* One path at a time. The address says which, so that a link such as /courses#linux opens it. */}
      <nav aria-label="Subjects" className="path-tabs">
        {paths.map(({ track, lessons }) => {
          const finished = lessons.filter((lesson) => done.includes(lesson.id)).length;
          return (
            <a key={track.id} href={`#${track.id}`} aria-current={track === shown ? "true" : undefined} className="path-tab" style={{ "--track": `var(--color-pair-${track.color})` } as CSSProperties}>
              <span className="block font-display text-xl font-bold sm:text-2xl">{track.name}</span>
              <span className="block text-base">
                {finished} of {lessons.length} lessons
              </span>
            </a>
          );
        })}
      </nav>
      <noscript>
        <style>{".path[hidden]{display:block!important}"}</style>
      </noscript>

      {paths.map(({ track, modules }) => (
        <section key={track.id} id={track.id} hidden={track !== shown} className="path mb-16 scroll-mt-24">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-6">
            <TrackArt track={track.id} className="h-20 w-40 flex-none" />
            <div className="min-w-0 flex-1 basis-80">
              <h2 className="text-4xl sm:text-5xl">{track.name}</h2>
              <p className="mt-1 font-bold">{track.tagline}</p>
              <p className="mt-1 max-w-[62ch]">{track.intro}</p>
              <p className="mt-1 text-muted">
                {modules.length} {track.id === "junior" ? "missions" : "modules"}, about {duration(modules.reduce((sum, m) => sum + m.minutes, 0))} in all.
              </p>
              {track.id === "junior" && (
                <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-bold underline underline-offset-4">
                  <Link href="/daily">Daily five</Link>
                  <Link href="/certificate">Your certificate</Link>
                  <Link href="/grown-ups">For parents and teachers</Link>
                </p>
              )}
            </div>
          </div>
          {track.groups.map((group) => (
            <div key={group.title} className="mt-8">
              {track.groups.length > 1 && <h3 className="text-3xl">{group.title}</h3>}
              <p className="mt-2 mb-5 max-w-[62ch]">{group.intro}</p>
              <ol className="grid items-start gap-6 md:grid-cols-2">
                {group.modules.map((slug) => {
                  const m = course.find((item) => item.slug === slug);
                  return m && <ModuleCard key={slug} module={m} Heading={track.groups.length > 1 ? "h4" : "h3"} />;
                })}
              </ol>
            </div>
          ))}
        </section>
      ))}

      <section>
        <h2 className="mb-6 text-4xl">Practice</h2>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <Link href="/lab" className="card p-5">
            <h3 className="text-3xl">The lab</h3>
            <p className="mt-2">Build your own network: place devices, cable them, set addresses and send a ping.</p>
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 font-bold">
              <span className="flex flex-wrap gap-1.5" aria-hidden>
                {challenges.map((c) => (
                  <span key={c.slug} className={`led ${done.includes(`lab/${c.slug}`) ? "led-on" : ""}`} />
                ))}
              </span>
              <span className="whitespace-nowrap">
                {solved} of {challenges.length} challenges solved
              </span>
            </p>
          </Link>
          <Link href="/exam" className="card border-dashed p-5">
            <p className="text-base text-muted">Optional</p>
            <h3 className="text-3xl">Test yourself</h3>
            <p className="mt-2">A timed test on one subject or all of them. It is not required and does not count towards your progress.</p>
            <p className="mt-4 font-bold">{quiz.exam === undefined ? "Not taken yet" : `Best score ${quiz.exam}%`}</p>
          </Link>
        </div>
      </section>
    </>
  );
}
