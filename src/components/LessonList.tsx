"use client";
import Link from "next/link";
import { getModule } from "@/content";
import { useProgress } from "@/lib/progress";

// The lessons of a module as a cable run with one link light per lesson.
export function LessonList({ slug, current }: { slug: string; current?: string }) {
  const progress = useProgress();
  const mod = getModule(slug)!;
  const best = progress.quiz[slug];

  return (
    <ol className="border-l-4 border-ink">
      {mod.lessons.map((lesson) => {
        const done = progress.done.includes(`${slug}/${lesson.slug}`);
        return (
          <li key={lesson.slug} className="-ml-[0.5rem] flex items-center gap-3 py-0.5">
            <span className={`led ${done ? "led-on" : ""} ring-2 ring-ink`} aria-hidden />
            <Link
              href={`/learn/${slug}/${lesson.slug}`}
              aria-current={lesson.slug === current ? "page" : undefined}
              className={`inline-block py-2 transition-transform hover:translate-x-1 ${lesson.slug === current ? "font-bold" : "underline underline-offset-4"}`}
            >
              {lesson.title}
              {done && <span className="sr-only"> (done)</span>}
            </Link>
          </li>
        );
      })}
      <li className="-ml-[0.5rem] flex items-center gap-3 py-0.5">
        <span className={`led ${best >= 70 ? "led-on" : ""} ring-2 ring-ink`} aria-hidden />
        <Link href={`/learn/${slug}/quiz`} className="py-2 underline underline-offset-4">
          Module quiz{best !== undefined && ` (best ${best}%)`}
        </Link>
      </li>
    </ol>
  );
}
