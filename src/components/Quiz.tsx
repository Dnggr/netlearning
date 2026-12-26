"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PlaceId } from "@/content/story";
import { kindOf } from "@/content/tracks";
import type { Question } from "@/content/types";
import { saveQuiz } from "@/lib/progress";
import { Burst } from "./Burst";
import { QuestionCard } from "./QuestionCard";
import { Review } from "./Review";
import { SceneEnd } from "./SceneEnd";

const PASS = 70;

export function Quiz({ slug, questions, place, ending }: { slug: string; questions: Question[]; place?: PlaceId; ending?: string }) {
  const kind = kindOf(slug);
  const [index, setIndex] = useState(0);
  const [given, setGiven] = useState<number[]>([]);
  const score = questions.filter((q, i) => given[i] === q.answer).length;
  const [answered, setAnswered] = useState(false);

  // How many of the last answers in a row were right.
  const slip = given.findLastIndex((g, i) => g !== questions[i].answer);
  const streak = given.length - 1 - slip;
  const top = useRef<HTMLParagraphElement>(null);
  // The button that was pressed goes grey on the next question, so the focus moves to where that question starts.
  useEffect(() => {
    if (index) top.current?.focus();
  }, [index]);

  if (index === questions.length) {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div role="status">
        <p className="pop relative inline-block font-display text-6xl font-bold">
          {score} of {questions.length}
          {percent >= PASS && <Burst />}
        </p>
        <p className="mt-3">{percent >= PASS ? `You passed this ${kind}.` : `You need ${PASS}% to pass. Read the corrections below and have another go.`}</p>
        {percent >= PASS && place && ending && <SceneEnd slug={slug} place={place} says={ending} />}
        <Review missed={questions.map((question, i) => ({ question, given: given[i] })).filter((m) => m.given !== m.question.answer)} />
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className="btn btn-quiet"
            onClick={() => {
              setIndex(0);
              setGiven([]);
            }}
          >
            Take the quiz again
          </button>
          <Link className="btn" href={`/learn/${slug}`}>
            Back to the {kind}
          </Link>
        </div>
      </div>
    );
  }

  const last = index === questions.length - 1;
  return (
    <div>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4">
        <p ref={top} tabIndex={-1} className="scroll-mt-24 text-base text-muted outline-none">
          Question {index + 1} of {questions.length}
        </p>
        <p role="status">
          {streak >= 3 && (
            <span key={streak} className="quiz-streak">
              {streak} right in a row!
            </span>
          )}
        </p>
      </div>
      {/* One light for each question: green and tall for right, brown and low for wrong. */}
      <div className="mt-1 flex h-4 items-end gap-1" aria-hidden>
        {questions.map((q, i) => {
          const right = given[i] === q.answer;
          return (
            <span
              key={i}
              className={`flex-1 rounded-full border-2 transition-[height] duration-300 ${given[i] === undefined ? (i === index ? "h-2.5 border-ink bg-surface" : "h-2.5 border-line bg-panel") : right ? "h-4 border-ink bg-pair-green" : "h-2 border-ink bg-pair-brown"}`}
            />
          );
        })}
      </div>
      <div key={index} className="pop mt-4">
        <QuestionCard
          key={index}
          question={questions[index]}
          onAnswer={(_, picked) => {
            setGiven([...given, picked]);
            setAnswered(true);
          }}
        />
      </div>
      <button
        className="btn mt-5"
        disabled={!answered}
        onClick={() => {
          if (last) saveQuiz(slug, Math.round((score / questions.length) * 100));
          setIndex(index + 1);
          setAnswered(false);
        }}
      >
        {last ? "See my score" : "Next question"}
      </button>
    </div>
  );
}
