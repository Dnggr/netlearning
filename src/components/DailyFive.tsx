"use client";
import Link from "next/link";
import { useState } from "react";
import type { Question } from "@/content/types";
import { useProgress } from "@/lib/progress";
import { Burst } from "./Burst";
import { QuestionCard } from "./QuestionCard";

const COUNT = 5;
export type DailyPool = { question: Question; needs: string[] }[];

function draw(questions: Question[]) {
  const left = [...questions];
  const out: Question[] = [];
  while (left.length && out.length < COUNT) out.push(...left.splice(Math.floor(Math.random() * left.length), 1));
  return out;
}

// A short mixed practice. It asks only about lessons the learner has finished.
export function DailyFive({ pool }: { pool: DailyPool }) {
  const { done } = useProgress();
  const known = pool.filter((item) => item.needs.every((id) => done.includes(id))).map((item) => item.question);
  const [set, setSet] = useState<Question[] | null>(null);
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);

  if (known.length < COUNT)
    return (
      <div className="card max-w-2xl p-6">
        <p className="font-display text-3xl font-bold">
          {known.length} of {COUNT} lessons done
        </p>
        <p className="mt-2">Finish {COUNT - known.length} more Explorers {COUNT - known.length === 1 ? "lesson" : "lessons"} to open this up.</p>
        <Link className="btn mt-5" href="/courses#junior">
          Go to the lessons
        </Link>
      </div>
    );

  const start = () => {
    setSet(draw(known));
    setAt(0);
    setScore(0);
    setAnswered(false);
  };

  if (!set)
    return (
      <button className="btn text-xl" onClick={start}>
        Start my five
      </button>
    );

  if (at === set.length)
    return (
      <div role="status">
        <p className="pop relative w-fit font-display text-6xl font-bold">
          {score} of {set.length}
          {score >= 4 && <Burst />}
        </p>
        <p className="mt-3">{score === set.length ? "All of them! See you tomorrow." : "Good work. The ones you missed are the ones you will learn most from."}</p>
        <button className="btn mt-5" onClick={start}>
          Do five more
        </button>
      </div>
    );

  return (
    <div className="max-w-2xl">
      <p className="mb-4 text-base text-muted">
        Question {at + 1} of {set.length}
      </p>
      <QuestionCard
        key={at}
        question={set[at]}
        onAnswer={(correct) => {
          if (correct) setScore(score + 1);
          setAnswered(true);
        }}
      />
      <button
        className="btn mt-5"
        disabled={!answered}
        onClick={() => {
          setAt(at + 1);
          setAnswered(false);
        }}
      >
        {at === set.length - 1 ? "See my score" : "Next question"}
      </button>
    </div>
  );
}
