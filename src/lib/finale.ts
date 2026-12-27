import type { Progress } from "./progress";

// Kept in the progress record once the last lesson is done. It must never be lost: a lesson
// that is added to the course later does not take the finale or its certificate away.
export const FINALE = "finale/earned";
// The big switch has been thrown, so the lights stay on.
export const LIT = "finale/lit";

export const lessonsLeft = (p: Progress, lessons: string[]) => {
  const have = new Set(p.done);
  return lessons.filter((id) => !have.has(id)).length;
};
export const hasFinale = (p: Progress, lessons: string[]) => p.done.includes(FINALE) || (lessons.length > 0 && lessonsLeft(p, lessons) === 0);
