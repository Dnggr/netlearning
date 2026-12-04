"use client";
import { useSyncExternalStore } from "react";

const KEY = "netlearning-progress";
export type Progress = { done: string[]; quiz: Record<string, number> };
const EMPTY: Progress = { done: [], quiz: {} };

let cachedRaw: string | null = null;
let cached = EMPTY;

function read() {
  const raw = localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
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
  localStorage.setItem(KEY, JSON.stringify(p));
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
