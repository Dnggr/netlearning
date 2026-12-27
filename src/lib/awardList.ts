import { DETECTIVE_CASES, isDetective, isExplorer, PASS } from "./awards.ts";
import { FINALE } from "./finale.ts";
import type { Progress } from "./progress";

const HANDS_ON = 6;
type Module = { slug: string; lessons: { slug: string }[] };
type Lab = { slug: string; starter?: boolean; warmup?: boolean };
type Facts = { progress: Progress; lessons: number; total: number; passed: number; labs: Lab[]; finished: (slug: string) => boolean };
export type Award = { name: string; how: string; color: string };

// Small rewards along the way. Each one names exactly what earns it.
export const awards: (Award & { earned: (facts: Facts) => boolean })[] = [
  { name: "First packet", how: "Finish your first lesson.", color: "orange", earned: (f) => f.lessons >= 1 },
  { name: "Explorer", how: "Pass the quizzes of the first five Explorers missions.", color: "brown", earned: (f) => isExplorer(f.progress) },
  { name: "Up and running", how: "Finish ten lessons.", color: "orange", earned: (f) => f.lessons >= 10 },
  { name: "Halfway there", how: "Finish half of all the lessons.", color: "orange", earned: (f) => f.lessons >= f.total / 2 },
  { name: "Solid foundations", how: "Finish the first six networking modules.", color: "orange", earned: (f) => ["how-networks-work", "the-layers", "addressing", "switching-and-routing", "services", "troubleshooting"].every(f.finished) },
  { name: "At home in the terminal", how: "Finish Linux from zero.", color: "green", earned: (f) => f.finished("linux-basics") },
  { name: "Hard target", how: "Finish Cybersecurity basics.", color: "blue", earned: (f) => f.finished("security-basics") },
  { name: "Defender", how: "Finish Attacks and defences.", color: "blue", earned: (f) => f.finished("network-defence") },
  { name: "Rescue crew", how: "Finish Fixing a broken Linux server.", color: "green", earned: (f) => f.finished("linux-rescue") },
  { name: "Web guard", how: "Finish How websites are attacked and defended.", color: "blue", earned: (f) => f.finished("web-security") },
  { name: "On watch", how: "Finish A day as a defender.", color: "blue", earned: (f) => f.finished("security-operations") },
  { name: "Quiz regular", how: `Pass five quizzes with ${PASS}% or more.`, color: "green", earned: (f) => f.passed >= 5 },
  { name: "Full marks", how: "Score 100% in any quiz.", color: "green", earned: (f) => Object.entries(f.progress.quiz).some(([name, score]) => name !== "exam" && score === 100) },
  { name: "Plugged in", how: "Do the starter jobs in the lab.", color: "orange", earned: (f) => f.labs.every((lab) => !lab.starter || f.progress.done.includes(`lab/${lab.slug}`)) },
  { name: "Lab builder", how: "Do all the city repairs in the lab. The warm-ups do not count.", color: "brown", earned: (f) => f.labs.every((lab) => lab.starter || lab.warmup || f.progress.done.includes(`lab/${lab.slug}`)) },
  { name: "Case closer", how: `Solve ${DETECTIVE_CASES} Case files.`, color: "blue", earned: (f) => isDetective(f.progress) },
  { name: "Hands on", how: `Do ${HANDS_ON} activities away from the screen.`, color: "green", earned: (f) => f.progress.done.filter((id) => id.startsWith("activity/")).length >= HANDS_ON },
  { name: "Under pressure", how: `Score ${PASS}% or more in the timed test.`, color: "brown", earned: (f) => f.progress.quiz.exam >= PASS },
  { name: "The whole course", how: "Finish every lesson.", color: "brown", earned: (f) => f.progress.done.includes(FINALE) || f.lessons >= f.total },
];

export function earnedAwards(progress: Progress, course: Module[], labs: Lab[]): Award[] {
  const ids = course.flatMap((m) => m.lessons.map((l) => `${m.slug}/${l.slug}`));
  const done = new Set(progress.done);
  const facts: Facts = {
    progress,
    lessons: ids.filter((id) => done.has(id)).length,
    total: ids.length,
    passed: course.filter((m) => progress.quiz[m.slug] >= PASS).length,
    labs,
    finished: (slug) => course.find((m) => m.slug === slug)?.lessons.every((l) => done.has(`${slug}/${l.slug}`)) ?? false,
  };
  return awards.filter((award) => award.earned(facts));
}
