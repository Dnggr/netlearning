import { PASS } from "./awards.ts";
import type { Progress } from "./progress.ts";
import { due } from "./review.ts";

// "What should I do today?": one small job, never a list. A case that is due for another look
// comes first, then the quiz of a mission that was just finished. After that the jobs take turns.
export const TURNS = ["lesson", "lesson", "case", "lesson", "lesson", "activity"] as const;

// What is kept between visits. `id` is the job that was taken on, or "" if none was yet.
export type Today = { day: string; id: string; at: number; turn: number; skip: string[]; seen: boolean };
export type Kind = "lesson" | "case" | "activity" | "quiz" | "review";
export type Job = { kind: Kind; id: string; title: string; href: string; time: string };
export type Things = {
  next?: string;
  lessons: { id: string; title: string; href: string; minutes: number }[];
  modules: { slug: string; title: string; lessons: string[] }[];
  cases: { slug: string; title: string; lesson: string; hard: boolean }[];
  activities: { slug: string; title: string; lesson: string; time: string }[];
};

export function readToday(value: unknown): Today | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { day, id, at, turn, skip, seen } = value as Partial<Today>;
  if (typeof day !== "string" || typeof id !== "string" || !Number.isFinite(at) || !Number.isInteger(turn) || turn! < 0) return undefined;
  return { day, id, at: at!, turn: turn!, skip: Array.isArray(skip) ? skip.filter((s) => typeof s === "string") : [], seen: seen === true };
}

export function isDone(id: string, at: number, p: Progress): boolean {
  if (id.startsWith("quiz/")) return p.quiz[id.slice(5)] >= PASS;
  // A case that came back for another look is done once it has been solved since.
  if (id.startsWith("case/") && p.again[id.slice(5)] <= at) return false;
  return p.done.includes(id);
}

export function findJob(things: Things, id: string, p: Progress, now: number): Job | undefined {
  const at = id.indexOf("/");
  const [head, slug] = [id.slice(0, at), id.slice(at + 1)];
  if (head === "case") {
    const c = things.cases.find((item) => item.slug === slug);
    return c && { kind: p.again[slug] <= now ? "review" : "case", id, title: c.title, href: `/cases#${slug}`, time: "about 5 minutes" };
  }
  if (head === "activity") {
    const a = things.activities.find((item) => item.slug === slug);
    return a && { kind: "activity", id, title: a.title, href: `/activities#${slug}`, time: a.time };
  }
  if (head === "quiz") {
    const m = things.modules.find((item) => item.slug === slug);
    return m && { kind: "quiz", id, title: m.title, href: `/learn/${slug}/quiz`, time: "about 5 minutes" };
  }
  const l = things.lessons.find((item) => item.id === id);
  return l && { kind: "lesson", id, title: l.title, href: l.href, time: `about ${l.minutes} minutes` };
}

export function pickJob(things: Things, p: Progress, now: number, turn: number, skip: string[]): Job | undefined {
  const free = (id: string) => !skip.includes(id);
  const job = (id: string) => findJob(things, id, p, now);

  const back = due(p.again, now).map((slug) => `case/${slug}`).find((id) => free(id) && job(id));
  if (back) return job(back);

  const learned = p.done.filter((id) => things.lessons.some((l) => l.id === id));
  const last = things.modules.find((m) => m.lessons.includes(learned.at(-1) ?? ""));
  if (last && last.lessons.every((id) => p.done.includes(id)) && !(p.quiz[last.slug] >= PASS) && free(`quiz/${last.slug}`)) return job(`quiz/${last.slug}`);

  // Cases and activities wait until their lesson is done. The one from the newest lesson goes first.
  const newest = <T extends { lesson: string }>(items: T[], id: (item: T) => string) =>
    items
      .filter((item) => learned.includes(item.lesson) && !p.done.includes(id(item)) && free(id(item)))
      .sort((a, b) => learned.indexOf(b.lesson) - learned.indexOf(a.lesson))
      .map(id)[0];
  const best = {
    lesson: () => (things.next && free(things.next) ? things.next : undefined),
    case: () => newest(things.cases.filter((c) => !c.hard), (c) => `case/${c.slug}`) ?? newest(things.cases, (c) => `case/${c.slug}`),
    activity: () => newest(things.activities, (a) => `activity/${a.slug}`),
  };
  for (let i = 0; i < TURNS.length; i++) {
    const id = best[TURNS[(turn + i) % TURNS.length]]();
    if (id) return job(id);
  }
  return undefined;
}

// Whose turn it is. A job that was not finished yesterday is offered again.
export function turnFor(p: Progress, day: string): number {
  const t = p.today;
  if (!t) return 0;
  return t.day !== day && t.id && isDone(t.id, t.at, p) ? t.turn + 1 : t.turn;
}

// What Ping the robot says. Two for each kind, so that it is not the same each day.
export const says: Record<Kind, [string, string]> = {
  lesson: ["Agent! Part of our city is still dark. Learn this one thing and a new light comes on.", "Agent! I found a door that we have not opened yet. Will you look inside for me?"],
  case: ["Agent! Someone is in trouble, and they need a detective. I told them that you would come.", "Agent! A strange thing just went on, and no one knows why. Can you find out?"],
  review: ["Agent! An old case is open again. It fooled you last time. It will not fool you now!", "Agent! Do you know this one? Look with care. Now you know more than you did."],
  activity: ["Agent! Screens off. For this job I need your hands.", "Agent! This one is not on the screen. Go and find what you need, and come back to tell me."],
  quiz: ["Agent! You have done all of this mission. Now show the city what you know.", "Agent! One last thing before this mission is done. Are you ready?"],
};
export const line = (job: Job) => says[job.kind][[...job.id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 2];

export type Sky = "dawn" | "day" | "dusk" | "night";
export const skyAt = (hour: number): Sky => (hour >= 5 && hour < 9 ? "dawn" : hour >= 9 && hour < 17 ? "day" : hour >= 17 && hour < 20 ? "dusk" : "night");

// The city: one window for each thing there is to do. Returns the blocks of flats and, for each
// window, where it is (`y` is the height above the street) and its place in the order in which they light up.
export function city(windows: number) {
  const STEP = 20;
  const blocks: { x: number; width: number; rows: number }[] = [];
  const spots: { x: number; y: number; order: number }[] = [];
  let x = 10;
  // Neighbours get different heights, so that it looks like a city and not a wall.
  for (let b = 0; spots.length < windows; b++) {
    const cols = 3 + (b % 2);
    const rows = Math.min([5, 8, 4, 9, 6, 7, 3, 8][b % 8], Math.ceil((windows - spots.length) / cols));
    for (let i = 0; i < rows * cols && spots.length < windows; i++) spots.push({ x: x + 10 + (i % cols) * STEP, y: Math.floor(i / cols) * STEP, order: 0 });
    blocks.push({ x, width: cols * STEP + 8, rows });
    x += cols * STEP + 20;
  }
  // A step that shares no factor with the total visits each window once, all over the city.
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  let step = 61;
  while (windows > 0 && gcd(step, windows) !== 1) step += 2;
  for (let i = 0; i < windows; i++) spots[(i * step) % windows].order = i;
  return { blocks, spots, width: x };
}
