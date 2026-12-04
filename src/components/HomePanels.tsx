"use client";
import Link from "next/link";
import { ready } from "@/content";
import { challenges } from "@/lab/challenges";
import { useProgress } from "@/lib/progress";
import { wires, wireStyle } from "@/lib/wire";

const lessons = ready.flatMap((m) => m.lessons.map((l) => ({ id: `${m.slug}/${l.slug}`, href: `/learn/${m.slug}/${l.slug}`, title: l.title })));

// Sends the learner to the first lesson they have not finished.
export function ContinueButton() {
  const { done } = useProgress();
  const next = lessons.find((l) => !done.includes(l.id));
  const started = lessons.some((l) => done.includes(l.id));
  if (!next)
    return (
      <Link className="btn text-xl" href="/exam">
        Every lesson done. Take the exam
      </Link>
    );
  return (
    <Link className="btn text-xl whitespace-normal" href={next.href}>
      {started ? `Continue: ${next.title}` : "Start the first lesson"}
    </Link>
  );
}

export function HomePanels() {
  const { done, quiz } = useProgress();
  const lessonsDone = lessons.filter((l) => done.includes(l.id)).length;
  const solved = challenges.filter((c) => done.includes(`lab/${c.slug}`)).length;
  // One bar per wire: six modules, the lab and the exam.
  const bars = [
    ...ready.map((m) => m.lessons.filter((l) => done.includes(`${m.slug}/${l.slug}`)).length / m.lessons.length),
    solved / challenges.length,
    done.includes("exam") ? 1 : 0,
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Link href="/courses" className="card p-5">
        <div className="flex h-28 items-end gap-1.5" aria-hidden>
          {bars.map((fraction, i) => (
            <span key={i} className="flex h-full flex-1 items-end overflow-hidden rounded-t border-2 border-ink bg-panel">
              <span className="w-full transition-[height] duration-700" style={{ ...wireStyle(wires[i]), height: `${Math.max(8, fraction * 100)}%` }} />
            </span>
          ))}
        </div>
        <h3 className="mt-4 text-3xl">Courses</h3>
        <p className="mt-1">Six modules that take you from your first packet to fixing real faults.</p>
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
        <p className="mt-3 flex items-center gap-2 font-bold">
          {challenges.map((c) => (
            <span key={c.slug} className={`led ${done.includes(`lab/${c.slug}`) ? "led-on" : ""}`} aria-hidden />
          ))}
          {solved} of {challenges.length} challenges solved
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
        <h3 className="mt-4 text-3xl">Exam</h3>
        <p className="mt-1">24 questions from every module in 20 minutes, with a full review at the end.</p>
        <p className="mt-3 flex items-center gap-2 font-bold">
          <span className={`led ${done.includes("exam") ? "led-on" : ""}`} aria-hidden />
          {quiz.exam === undefined ? "Not taken yet" : `Best score ${quiz.exam}%`}
        </p>
      </Link>
    </div>
  );
}
