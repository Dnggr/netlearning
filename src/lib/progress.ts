"use client";
import { useSyncExternalStore } from "react";

const KEY = "netlearning-progress";
export type Progress = { done: string[]; quiz: Record<string, number> };
const EMPTY: Progress = { done: [], quiz: {} };

let cachedRaw: string | null = null;
let cached = EMPTY;

// Anything may be in localStorage: a hand-edited value, or something an older
// version wrote. Keep only what has the right shape, and never throw.
function clean(value: unknown): Progress {
  if (typeof value !== "object" || value === null) return EMPTY;
  const { done, quiz } = value as Partial<Progress>;
  return {
    done: Array.isArray(done) ? done.filter((id) => typeof id === "string") : [],
    quiz:
      typeof quiz === "object" && quiz !== null
        ? Object.fromEntries(Object.entries(quiz).filter(([, n]) => typeof n === "number" && Number.isFinite(n)))
        : {},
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

export function markDone(id: string) {
  const p = read();
  if (!p.done.includes(id)) write({ ...p, done: [...p.done, id] });
}

export function toggleDone(id: string) {
  const p = read();
  write({ ...p, done: p.done.includes(id) ? p.done.filter((d) => d !== id) : [...p.done, id] });
}

export function saveQuiz(module: string, percent: number) {
  const p = read();
  write({ ...p, quiz: { ...p.quiz, [module]: Math.max(percent, p.quiz[module] ?? 0) } });
}

export function replaceProgress(value: unknown) {
  write(clean(value));
}

export const readProgress = () => read();
