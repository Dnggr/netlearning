"use client";
import { useEffect, useRef } from "react";
import { Ping, PlaceArt } from "@/components/Scene";
import { useHash } from "@/lib/hash";
import { useProgress } from "@/lib/progress";
import { Bench } from "./Bench";
import { challenges } from "./challenges";
import { jobs } from "./jobs";

// The control room, or the job that the address names: /lab#the-typo. The empty room is /lab#free.
// `lessons` gives the title of each lesson that a job points at.
export function Lab({ lessons }: { lessons: Record<string, string> }) {
  const hash = useHash();
  const { done } = useProgress();
  const solved = (slug: string) => done.includes(`lab/${slug}`);
  const at = challenges.findIndex((c) => c.slug === hash);

  if (hash === "free") return <Bench key="free" />;
  if (at >= 0) {
    const challenge = challenges[at];
    const job = jobs[challenge.slug];
    // The next one not solved yet, going round to the start.
    const next = [...challenges.slice(at + 1), ...challenges.slice(0, at)].find((c) => !solved(c.slug));
    return <Bench key={challenge.slug} challenge={challenge} job={job} number={at + 1} lesson={lessons[job.lesson]} next={next} />;
  }
  return <ControlRoom solved={solved} back={hash === "jobs"} />;
}

const groups = [
  { title: "Start here", about: "Never seen a network? Do these five first. They take a few minutes each.", jobs: challenges.filter((c) => c.starter) },
  { title: "City repairs", about: "Bigger places and harder faults. People who do this for a job use the same skills. A warm-up comes before each of the hard ones.", jobs: challenges.filter((c) => !c.starter) },
];

// A wall of screens, one for each place. A screen is dark until the network there works.
function ControlRoom({ solved, back }: { solved: (slug: string) => boolean; back: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!back) return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [back]);
  const count = challenges.filter((c) => solved(c.slug)).length;
  const next = challenges.find((c) => !solved(c.slug));

  return (
    <div className="scene lab-room">
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-12 sm:px-5 sm:pt-8">
        <div className="flex items-end gap-6">
          <div className="max-w-3xl min-w-0 flex-1 rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-blue)] sm:p-7">
            <h1 ref={heading} tabIndex={-1} className="text-4xl sm:text-5xl">
              The lab
            </h1>
            <p className="mt-3 text-xl">
              <strong className="font-display">Ping: </strong>
              {next
                ? `${challenges.length} places in the city have lost their network. Pick a screen, go there, and get a ping through. You can not break a thing!`
                : `All ${challenges.length} places are online, and that was you! Go to the empty room and build something of your own.`}
            </p>
            <p className="mt-4 text-xl font-bold">
              {count} of {challenges.length} back online
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {next && (
                <a className="btn whitespace-normal" href={`#${next.slug}`}>
                  {count ? "Next job" : "First job"}: {next.title}
                </a>
              )}
              <a className={next ? "btn btn-quiet" : "btn"} href="#free">
                Build your own
              </a>
            </div>
          </div>
          <Ping happy={count > 0} className="hidden h-48 w-48 lg:block" />
        </div>

        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="mt-10 text-3xl text-white sm:text-4xl">{group.title}</h2>
            <p className="mt-1 text-xl text-white">{group.about}</p>
            <ol className="mt-5 grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {group.jobs.map((c) => {
                const job = jobs[c.slug];
                const on = solved(c.slug);
                return (
                  <li key={c.slug} className="flex">
                    <a href={`#${c.slug}`} className={`lab-screen ${on ? "lab-screen-on" : ""}`}>
                      <svg viewBox="0 0 360 200" className="block w-full" aria-hidden>
                        <PlaceArt place={job.place} lit={on ? 1 : 0} at={{ x: 45, y: 38, width: 270 }} />
                        <path d="M0 188h360v12H0z" fill="#0b1526" />
                        {!on && (
                          <g className="twinkle">
                            <circle cx={326} cy={34} r={17} fill="#d43d2a" stroke="#0b1526" strokeWidth={3} />
                            <path d="M326 25v10M326 41v1" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
                          </g>
                        )}
                        {on && (
                          <g>
                            <circle cx={326} cy={34} r={17} fill="#2e9b57" stroke="#0b1526" strokeWidth={3} />
                            <path d="m318 34 6 7 11-13" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
                          </g>
                        )}
                      </svg>
                      <span className="lab-label">
                        <span className="block text-base">
                          {job.where}: {on ? "online" : "no network"}
                          {c.warmup ? ", a warm-up" : ""}
                        </span>
                        <strong className="block font-display text-2xl leading-tight">
                          {challenges.indexOf(c) + 1}. {c.title}
                        </strong>
                        <span className="block text-base">You learn: {job.skill.replace(/^[A-Z](?=[a-z])/, (l) => l.toLowerCase())}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
