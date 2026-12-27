"use client";
import { useEffect } from "react";
import { play } from "@/lib/sound";

const colors = ["#e8731a", "#2e9b57", "#2563c9", "#7a4b2a"];

// A one-off spray of wire-coloured packets, with a tune if the sound is on. Put it inside a `relative` element.
export function Burst() {
  useEffect(() => play("done"), []);
  return (
    <span className="burst" aria-hidden>
      {Array.from({ length: 28 }, (_, i) => (
        <i key={i} style={{ "--angle": `${i * 13}deg`, "--reach": `${60 + ((i * 7) % 5) * 26}px`, "--spin": `${((i * 5) % 7) * 90 - 270}deg`, background: colors[i % 4] } as React.CSSProperties} />
      ))}
    </span>
  );
}
