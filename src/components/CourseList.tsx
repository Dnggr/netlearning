"use client";
import Link from "next/link";
import { modules } from "@/content";
import { challenges } from "@/lab/challenges";
import { useProgress } from "@/lib/progress";
import { wires, wireStyle } from "@/lib/wire";
import { LessonList } from "./LessonList";

// Eight parts of the course, one per wire of a network cable, in pin order.
const parts = [
  ...modules.map((m) => ({
    slug: m.slug as string | undefined,
    title: m.title,
    summary: m.summary,
    href: `/learn/${m.slug}`,
    action: "Open the module",
    unit: "lessons",
    ids: m.lessons.map((l) => `${m.slug}/${l.slug}`),
  })),
  {
    slug: undefined,
    title: "The lab",
    summary: "Build your own network: place devices, cable them, set addresses and send a ping.",
    href: "/lab",
    action: "Open the lab",
    unit: "challenges",
    ids: challenges.map((c) => `lab/${c.slug}`),
  },
  {
    slug: undefined,
    title: "Final exam",
    summary: "A timed exam drawn from every module, with a score for each one.",
    href: "/exam",
    action: "Go to the exam",
    unit: "exam",
    ids: ["exam"],
  },
];

export function CourseList() {
  const { done } = useProgress();
  return (
    <ol className="grid items-start gap-6 md:grid-cols-2">
      {parts.map((part, i) => {
        const count = part.ids.filter((id) => done.includes(id)).length;
        const complete = count === part.ids.length;
        return (
          <li key={part.title} className="card card-lift relative flex flex-col overflow-hidden p-5 pl-10">
            <span className="absolute inset-y-0 left-0 w-5 border-r-2 border-ink" style={wireStyle(wires[i])} aria-hidden />
            <p className="text-base text-muted">
              Part {i + 1}, the {wires[i].name} wire
            </p>
            <h2 className="mt-1 text-3xl">
              <Link href={part.href} className="underline-offset-4 hover:underline">
                {part.title}
              </Link>
            </h2>
            <p className="mt-2 flex-1">{part.summary}</p>

            <div className="mt-4 flex items-center gap-3">
              <span className={`led ${complete ? "led-on" : ""}`} aria-hidden />
              <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-panel">
                <div className="h-full bg-pair-green transition-[width] duration-700" style={{ width: `${(count / part.ids.length) * 100}%` }} />
              </div>
              <span className="text-base font-bold whitespace-nowrap">
                {part.unit === "exam" ? (complete ? "Passed" : "Not passed yet") : `${count} of ${part.ids.length} ${part.unit}`}
              </span>
            </div>

            {part.slug && (
              <details className="mt-4">
                <summary className="cursor-pointer font-bold">Show the lessons</summary>
                <div className="pop mt-3 ml-2 text-base">
                  <LessonList slug={part.slug} />
                </div>
              </details>
            )}
            <div className="mt-5">
              <Link href={part.href} className="btn btn-quiet">
                {part.action}
              </Link>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
