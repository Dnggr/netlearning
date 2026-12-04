"use client";
import Link from "next/link";
import { modules } from "@/content";
import { challenges } from "@/lab/challenges";
import { useProgress } from "@/lib/progress";
import { wires, wireStyle } from "@/lib/wire";
import { LessonList } from "./LessonList";

const groups = [
  { title: "Foundations", intro: "Start here. How networks work, from the cable up to finding faults.", from: 0, to: 6 },
  { title: "Build and design", intro: "Plan a network, configure the equipment, and reason from symptom to fix.", from: 6, to: 9 },
  { title: "Certification", intro: "The extra topics and the study plan for the CCNA exam.", from: 9, to: 10 },
  { title: "Job skills", intro: "The practical skills employers test for: fast subnetting, finding faults on real command lines, reading captures, Linux, cloud and automation.", from: 10, to: 16 },
  { title: "Get hired", intro: "Build a project you can show, and prepare for the interview.", from: 16, to: 18 },
];

export function CourseList() {
  const { done, quiz } = useProgress();
  const solved = challenges.filter((c) => done.includes(`lab/${c.slug}`)).length;

  return (
    <>
      {groups.map((group) => (
        <section key={group.title} className="mb-14">
          <h2 className="text-4xl">{group.title}</h2>
          <p className="mt-2 mb-6 max-w-[60ch]">{group.intro}</p>
          <ol className="grid items-start gap-6 md:grid-cols-2">
            {modules.slice(group.from, group.to).map((m, offset) => {
              const i = group.from + offset;
              const count = m.lessons.filter((l) => done.includes(`${m.slug}/${l.slug}`)).length;
              return (
                <li key={m.slug} className="card card-lift relative flex flex-col overflow-hidden p-5 pl-10">
                  <span className="absolute inset-y-0 left-0 w-5 border-r-2 border-ink" style={wireStyle(wires[i % wires.length])} aria-hidden />
                  <p className="text-base text-muted">Module {i + 1}</p>
                  <h3 className="mt-1 text-3xl">
                    <Link href={`/learn/${m.slug}`} className="underline-offset-4 hover:underline">
                      {m.title}
                    </Link>
                  </h3>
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
                      <LessonList slug={m.slug} />
                    </div>
                  </details>
                  <div className="mt-5">
                    <Link href={`/learn/${m.slug}`} className="btn btn-quiet">
                      Open the module
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <section>
        <h2 className="mb-6 text-4xl">Practice</h2>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <Link href="/lab" className="card p-5">
            <h3 className="text-3xl">The lab</h3>
            <p className="mt-2">Build your own network: place devices, cable them, set addresses and send a ping.</p>
            <p className="mt-4 flex items-center gap-2 font-bold">
              {challenges.map((c) => (
                <span key={c.slug} className={`led ${done.includes(`lab/${c.slug}`) ? "led-on" : ""}`} aria-hidden />
              ))}
              {solved} of {challenges.length} challenges solved
            </p>
          </Link>
          <Link href="/exam" className="card border-dashed p-5">
            <p className="text-base text-muted">Optional</p>
            <h3 className="text-3xl">Test yourself</h3>
            <p className="mt-2">A timed test drawn from every module. It is not required and does not count towards your progress.</p>
            <p className="mt-4 font-bold">{quiz.exam === undefined ? "Not taken yet" : `Best score ${quiz.exam}%`}</p>
          </Link>
        </div>
      </section>
    </>
  );
}
