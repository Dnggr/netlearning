"use client";
import { useState } from "react";

// Code with an explanation for each line. `note` empty means the line is not selectable.
export function CodeWalk({ title, lines }: { title: string; lines: [code: string, note: string][] }) {
  const first = lines.findIndex(([, note]) => note);
  const [picked, setPicked] = useState(first);
  return (
    <div>
      <p className="font-bold">{title}</p>
      <p className="text-base text-muted">Select a line to see what it does.</p>
      <div className="mt-2 overflow-x-auto rounded-lg border-2 border-ink bg-[#0b1220] py-2 font-mono text-sm text-white">
        {lines.map(([code, note], i) =>
          note ? (
            <button key={i} aria-pressed={picked === i} onClick={() => setPicked(i)} className={`block w-full min-w-max cursor-pointer px-3 py-1 text-left whitespace-pre ${picked === i ? "bg-[#e8731a] text-black" : "hover:bg-white/10"}`}>
              {code}
            </button>
          ) : (
            <p key={i} className="px-3 py-1 whitespace-pre text-[#9fb0c3]">
              {code || " "}
            </p>
          ),
        )}
      </div>
      <p key={picked} role="status" className="pop mt-3 min-h-[5em] border-l-8 border-pair-green bg-panel px-4 py-3">
        {lines[picked][1]}
      </p>
    </div>
  );
}
