"use client";
import { createContext, use, type ReactNode } from "react";
import { tracks } from "@/content/tracks";
import type { OutlineLesson, OutlineModule } from "@/content/types";
import { useProgress } from "@/lib/progress";

// The outline of the course, handed down once from the layout. Menus and progress bars
// read it from here, so the lesson text itself never has to travel with them.
const CourseContext = createContext<OutlineModule[]>([]);

export function CourseProvider({ outline, children }: { outline: OutlineModule[]; children: ReactNode }) {
  return <CourseContext value={outline}>{children}</CourseContext>;
}

export const useCourse = () => use(CourseContext);

// A lesson together with where it lives: its id in the progress record, its address and its module.
export type Step = OutlineLesson & { id: string; href: string; module: OutlineModule };

const steps = (modules: OutlineModule[]): Step[] => modules.flatMap((m) => m.lessons.map((l) => ({ ...l, id: `${m.slug}/${l.slug}`, href: `/learn/${m.slug}/${l.slug}`, module: m })));

// Every lesson, in the order the modules are numbered.
export const useLessons = () => steps(useCourse());

// The Explorers path and the three subjects, each with its modules and lessons in the order they are meant to be taken.
// That is not always the numbered order: Linux from zero is module 19 and comes before module 14.
export function usePaths() {
  const course = useCourse();
  return tracks.map((track) => {
    const modules = track.groups.flatMap((group) => group.modules.flatMap((slug) => course.find((m) => m.slug === slug) ?? []));
    return { track, modules, lessons: steps(modules) };
  });
}

// Where to send someone who presses Continue: on from the lesson they finished last, staying in
// the subject they were studying. `started` is false for someone who has not finished a lesson yet.
export function useNextLesson(): { started: boolean; next?: Step } {
  const paths = usePaths();
  const { done } = useProgress();
  const all = paths.flatMap((path) => path.lessons);
  const open = (lesson: Step) => !done.includes(lesson.id);
  const last = done.findLast((id) => all.some((lesson) => lesson.id === id));
  if (!last) return { started: false, next: all[0] };
  const path = paths.find((p) => p.lessons.some((lesson) => lesson.id === last))!;
  const at = path.lessons.findIndex((lesson) => lesson.id === last);
  return { started: true, next: path.lessons.slice(at + 1).find(open) ?? path.lessons.find(open) ?? all.find(open) };
}
