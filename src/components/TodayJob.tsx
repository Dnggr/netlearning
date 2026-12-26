"use client";
import Link from "next/link";
import { useRef } from "react";
import { setToday, useClock, useNow, useProgress } from "@/lib/progress";
import { findJob, isDone, type Job, type Kind, line, pickJob, skyAt, type Things, turnFor } from "@/lib/today";
import { Burst } from "./Burst";
import { useCourse, useLessons, useNextLesson, usePaths } from "./Course";
import { CityArt, Ping, SkyArt } from "./TodayScene";

const labels: Record<Kind, string> = { lesson: "A lesson", case: "A case to solve", review: "A case to try again", activity: "Something to make or play", quiz: "A mission quiz" };
const go: Record<Kind, string> = { lesson: "Open the lesson", case: "Open the case", review: "Open the case", activity: "Show me how", quiz: "Start the quiz" };

export function TodayJob({ cases, activities }: Pick<Things, "cases" | "activities">) {
  const p = useProgress();
  const now = useNow();
  const { day, hour } = useClock();
  const { next } = useNextLesson();
  const all = useLessons();
  const course = useCourse();
  const paths = usePaths();
  const things: Things = {
    next: next?.id,
    lessons: all,
    modules: course.map((m) => ({ slug: m.slug, title: m.title, lessons: m.lessons.map((l) => `${m.slug}/${l.slug}`) })),
    cases,
    activities,
  };

  const kept = p.today?.day === day ? p.today : undefined;
  const turn = turnFor(p, day);
  const skip = kept?.skip ?? [];
  const taken = kept?.id ? findJob(things, kept.id, p, now) : undefined;
  const job = taken ?? pickJob(things, p, now, turn, skip);
  const done = !!(taken && kept && isDone(taken.id, kept.at, p));

  // The city belongs to the path that the learner is on: its lessons, and all cases and activities.
  const path = paths.find((x) => x.lessons.some((l) => l.id === next?.id)) ?? paths[0];
  const ids = [...path.lessons.map((l) => l.id), ...cases.map((c) => `case/${c.slug}`), ...activities.map((a) => `activity/${a.slug}`)];
  const have = new Set(p.done);
  const lit = ids.filter((id) => have.has(id)).length;

  const save = (id: string, moreTurns: number, skipped: string[]) => setToday({ day, id, turn: turn + moreTurns, skip: skipped, seen: false });
  const sky = day ? skyAt(hour) : "night";
  const top = useRef<HTMLHeadingElement>(null);
  const other = job && pickJob(things, p, now, turn + 1, [...skip, job.id]);

  const swap = () => {
    if (!job || !other) return;
    // On the last choice the button goes away, so move a keyboard user to the top of the card.
    if (!pickJob(things, p, now, turn + 2, [...skip, job.id, other.id])) top.current?.focus();
    save("", 1, [...skip, job.id]);
  };

  return (
    <div className={`today-scene today-${sky}`}>
      <SkyArt sky={sky} />
      <div className="relative mx-auto flex min-h-[26rem] w-full max-w-3xl flex-col items-center gap-2 px-4 pt-8 pb-6 sm:flex-row sm:items-end sm:gap-6 sm:pt-14">
        <Ping happy={done || (!!day && !job)} sky={sky} />
        <div className="w-full flex-1 rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-orange)] sm:p-7">
          <h1 ref={top} tabIndex={-1} className="text-base font-bold text-muted outline-none">{done ? "Message from Ping: job done!" : "What should I do today?"}</h1>
          {!day ? (
            <p className="mt-3 min-h-56">Ping is looking at the city...</p>
          ) : done ? (
            <Done job={taken!} more={other && (() => (top.current?.focus(), save("", 1, [...skip, taken!.id])))} />
          ) : job ? (
            <Brief job={job} accept={() => (taken ? undefined : save(job.id, 0, skip))} swap={other && swap} />
          ) : skip.length ? (
            <>
              <p className="mt-3 text-xl">That was all I had for you. Shall we look at them once more?</p>
              <button className="btn mt-5" onClick={() => (top.current?.focus(), save("", 0, []))}>
                Show me again
              </button>
            </>
          ) : (
            <>
              <p className="mt-3 text-xl">Agent, you did it all! There is no job left in this city. Now teach someone else.</p>
              <Link className="btn mt-5" href="/daily">
                Do the Daily five
              </Link>
            </>
          )}
        </div>
      </div>
      <p className="relative mx-auto mb-3 w-fit rounded-full border-2 border-ink bg-surface px-4 py-1 text-base font-bold">
        {day ? `${lit} of ${ids.length} windows lit` : "The city is waking up"}
      </p>
      <CityArt total={ids.length} lit={lit} />
    </div>
  );
}

// The buttons stay in place when the job changes, so that a keyboard user keeps their place.
function Brief({ job, accept, swap }: { job: Job; accept: () => void; swap?: () => void }) {
  return (
    <>
      <div aria-live="polite">
        <div key={job.id}>
          <p className="rise mt-3 text-xl">{line(job)}</p>
          <div className="rise mt-5 border-l-8 border-pair-orange pl-4" style={{ animationDelay: "350ms" }}>
            <p className="text-base text-muted">
              {labels[job.kind]}, {job.time}
            </p>
            <h2 className="text-3xl">{job.title}</h2>
          </div>
        </div>
      </div>
      <div className="rise mt-6 flex flex-wrap items-center gap-3" style={{ animationDelay: "700ms" }}>
        <Link className="btn text-xl" href={job.href} transitionTypes={["nav-forward"]} onClick={accept}>
          {go[job.kind]}
        </Link>
        {swap && (
          <button className="btn btn-quiet" onClick={swap}>
            Not this one
          </button>
        )}
      </div>
    </>
  );
}

function Done({ job, more }: { job: Job; more?: () => void }) {
  return (
    <>
      <p className="pop relative mt-3 w-fit text-3xl font-bold">
        Well done, agent!
        <Burst />
      </p>
      <p className="mt-2">
        You did: <strong>{job.title}</strong>. {job.kind === "lesson" || job.kind === "case" || job.kind === "activity" ? "Look down at the city. A new window is lit!" : "The city is proud of you."}
      </p>
      <p className="mt-3">That is all for today. Go and play! There is no streak to lose here. The city will wait for you.</p>
      {more && (
        <button className="btn btn-quiet mt-5" onClick={more}>
          I want one more
        </button>
      )}
    </>
  );
}
