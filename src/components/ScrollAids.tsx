"use client";
import { useEffect, useRef, useState } from "react";

// Two small helps on a long page: a bar across the top that fills as you read,
// and a button that takes you back to the top once you are well down the page.
export function ScrollAids() {
  const bar = useRef<HTMLDivElement>(null);
  const [far, setFar] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty("--read", room > 0 ? String(Math.min(1, window.scrollY / room)) : "0");
      setFar(window.scrollY > window.innerHeight * 1.5);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <>
      <div ref={bar} className="reading-bar" aria-hidden />
      {far && (
        <button className="to-top pop" aria-label="Back to the top of the page" onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M10 16V4M4 10l6-6 6 6" />
          </svg>
        </button>
      )}
    </>
  );
}
