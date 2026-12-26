"use client";
import Link from "next/link";
import { kindOf } from "@/content/tracks";
import { useProgress } from "@/lib/progress";
import { useCourse } from "./Course";

// The lessons of a module as a cable run with one link light per lesson.
// times: also show roughly how long each lesson takes.
export function LessonList({ slug, current, times }: { slug: string; current?: string; times?: boolean }) {
  const progress = useProgress();
  const mod = useCourse().find((m) => m.slug === slug);
  if (!mod) return null;
  const best = progress.quiz[slug];
  // The first one that is not done. Only the long list marks it.
  const next = times ? mod.lessons.find((l) => !progress.done.includes(`${slug}/${l.slug}`)) : undefined;
  const at = mod.lessons.findIndex((lesson) => lesson.slug === current);

  return (
    <ol className="border-l-4 border-ink">
      {mod.lessons.map((lesson, i) => {
        const done = progress.done.includes(`${slug}/${lesson.slug}`);
        return (
          <li key={lesson.slug} className="-ml-[0.5rem] flex items-center gap-3 py-0.5">
            <span className={`led ${done ? "led-on" : ""} ring-2 ring-ink`} aria-hidden />
            <Link
              href={`/learn/${slug}/${lesson.slug}`}
              transitionTypes={at < 0 || i > at ? ["nav-forward"] : ["nav-back"]}
              aria-current={lesson.slug === current ? "page" : undefined}
              className={
                times ? `lesson-row ${lesson === next ? "lesson-next" : ""}` : `inline-block py-2 transition-transform hover:translate-x-1 ${lesson.slug === current ? "font-bold" : "underline underline-offset-4"}`
              }
            >
              <span className={times ? "underline-offset-4" : undefined}>{lesson.title}</span>
              {done && <span className="sr-only"> (done)</span>}
              {times && (
                <span className="ml-auto pl-2 text-sm whitespace-nowrap text-muted">
                  {lesson === next && progress.done.length > 0 ? "Next, " : ""}
                  {lesson.minutes} min
                </span>
              )}
            </Link>
          </li>
        );
      })}
      <li className="-ml-[0.5rem] flex items-center gap-3 py-0.5">
        <span className={`led ${best >= 70 ? "led-on" : ""} ring-2 ring-ink`} aria-hidden />
        <Link href={`/learn/${slug}/quiz`} transitionTypes={["nav-forward"]} className={times ? "lesson-row" : "py-2 underline underline-offset-4"}>
          {kindOf(slug) === "mission" ? "Mission" : "Module"} quiz{best !== undefined && ` (best ${best}%)`}
          {times && <span className="ml-auto pl-2 text-sm whitespace-nowrap text-muted">{mod.questions} questions</span>}
        </Link>
      </li>
    </ol>
  );
}
