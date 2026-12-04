"use client";
import { useState } from "react";
import type { Question } from "@/content/types";
import { markDone } from "@/lib/progress";
import { Burst } from "./Burst";
import { QuestionCard } from "./QuestionCard";

export function LessonCheck({ id, question }: { id: string; question: Question }) {
  const [passed, setPassed] = useState(false);
  return (
    <>
      <QuestionCard
        question={question}
        retry
        onAnswer={(correct) => {
          if (!correct) return;
          markDone(id);
          setPassed(true);
        }}
      />
      {passed && (
        <p className="pop relative mt-4 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-surface px-4 py-1.5 font-bold">
          <span className="led led-on" aria-hidden />
          Lesson complete
          <Burst />
        </p>
      )}
    </>
  );
}
