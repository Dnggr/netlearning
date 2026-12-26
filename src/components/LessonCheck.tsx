"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PlaceId } from "@/content/story";
import type { Question } from "@/content/types";
import { markDone } from "@/lib/progress";
import { Burst } from "./Burst";
import { QuestionCard } from "./QuestionCard";
import { SceneEnd } from "./SceneEnd";

type Props = { id: string; question: Question; place?: PlaceId; ending?: string; next: { href: string; label: string } };

export function LessonCheck({ id, question, place, ending, next }: Props) {
  const [passed, setPassed] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const [slug, lesson] = id.split("/");
  // The lamp comes on below the question, which may be out of sight on a phone.
  useEffect(() => {
    if (passed) end.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [passed]);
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
      <div ref={end} role="status" className="scroll-mb-4">
        {passed && (
          <SceneEnd slug={slug} lesson={lesson} place={place} says={ending}>
            <p className={`relative flex w-fit items-center gap-2 font-bold ${ending ? "mt-3" : ""}`}>
              <span className="led led-on" aria-hidden />
              Lesson complete
              <Burst />
            </p>
            <Link className="btn mt-4 whitespace-normal" href={next.href} transitionTypes={["nav-forward"]}>
              {next.label}
            </Link>
          </SceneEnd>
        )}
      </div>
    </>
  );
}
