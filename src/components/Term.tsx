"use client";
import Link from "next/link";
import { useCallback, useId, useLayoutEffect, useRef } from "react";

// A key term that explains itself when pressed. The explanation is a native popover:
// it closes on Escape or on a press anywhere else, and it works without any script state.
export function Term({ word, title, means, href }: { word: string; title: string; means: string; href: string }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);

  const close = useCallback(() => bubble.current?.hidePopover?.(), []);

  // A page that is navigated away from is kept, hidden, and comes back as it was.
  // An open explanation should not be waiting there, so close it on the way out.
  useLayoutEffect(() => {
    const el = bubble.current;
    return () => {
      window.removeEventListener("scroll", close);
      el?.hidePopover?.();
    };
  }, [close]);

  // Put the bubble under the word, or above it when there is no room below.
  const place = () => {
    const word = button.current?.getBoundingClientRect();
    const el = bubble.current;
    if (!word || !el) return;
    const width = Math.min(352, window.innerWidth - 24);
    el.style.width = `${width}px`;
    el.style.left = `${Math.max(12, Math.min(word.left, window.innerWidth - width - 12))}px`;
    const below = window.innerHeight - word.bottom;
    if (below < 200 && word.top > below) {
      el.style.top = "auto";
      el.style.bottom = `${window.innerHeight - word.top + 8}px`;
    } else {
      el.style.bottom = "auto";
      el.style.top = `${word.bottom + 8}px`;
    }
  };

  return (
    <>
      <button ref={button} type="button" popoverTarget={id} className="term">
        {word}
      </button>
      <span
        id={id}
        ref={bubble}
        popover="auto"
        className="term-pop"
        onBeforeToggle={(event) => {
          if (event.newState === "open") place();
        }}
        onToggle={(event) => {
          // The bubble is fixed to the screen, so it would drift away from its word on a scroll.
          if (event.newState === "open") window.addEventListener("scroll", close, { passive: true, once: true });
          else window.removeEventListener("scroll", close);
        }}
      >
        <strong className="block font-display text-xl leading-tight">{title}</strong>
        <span className="mt-1 block">{means}</span>
        <Link href={href} className="mt-2 inline-block text-sm font-bold underline underline-offset-4">
          Open the glossary
        </Link>
      </span>
    </>
  );
}
