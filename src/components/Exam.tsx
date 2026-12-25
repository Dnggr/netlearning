"use client";
import { useEffect, useId, useState } from "react";
import { tracks } from "@/content/tracks";
import type { Question, TrackId } from "@/content/types";
import { saveQuiz, useProgress } from "@/lib/progress";
import { rich } from "@/lib/rich";
import { Burst } from "./Burst";
import { Review } from "./Review";

const PASS = 70;
const SECONDS_EACH = 45;
const sizes = [
  { name: "Quick test", count: 20 },
  { name: "Full test", count: 50 },
];

export type ExamPool = { slug: string; title: string; track: TrackId; quiz: Question[] }[];
type ExamQuestion = Question & { module: string; slug: string };

function shuffle<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Takes one question from each module in turn until the paper is full, so that every
// module is represented as evenly as the number of questions allows.
function draw(pool: ExamPool, count: number): ExamQuestion[] {
  const stacks = shuffle(pool).map((m) => shuffle(m.quiz).map((q) => ({ ...q, module: m.title, slug: m.slug })));
  const paper: ExamQuestion[] = [];
  for (let round = 0; paper.length < count && stacks.some((stack) => stack.length > round); round++) {
    for (const stack of stacks) if (stack[round] && paper.length < count) paper.push(stack[round]);
  }
  return shuffle(paper);
}

export function Exam({ pool }: { pool: ExamPool }) {
  const best = useProgress().quiz.exam;
  const group = useId();
  const [subject, setSubject] = useState<TrackId | "all">("all");
  const [paper, setPaper] = useState<ExamQuestion[] | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState(false);

  // "All three subjects" leaves out the Explorers path, whose questions are made for younger learners.
  const chosen = subject === "all" ? pool.filter((m) => m.track !== "junior") : pool.filter((m) => m.track === subject);
  const available = chosen.reduce((sum, m) => sum + m.quiz.length, 0);

  const score = (given: number[]) => (paper ?? []).filter((q, i) => given[i] === q.answer).length;
  const finish = (given: number[]) => {
    const percent = Math.round((score(given) / paper!.length) * 100);
    saveQuiz("exam", percent);
    setAnswers(given);
    setDone(true);
  };

  useEffect(() => {
    if (!paper || done) return;
    const timer = setTimeout(() => (left <= 1 ? finish(answers) : setLeft(left - 1)), 1000);
    return () => clearTimeout(timer);
  });

  const start = (count: number) => {
    const questions = draw(chosen, count);
    setPaper(questions);
    setAnswers([]);
    setPicked(null);
    setLeft(questions.length * SECONDS_EACH);
    setDone(false);
  };

  if (!paper) {
    return (
      <div className="max-w-[65ch]">
        <p className="text-xl">This test is optional. It is not part of the course and does not change your progress. Take it whenever you want to find out how much has stuck.</p>
        <p className="mt-3">
          Questions are drawn at random, spread evenly over the modules you choose. You see your score and the explanations at the end, with a breakdown that shows which modules to revisit. {PASS}% is a solid result.
        </p>
        {best !== undefined && <p className="mt-3 font-bold">Your best score so far: {best}%</p>}

        <fieldset className="mt-6">
          <legend className="font-bold">What should it cover?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[{ id: "all" as const, name: "All three subjects" }, ...tracks].map((option) => (
              <label key={option.id} className={`cursor-pointer rounded-full border-2 px-4 py-1.5 font-bold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-pair-blue ${subject === option.id ? "border-ink bg-ink text-on-ink" : "border-line bg-surface hover:border-ink"}`}>
                <input type="radio" name={group} className="sr-only" checked={subject === option.id} onChange={() => setSubject(option.id)} />
                {option.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {sizes
            .filter((size, i) => i === 0 || available > sizes[0].count)
            .map((size, i) => {
              const count = Math.min(size.count, available);
              return (
                <button key={size.name} className="card rise cursor-pointer p-4 text-left" style={{ animationDelay: `${i * 90}ms` }} onClick={() => start(size.count)}>
                  <span className="block font-display text-3xl font-bold">{size.name}</span>
                  <span className="mt-1 block">
                    {count} questions in {Math.round((count * SECONDS_EACH) / 60)} minutes
                  </span>
                </button>
              );
            })}
        </div>
      </div>
    );
  }

  if (done) {
    const correct = score(answers);
    const percent = Math.round((correct / paper.length) * 100);
    const wrong = paper.map((q, i) => ({ question: q, given: answers[i], module: { slug: q.slug, title: q.module } })).filter((m) => m.given !== m.question.answer);
    return (
      <div className="max-w-3xl">
        <div role="status">
          <p className="pop relative inline-block font-display text-7xl font-bold">
            {percent}%{percent >= PASS && <Burst />}
          </p>
          <p className="mt-2 text-xl">
            {correct} of {paper.length} correct. {percent >= PASS ? "A solid result." : "Every wrong answer is explained below."}
          </p>
        </div>

        <table className="mt-8 w-full max-w-md">
          <caption className="pb-2 text-left font-display text-2xl font-bold">By module</caption>
          <tbody>
            {pool.map((m) => {
              const mine = paper.map((q, i) => ({ q, i })).filter(({ q }) => q.slug === m.slug);
              if (!mine.length) return null;
              const right = mine.filter(({ q, i }) => answers[i] === q.answer).length;
              return (
                <tr key={m.slug} className="border-t border-line">
                  <th className="py-1.5 pr-4 text-left font-normal">{m.title}</th>
                  <td className="font-mono whitespace-nowrap">
                    {right} of {mine.length}
                  </td>
                  <td className="pl-3">
                    <span className="flex gap-1" aria-hidden>
                      {mine.map(({ q, i }) => (
                        <span key={i} className={`led ${answers[i] === q.answer ? "led-on" : ""}`} />
                      ))}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <Review missed={wrong} />

        <button className="btn mt-8" onClick={() => setPaper(null)}>
          Take another test
        </button>
      </div>
    );
  }

  const index = answers.length;
  const question = paper[index];
  const next = () => {
    const given = [...answers, picked!];
    setPicked(null);
    if (given.length === paper.length) finish(given);
    else setAnswers(given);
  };

  return (
    <div className="max-w-2xl">
      <p className="flex justify-between text-base">
        <span>
          Question {index + 1} of {paper.length}
        </span>
        <span className={`font-mono font-bold ${left < 60 ? "text-warn" : ""}`} aria-label="Time left">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </span>
      </p>
      <div className="mt-1 h-2 rounded-full bg-line" aria-hidden>
        <div className="h-2 rounded-full bg-ink transition-[width] duration-500" style={{ width: `${(index / paper.length) * 100}%` }} />
      </div>

      <p key={index} className="pop mt-6 text-xl font-bold">
        {rich(question.q)}
      </p>
      <div className="mt-4 grid gap-2">
        {question.options.map((option, i) => (
          <button
            key={option}
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className={`cursor-pointer rounded-lg border-2 px-4 py-3 text-left transition-transform hover:translate-x-1 ${picked === i ? "border-ink bg-ink text-on-ink" : "border-line bg-surface hover:border-ink"}`}
          >
            {rich(option)}
          </button>
        ))}
      </div>
      <button className="btn mt-5" disabled={picked === null} onClick={next}>
        {index === paper.length - 1 ? "Finish the exam" : "Next question"}
      </button>
    </div>
  );
}
