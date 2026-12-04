"use client";
import Link from "next/link";
import { useState } from "react";
import type { Question } from "@/content/types";
import { saveQuiz } from "@/lib/progress";
import { QuestionCard } from "./QuestionCard";

const PASS = 70;

export function Quiz({ slug, questions }: { slug: string; questions: Question[] }) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);

  if (index === questions.length) {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div role="status">
        <p className="font-display text-5xl font-bold">
          {score} of {questions.length}
        </p>
        <p className="mt-3">
          {percent >= PASS
            ? "You passed this module."
            : `You need ${PASS}% to pass. Read the tips again and have another go.`}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className="btn btn-quiet"
            onClick={() => {
              setIndex(0);
              setScore(0);
            }}
          >
            Take the quiz again
          </button>
          <Link className="btn" href={`/learn/${slug}`}>
            Back to the module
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
      <div className="mt-2">
        <QuestionCard
          key={index}
          question={questions[index]}
          onAnswer={(correct) => {
            if (correct) setScore(score + 1);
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
