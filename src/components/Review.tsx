import Link from "next/link";
import type { Question } from "@/content/types";
import { rich } from "@/lib/rich";

export type Missed = { question: Question; given?: number; module?: { slug: string; title: string } };

// The checker shown after a quiz or test: every wrong answer, the right one, and why.
export function Review({ missed }: { missed: Missed[] }) {
  if (missed.length === 0)
    return (
      <p className="mt-8 flex items-center gap-2 font-bold">
        <span className="led led-on" aria-hidden />
        Nothing to correct. Every answer was right.
      </p>
    );
  return (
    <>
      <h2 className="mt-10 mb-4 text-3xl">What you got wrong</h2>
      <ol className="max-w-3xl space-y-5">
        {missed.map(({ question, given, module }) => (
          <li key={question.q} className="border-l-8 border-pair-brown bg-surface px-5 py-4">
            <p className="font-bold">{rich(question.q)}</p>
            <p className="mt-2">
              <span className="font-bold text-warn">Your answer:</span> {given === undefined ? "none, you ran out of time." : rich(question.options[given])}
            </p>
            <p>
              <span className="font-bold text-pair-green">Correct answer:</span> {rich(question.options[question.answer])}
            </p>
            <p className="mt-2">{rich(question.why)}</p>
            {module && (
              <p className="mt-2 text-base">
                Go over it again in{" "}
                <Link className="font-bold underline" href={`/learn/${module.slug}`}>
                  {module.title}
                </Link>
              </p>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
