"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const never = () => () => {};
const canSpeak = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

// The parts of a lesson worth hearing, in order. Games, screens of code and the hidden
// explanations of key terms are left out.
function parts(root: Element): { el: Element; text: string }[] {
  return [...root.querySelectorAll("[data-read] > p, [data-read] > aside, [data-read] tbody tr, [data-read] > ul > li")].flatMap((el) => {
    const copy = el.cloneNode(true) as Element;
    copy.querySelectorAll(".term-pop, svg, .sr-only").forEach((extra) => extra.remove());
    // Give each cell and each label its own sentence, so the voice pauses between them.
    const text = [...(copy.children.length && copy.matches("tr, aside") ? copy.children : [copy])].map((piece) => piece.textContent?.trim()).filter(Boolean).join(". ").replace(/([.!?])\. /g, "$1 ");
    return text ? [{ el, text }] : [];
  });
}

// Reads the lesson out loud with the browser's own voice and marks the part being read.
// Nothing leaves the page unless the learner has picked an online voice in their own settings.
export function ReadAloud() {
  const able = useSyncExternalStore(never, canSpeak, () => false);
  const [state, setState] = useState<"off" | "on" | "paused">("off");
  const run = useRef(0); // goes up each time reading starts or stops, so old callbacks can tell they are old
  const marked = useRef<Element | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const mark = (el: Element | null) => {
    marked.current?.classList.remove("reading-now");
    el?.classList.add("reading-now");
    marked.current = el;
  };

  // Leaving the page must stop the voice.
  useEffect(
    () => () => {
      run.current++;
      if (canSpeak()) speechSynthesis.cancel();
      marked.current?.classList.remove("reading-now");
      setState("off");
    },
    [],
  );

  if (!able) return null;

  const stop = () => {
    run.current++;
    speechSynthesis.cancel();
    mark(null);
    setState("off");
  };

  const start = () => {
    const root = box.current?.closest("article");
    if (!root) return;
    speechSynthesis.cancel();
    const mine = ++run.current;
    const list = parts(root);
    const say = (i: number) => {
      if (mine !== run.current) return;
      if (i >= list.length) return stop();
      const { el, text } = list[i];
      mark(el);
      const { top, bottom } = el.getBoundingClientRect();
      if (top < 80 || bottom > window.innerHeight) el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = "en-GB";
      speech.rate = 0.92;
      speech.onend = () => say(i + 1);
      speech.onerror = () => mine === run.current && stop();
      speechSynthesis.speak(speech);
    };
    setState("on");
    say(0);
  };

  return (
    <div ref={box} className="mb-6 flex flex-wrap items-center gap-3" role="group" aria-label="Read the lesson out loud">
      {state === "off" ? (
        <button type="button" className="btn btn-quiet text-base" onClick={start}>
          <svg viewBox="0 0 20 20" className="mr-2 inline-block h-5 w-5 align-[-4px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 7.5v5h3l4 3.5V4L6 7.5zM13 7.5a3.5 3.5 0 0 1 0 5M15.3 5a7 7 0 0 1 0 10" />
          </svg>
          Read it to me
        </button>
      ) : (
        <>
          <button
            type="button"
            className="btn btn-quiet text-base"
            onClick={() => {
              if (state === "on") speechSynthesis.pause();
              else speechSynthesis.resume();
              setState(state === "on" ? "paused" : "on");
            }}
          >
            {state === "on" ? "Pause" : "Carry on"}
          </button>
          <button type="button" className="btn btn-quiet text-base" onClick={stop}>
            Stop
          </button>
        </>
      )}
    </div>
  );
}
