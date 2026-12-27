"use client";
import Link from "next/link";
import { kindOf } from "@/content/tracks";
import { useProgress } from "@/lib/progress";
import { useCourse } from "./Course";

// The one button a module page needs: begin, carry on, or take the quiz.
export function ModuleStart({ slug }: { slug: string }) {
  const { done, quiz } = useProgress();
  const mod = useCourse().find((m) => m.slug === slug);
  if (!mod) return null;
  const kind = kindOf(slug);
  const finished = (lesson: { slug: string }) => done.includes(`${slug}/${lesson.slug}`);
  const open = mod.lessons.find((lesson) => !finished(lesson));
  if (open)
    return (
      <Link className="btn whitespace-normal" href={`/learn/${slug}/${open.slug}`} transitionTypes={["nav-forward"]}>
        {mod.lessons.some(finished) ? `Continue: ${open.title}` : "Start the first lesson"}
      </Link>
    );
  return (
    <Link className="btn whitespace-normal" href={`/learn/${slug}/quiz`} transitionTypes={["nav-forward"]}>
      {quiz[slug] >= 70 ? `${kind === "mission" ? "Mission" : "Module"} passed. Take the quiz again` : `Lessons done. Take the ${kind} quiz`}
    </Link>
  );
}
