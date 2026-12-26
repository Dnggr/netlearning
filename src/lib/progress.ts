"use client";
import { useSyncExternalStore } from "react";
import { afterCase, type Again } from "./review";
import { readToday, type Today } from "./today";

const KEY = "netlearning-progress";
// `again`: cases to look at once more, and when. See review.ts. `today`: the job of the day. See today.ts.
export type Progress = { done: string[]; quiz: Record<string, number>; again: Again; today?: Today };
const EMPTY: Progress = { done: [], quiz: {}, again: {} };

const numbers = (value: unknown): Record<string, number> => (typeof value === "object" && value !== null ? Object.fromEntries(Object.entries(value).filter(([, n]) => typeof n === "number" && Number.isFinite(n))) : {});

let cachedRaw: string | null = null;
let cached = EMPTY;

// Anything may be in localStorage: a hand-edited value, or something an older
// version wrote. Keep only what has the right shape, and never throw.
function clean(value: unknown): Progress {
  if (typeof value !== "object" || value === null) return EMPTY;
  const { done, quiz, again, today } = value as Partial<Progress>;
  return {
    done: Array.isArray(done) ? done.filter((id) => typeof id === "string") : [],
    quiz: numbers(quiz),
    again: numbers(again),
    today: readToday(today),
  };
}

function read() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY; // storage blocked, for example in private browsing
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
    cached = raw ? clean(JSON.parse(raw)) : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("progress", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("progress", cb);
  };
}

function write(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage full or blocked. The lesson still works; only the record is lost.
  }
  window.dispatchEvent(new Event("progress"));
}

export function useProgress() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

// The time to the last full hour, so that it holds still while a page is drawn. It is 0 while the
// page is built on the server, where there is no visitor and no "now".
const HOUR = 60 * 60 * 1000;
const still = () => () => {};
export const useNow = () => useSyncExternalStore(still, () => Math.floor(Date.now() / HOUR) * HOUR, () => 0);

// The day and the hour on the visitor's own clock, for the job of the day. The day is "" on the server.
export function useClock(): { day: string; hour: number } {
  const text = useSyncExternalStore(still, () => {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}`;
  }, () => " 0");
  const [day, hour] = text.split(" ");
  return { day, hour: Number(hour) };
}

export const setToday = (today: Omit<Today, "at">) => write({ ...read(), today: { ...today, at: Date.now() } });

// The learner has seen that today's job is done.
export function seeToday() {
  const p = read();
  if (p.today) write({ ...p, today: { ...p.today, seen: true } });
}

export function markDone(id: string) {
  const p = read();
  if (!p.done.includes(id)) write({ ...p, done: [...p.done, id] });
}

export function toggleDone(id: string) {
  const p = read();
  write({ ...p, done: p.done.includes(id) ? p.done.filter((d) => d !== id) : [...p.done, id] });
}

// A solved case. `clean` means there was no wrong pick on the way.
export function solveCase(slug: string, clean: boolean) {
  const p = read();
  const id = `case/${slug}`;
  write({ ...p, done: p.done.includes(id) ? p.done : [...p.done, id], again: afterCase(p.again, slug, clean, Date.now()) });
}

export function saveQuiz(module: string, percent: number) {
  const p = read();
  write({ ...p, quiz: { ...p.quiz, [module]: Math.max(percent, p.quiz[module] ?? 0) } });
}

export function replaceProgress(value: unknown) {
  write(clean(value));
}

export const readProgress = () => read();
