"use client";
import Link from "next/link";
import { modules } from "@/content";
import { challenges } from "@/lab/challenges";
import { useProgress } from "@/lib/progress";
import { wires, wireStyle } from "@/lib/wire";

const extras = [
  {
    title: "The lab",
    summary: "Build your own network: place devices, cable them, set addresses and send a ping.",
    href: "/lab" as string | undefined,
    lessons: challenges.map((c) => `lab/${c.slug}`),
  },
  {
    title: "Final exam",
    summary: "A timed exam drawn from every module, with a score for each one.",
    href: undefined,
    lessons: [],
  },
];

// Eight parts of the course, one per wire of a network cable, in pin order.
export function CourseList() {
  const progress = useProgress();
  const rows = [
    ...modules.map((m) => ({
      title: m.title,
      summary: m.summary,
      href: m.lessons.length ? `/learn/${m.slug}` : undefined,
      lessons: m.lessons.map((l) => `${m.slug}/${l.slug}`),
    })),
    ...extras,
  ];

  return (
    <ol className="border-y-2 border-ink">
      {rows.map((row, i) => (
        <li key={row.title} className="flex items-stretch gap-4 border-b border-line py-4 last:border-b-0 sm:gap-6">
          <span
            className="w-3 flex-none rounded-full border border-ink"
            style={wireStyle(wires[i])}
            title={`Wire ${i + 1}: ${wires[i].name}`}
            aria-hidden
          />
          <div className="flex-1">
            <h3 className="text-2xl">
              {row.href ? (
                <Link href={row.href} className="underline underline-offset-4">
                  {row.title}
                </Link>
              ) : (
                row.title
              )}
            </h3>
            <p className="mt-1 max-w-[60ch] text-muted">{row.summary}</p>
          </div>
          <div className="flex flex-none items-center gap-1.5 self-center">
            {row.href ? (
              row.lessons.map((id) => (
                <span key={id} className={`led ${progress.done.includes(id) ? "led-on" : ""}`} aria-hidden />
              ))
            ) : (
              <span className="text-base text-muted">Not ready yet</span>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
