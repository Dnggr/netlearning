"use client";
import { useState } from "react";
import { rich } from "@/lib/rich";

export type SortItem = { name: string; answer: number; why: string };

// Shows one item at a time; the learner picks which of `choices` it belongs to.
export function SortGame({ prompt, choices, items }: { prompt: string; choices: string[]; items: SortItem[] }) {
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState<number[]>([]);
  const score = items.length - misses.length;
  const [picked, setPicked] = useState<number | null>(null);

  if (index === items.length) {
    return (
      <div role="status">
        <p className="font-display text-4xl font-bold">
          {score} of {items.length} correct
        </p>
        {misses.length > 0 && (
          <ul className="mt-3 space-y-2">
            {misses.map((i) => (
              <li key={i} className="border-l-8 border-pair-brown bg-panel px-4 py-2">
                <strong>{items[i].name}</strong> belongs with <strong>{choices[items[i].answer]}</strong>. {items[i].why}
              </li>
            ))}
          </ul>
        )}
        <button
          className="btn mt-4"
          onClick={() => {
            setIndex(0);
            setMisses([]);
          }}
        >
          Play again
        </button>
      </div>
    );
  }

  const item = items[index];
  return (
    <div>
      <p className="text-base text-muted">
        Item {index + 1} of {items.length}. {prompt}
      </p>
      <p className="mt-1 font-display text-3xl font-bold">{rich(item.name)}</p>
      <div className="mt-4 grid max-w-sm gap-1.5">
        {choices.map((name, i) => {
          let style = "bg-surface";
          if (picked !== null && i === item.answer) style = "bg-pair-green text-on-green";
          else if (picked === i) style = "bg-pair-brown text-on-brown";
          return (
            <button
              key={name}
              disabled={picked !== null}
              onClick={() => {
                setPicked(i);
                if (i !== item.answer) setMisses([...misses, index]);
              }}
              className={`rounded-md border-2 border-ink px-4 py-2 text-left font-bold ${style} ${picked === null ? "cursor-pointer" : ""}`}
            >
              {name}
            </button>
          );
        })}
      </div>
      <div role="status" className="mt-3 min-h-[6.5em]">
        {picked !== null && (
          <>
            <p>
              <strong>{picked === item.answer ? "Correct." : "Not quite."}</strong> {item.why}
            </p>
            <button
              className="btn mt-3"
              onClick={() => {
                setIndex(index + 1);
                setPicked(null);
              }}
            >
              {index === items.length - 1 ? "See my score" : "Next item"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
