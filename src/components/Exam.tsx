"use client";
import { useEffect, useState } from "react";
import { ready } from "@/content";
import type { Question } from "@/content/types";
import { saveQuiz, useProgress } from "@/lib/progress";
import { Burst } from "./Burst";

const PASS = 70;
const sizes = [
  { name: "Quick test", perModule: 2, minutes: 15 },
  { name: "Full test", perModule: 4, minutes: 30 },
];

type ExamQuestion = Question & { module: string };

function shuffle<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const draw = (perModule: number): ExamQuestion[] =>
  shuffle(ready.flatMap((m) => shuffle(m.quiz).slice(0, perModule).map((q) => ({ ...q, module: m.title }))));

export function Exam() {
  const best = useProgress().quiz.exam;
  const [paper, setPaper] = useState<ExamQuestion[] | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState(false);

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

  const start = (size: (typeof sizes)[number]) => {
    setPaper(draw(size.perModule));
    setAnswers([]);
    setPicked(null);
    setLeft(size.minutes * 60);
    setDone(false);
  };

  if (!paper) {
    return (
      <div className="max-w-[65ch]">
        <p className="text-xl">
          This test is optional. It is not part of the course and does not change your progress. Take it whenever
          you want to find out how much has stuck.
        </p>
        <p className="mt-3">
          Questions are drawn at random from all {ready.length} modules. You see your score and the explanations at the
          end, with a breakdown that shows which modules to revisit. {PASS}% is a solid result.
        </p>
        {best !== undefined && <p className="mt-3 font-bold">Your best score so far: {best}%</p>}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {sizes.map((size, i) => (
            <button key={size.name} className="card rise cursor-pointer p-4 text-left" style={{ animationDelay: `${i * 90}ms` }} onClick={() => start(size)}>
              <span className="block font-display text-3xl font-bold">{size.name}</span>
              <span className="mt-1 block">
                {size.perModule * ready.length} questions in {size.minutes} minutes
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (done) {
    const correct = score(answers);
    const percent = Math.round((correct / paper.length) * 100);
    const wrong = paper.map((q, i) => ({ q, given: answers[i] })).filter(({ q, given }) => given !== q.answer);
    return (
      <div className="max-w-3xl">
        <div role="status">
          <p className="pop relative inline-block font-display text-7xl font-bold">
            {percent}%{percent >= PASS && <Burst />}
          </p>
          <p className="mt-2 text-xl">
            {correct} of {paper.length} correct. {percent >= PASS ? "A solid result." : "The list below shows what to go over again."}
          </p>
        </div>

        <table className="mt-8 w-full max-w-md">
          <caption className="pb-2 text-left font-display text-2xl font-bold">By module</caption>
          <tbody>
            {ready.map((m) => {
              const mine = paper.map((q, i) => ({ q, i })).filter(({ q }) => q.module === m.title);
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

        {wrong.length > 0 && (
          <>
            <h2 className="mt-10 mb-4 text-3xl">Questions to look at again</h2>
            <ol className="space-y-5">
              {wrong.map(({ q, given }) => (
                <li key={q.q} className="border-l-8 border-pair-brown bg-surface px-5 py-4">
                  <p className="text-base text-muted">{q.module}</p>
                  <p className="font-bold">{q.q}</p>
                  <p className="mt-1">{given === undefined ? "You did not answer this one." : `You answered: ${q.options[given]}`}</p>
                  <p>Correct answer: {q.options[q.answer]}</p>
                  <p className="mt-1">{q.why}</p>
                </li>
              ))}
            </ol>
          </>
        )}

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
        {question.q}
      </p>
      <div className="mt-4 grid gap-2">
        {question.options.map((option, i) => (
          <button
            key={option}
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className={`cursor-pointer rounded-lg border-2 px-4 py-3 text-left transition-transform hover:translate-x-1 ${picked === i ? "border-ink bg-ink text-on-ink" : "border-line bg-surface hover:border-ink"}`}
          >
            {option}
          </button>
        ))}
      </div>
      <button className="btn mt-5" disabled={picked === null} onClick={next}>
        {index === paper.length - 1 ? "Finish the exam" : "Next question"}
      </button>
    </div>
  );
}
