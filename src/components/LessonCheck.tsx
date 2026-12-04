"use client";
import type { Question } from "@/content/types";
import { markDone } from "@/lib/progress";
import { QuestionCard } from "./QuestionCard";

export function LessonCheck({ id, question }: { id: string; question: Question }) {
  return <QuestionCard question={question} retry onAnswer={(correct) => correct && markDone(id)} />;
}
