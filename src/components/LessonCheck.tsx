"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PlaceId } from "@/content/story";
import type { Question } from "@/content/types";
import { hasFinale } from "@/lib/finale";
import { markDone, readProgress } from "@/lib/progress";
import { Burst } from "./Burst";
import { useLessons } from "./Course";
import { QuestionCard } from "./QuestionCard";
import { SceneEnd } from "./SceneEnd";

type Props = { id: string; question: Question; place?: PlaceId; ending?: string; next: { href: string; label: string } };

export function LessonCheck({ id, question, place, ending, next }: Props) {
  const [passed, setPassed] = useState(false);
  // This was the last lesson of all.
  const [last, setLast] = useState(false);
  const all = useLessons();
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
          const ids = all.map((l) => l.id);
          const before = hasFinale(readProgress(), ids);
          markDone(id);
          setLast(!before && hasFinale(readProgress(), ids));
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
            {last && (
              <div className="mt-4">
                <p className="text-xl font-bold">That was the last lesson of all!</p>
                <Link className="btn mt-3 whitespace-normal" href="/finale" transitionTypes={["nav-forward"]}>
                  Light up the city
                </Link>
              </div>
            )}
            <Link className={`btn mt-4 whitespace-normal ${last ? "btn-quiet" : ""}`} href={next.href} transitionTypes={["nav-forward"]}>
              {next.label}
            </Link>
          </SceneEnd>
        )}
      </div>
    </>
  );
}
