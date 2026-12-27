"use client";
import { useSyncExternalStore } from "react";

const KEY = "netlearning-sound";

// Small tunes, made on the spot, so there are no files to load. Each note: pitch in Hz, when it starts, how long it lasts.
type Note = [pitch: number, start: number, length: number];
const tunes = {
  tap: [[520, 0, 0.06]],
  wrong: [[233, 0, 0.12], [196, 0.12, 0.2]],
  right: [[587, 0, 0.09], [880, 0.09, 0.18]],
  send: [[330, 0, 0.07], [440, 0.06, 0.07], [660, 0.12, 0.12]],
  done: [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.1], [1047, 0.3, 0.32]],
  award: [[392, 0, 0.12], [523, 0.12, 0.12], [659, 0.24, 0.12], [784, 0.36, 0.2], [659, 0.56, 0.1], [1047, 0.66, 0.5]],
} satisfies Record<string, Note[]>;
export type Tune = keyof typeof tunes;
const order = Object.keys(tunes) as Tune[];

// It starts off: many children use this in a classroom. The button in the menu turns it on.
export function soundOn() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("sound", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("sound", cb);
    window.removeEventListener("storage", cb);
  };
}
export const useSound = () => useSyncExternalStore(subscribe, soundOn, () => false);

export function setSound(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Not saved, so it stays off.
  }
  window.dispatchEvent(new Event("sound"));
  play("right");
}

let ctx: AudioContext | undefined;
let waiting: Tune | undefined;

// One press can set off several tunes: a right answer, a finished lesson and an award. Only the grandest is played.
export function play(tune: Tune) {
  if (!soundOn()) return;
  if (waiting) {
    if (order.indexOf(tune) > order.indexOf(waiting)) waiting = tune;
    return;
  }
  waiting = tune;
  setTimeout(() => {
    const notes = tunes[waiting ?? tune];
    waiting = undefined;
    try {
      ctx ??= new AudioContext();
      if (ctx.state === "suspended") void ctx.resume();
      for (const [pitch, start, length] of notes) {
        const at = ctx.currentTime + 0.02 + start;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = pitch;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.14, at + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
        osc.connect(gain).connect(ctx.destination);
        osc.start(at);
        osc.stop(at + length + 0.02);
      }
    } catch {
      // No sound on this device. Nothing depends on it.
    }
  }, 60);
}
