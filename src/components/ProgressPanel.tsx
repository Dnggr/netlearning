"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { DETECTIVE_CASES, isDetective, isExplorer, PASS } from "@/lib/awards";
import { challenges } from "@/lab/challenges";
import { readProgress, replaceProgress, useProgress, type Progress } from "@/lib/progress";
import { useCourse, useLessons, usePaths } from "./Course";

const FILE = "netlearning-progress.json";

type Facts = { progress: Progress; lessons: number; total: number; passed: number; finished: (slug: string) => boolean };

const HANDS_ON = 6;

// Small rewards along the way. Each one names exactly what earns it.
const awards: { name: string; how: string; color: string; earned: (facts: Facts) => boolean }[] = [
  { name: "First packet", how: "Finish your first lesson.", color: "orange", earned: (f) => f.lessons >= 1 },
  { name: "Explorer", how: "Pass the quizzes of the first five Explorers missions.", color: "brown", earned: (f) => isExplorer(f.progress) },
  { name: "Up and running", how: "Finish ten lessons.", color: "orange", earned: (f) => f.lessons >= 10 },
  { name: "Halfway there", how: "Finish half of all the lessons.", color: "orange", earned: (f) => f.lessons >= f.total / 2 },
  { name: "Solid foundations", how: "Finish the first six networking modules.", color: "orange", earned: (f) => ["how-networks-work", "the-layers", "addressing", "switching-and-routing", "services", "troubleshooting"].every(f.finished) },
  { name: "At home in the terminal", how: "Finish Linux from zero.", color: "green", earned: (f) => f.finished("linux-basics") },
  { name: "Hard target", how: "Finish Cybersecurity basics.", color: "blue", earned: (f) => f.finished("security-basics") },
  { name: "Defender", how: "Finish Attacks and defences.", color: "blue", earned: (f) => f.finished("network-defence") },
  { name: "Quiz regular", how: `Pass five module quizzes with ${PASS}% or more.`, color: "green", earned: (f) => f.passed >= 5 },
  { name: "Full marks", how: "Score 100% in any module quiz.", color: "green", earned: (f) => Object.entries(f.progress.quiz).some(([name, score]) => name !== "exam" && score === 100) },
  { name: "Lab builder", how: "Solve every challenge in the lab.", color: "brown", earned: (f) => challenges.every((c) => f.progress.done.includes(`lab/${c.slug}`)) },
  { name: "Case closer", how: `Solve ${DETECTIVE_CASES} Case files.`, color: "blue", earned: (f) => isDetective(f.progress) },
  { name: "Hands on", how: `Do ${HANDS_ON} activities away from the screen.`, color: "green", earned: (f) => f.progress.done.filter((id) => id.startsWith("activity/")).length >= HANDS_ON },
  { name: "Under pressure", how: `Score ${PASS}% or more in the timed test.`, color: "brown", earned: (f) => f.progress.quiz.exam >= PASS },
  { name: "The whole course", how: "Finish every lesson.", color: "brown", earned: (f) => f.lessons >= f.total },
];

export function ProgressPanel() {
  const progress = useProgress();
  const { done, quiz } = progress;
  const course = useCourse();
  const paths = usePaths();
  const all = useLessons();
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const total = all.length;
  const lessonsDone = all.filter((lesson) => done.includes(lesson.id)).length;
  const quizzesTaken = course.filter((m) => quiz[m.slug] !== undefined).length;
  const finished = (slug: string) => course.find((m) => m.slug === slug)?.lessons.every((l) => done.includes(`${slug}/${l.slug}`)) ?? false;
  const facts: Facts = { progress, lessons: lessonsDone, total, passed: course.filter((m) => quiz[m.slug] >= PASS).length, finished };
  const earned = awards.filter((award) => award.earned(facts)).length;

  const save = () => {
    const blob = new Blob([JSON.stringify(readProgress())], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = FILE;
    a.click();
    URL.revokeObjectURL(url);
    setNote(`Saved as ${FILE}. Keep it somewhere you will find it again.`);
  };

  const load = (text: string, source: string) => {
    try {
      const value = JSON.parse(text.trim().startsWith("{") ? text : atob(text.trim()));
      replaceProgress(value);
      setNote(`Loaded from ${source}.`);
      setCode("");
    } catch {
      setNote("That did not look like a NetLearning record. Check you copied all of it.");
    }
  };

  return (
    <div className="max-w-2xl space-y-10">
      <section>
        <p className="text-xl">
          <strong className="font-mono text-3xl">{lessonsDone}</strong> of {total} lessons done, and {quizzesTaken} of {course.length} quizzes taken.
        </p>
        <div className="mt-3 h-3 rounded-full bg-panel" role="img" aria-label={`${lessonsDone} of ${total} lessons done`}>
          <div className="h-full rounded-full bg-pair-green transition-[width] duration-700" style={{ width: `${(lessonsDone / total) * 100}%` }} />
        </div>
      </section>

      <section>
        <h2 className="text-3xl">Awards</h2>
        <p className="mt-2 text-muted">
          {earned} of {awards.length} earned.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {awards.map((award) => {
            const mine = award.earned(facts);
            return (
              <li key={award.name} className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 ${mine ? "border-ink bg-surface shadow-[4px_4px_0_var(--color-ink)]" : "border-dashed border-line"}`}>
                <span className={`grid h-10 w-10 flex-none place-items-center rounded-full border-2 ${mine ? "pop border-ink" : "border-line"}`} style={mine ? { background: `var(--color-pair-${award.color})` } : undefined} aria-hidden>
                  <svg viewBox="0 0 20 20" className={`h-5 w-5 ${mine ? "text-white" : "text-line"}`} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <path d={mine ? "M4 10.5l4 4 8-9" : "M6 9V6.5a4 4 0 0 1 8 0V9M4.5 9h11v8h-11z"} strokeWidth={mine ? 3 : 2} />
                  </svg>
                </span>
                <span>
                  <strong className="block">
                    {award.name}
                    <span className="sr-only">{mine ? " (earned)" : " (not earned yet)"}</span>
                  </strong>
                  <span className="block text-base text-muted">{award.how}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {paths.map(({ track, modules, lessons }) => {
        const count = lessons.filter((lesson) => done.includes(lesson.id)).length;
        return (
          <section key={track.id}>
            <h2 className="text-3xl">{track.name}</h2>
            <div className="mt-3 flex items-center gap-3">
              <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-panel" role="img" aria-label={`${count} of ${lessons.length} ${track.name} lessons done`}>
                <div className="h-full transition-[width] duration-700" style={{ width: `${(count / lessons.length) * 100}%`, background: `var(--color-pair-${track.color})` }} />
              </div>
              <span className="font-mono font-bold whitespace-nowrap">
                {count}/{lessons.length}
              </span>
            </div>
            <ul className="mt-4 space-y-1.5">
              {modules.map((m) => {
                const n = m.lessons.filter((l) => done.includes(`${m.slug}/${l.slug}`)).length;
                return (
                  <li key={m.slug} className="flex items-center gap-3 text-base">
                    <span className={`led ${n === m.lessons.length ? "led-on" : ""}`} aria-hidden />
                    <Link href={`/learn/${m.slug}`} className="flex-1 underline-offset-4 hover:underline">
                      {m.title}
                    </Link>
                    <span className="font-mono text-muted">
                      {n}/{m.lessons.length}
                    </span>
                    <span className="w-12 text-right font-mono text-muted" title="Best quiz score">
                      {quiz[m.slug] !== undefined ? `${quiz[m.slug]}%` : "--"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section>
        <h2 className="text-3xl">Move your progress to another browser</h2>
        <p className="mt-3 max-w-[60ch] text-xl">
          Your progress is kept in this browser only. Clearing your browsing history erases it, and your phone knows nothing about what you
          did on a laptop. Save a copy and you can carry it anywhere.
        </p>

        <div className="card mt-5 p-5">
          <h3 className="text-2xl">Save a copy</h3>
          <div className="mt-3 flex flex-wrap gap-3">
            <button className="btn" onClick={save}>
              Download the file
            </button>
            <button
              className="btn btn-quiet"
              onClick={async () => {
                const text = btoa(JSON.stringify(readProgress()));
                try {
                  await navigator.clipboard.writeText(text);
                  setNote("Code copied. Paste it into the box on your other device.");
                } catch {
                  setCode(text);
                  setNote("Copying was blocked, so the code is in the box below. Select it and copy it by hand.");
                }
              }}
            >
              Copy a code instead
            </button>
          </div>
        </div>

        <div className="card mt-4 p-5">
          <h3 className="text-2xl">Load a copy</h3>
          <p className="mt-1 text-base text-muted">This replaces what is in this browser.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button className="btn" onClick={() => file.current?.click()}>
              Open a file
            </button>
            <input
              ref={file}
              type="file"
              aria-label="Choose a saved progress file"
              accept="application/json,.json"
              className="sr-only"
              onChange={async (e) => {
                const chosen = e.target.files?.[0];
                if (chosen) load(await chosen.text(), chosen.name);
                e.target.value = "";
              }}
            />
          </div>
          <label className="mt-4 block font-bold" htmlFor="code">
            Or paste a code
          </label>
          <textarea
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-lg border-2 border-ink bg-surface p-3 font-mono text-base"
          />
          <button className="btn mt-2" disabled={!code.trim()} onClick={() => load(code, "the code")}>
            Load it
          </button>
        </div>

        <p role="status" className="mt-4 min-h-[1.5em] font-bold">
          {note}
        </p>
      </section>

      <section>
        <h2 className="text-3xl">Start again</h2>
        <p className="mt-2 max-w-[60ch]">This clears every tick and every quiz score in this browser. It cannot be undone.</p>
        {!confirming ? (
          <button className="btn btn-quiet mt-3" onClick={() => setConfirming(true)}>
            Clear my progress
          </button>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <strong>Clear all {lessonsDone} ticks and every quiz score?</strong>
            <button
              className="btn"
              onClick={() => {
                replaceProgress({});
                setConfirming(false);
                setNote("Progress cleared.");
              }}
            >
              Yes, clear it
            </button>
            <button className="btn btn-quiet" onClick={() => setConfirming(false)}>
              Keep it
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
