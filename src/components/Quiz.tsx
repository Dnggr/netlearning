"use client";
import Link from "next/link";
import { useState } from "react";
import type { PlaceId } from "@/content/story";
import { kindOf } from "@/content/tracks";
import type { Question } from "@/content/types";
import { saveQuiz } from "@/lib/progress";
import { Burst } from "./Burst";
import { QuestionCard } from "./QuestionCard";
import { Review } from "./Review";
import { SceneEnd } from "./SceneEnd";

const PASS = 70;

export function Quiz({
  slug,
  questions,
  place,
  ending,
}: {
  slug: string;
  questions: Question[];
  place?: PlaceId;
  ending?: string;
}) {
  const kind = kindOf(slug);
  const [index, setIndex] = useState(0);
  const [given, setGiven] = useState<number[]>([]);
  const score = questions.filter((q, i) => given[i] === q.answer).length;
  const [answered, setAnswered] = useState(false);

  if (index === questions.length) {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div role="status">
        <p className="pop relative inline-block font-display text-6xl font-bold">
          {score} of {questions.length}
          {percent >= PASS && <Burst />}
        </p>
        <p className="mt-3">
          {percent >= PASS
            ? `You passed this ${kind}.`
            : `You need ${PASS}% to pass. Read the corrections below and have another go.`}
        </p>
        {percent >= PASS && place && ending && <SceneEnd slug={slug} place={place} says={ending} />}
        <Review
          missed={questions
            .map((question, i) => ({ question, given: given[i] }))
            .filter((m) => m.given !== m.question.answer)}
        />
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
      <p className="text-base text-muted">
        Question {index + 1} of {questions.length}
      </p>
      <div className="mt-1 h-2 rounded-full bg-line" aria-hidden>
        <div
          className="h-2 rounded-full bg-ink transition-[width] duration-500"
          style={{ width: `${(index / questions.length) * 100}%` }}
        />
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
          if (last)
            saveQuiz(slug, Math.round((score / questions.length) * 100));
          setIndex(index + 1);
          setAnswered(false);
        }}
      >
        {last ? "See my score" : "Next question"}
      </button>
    </div>
  );
}
