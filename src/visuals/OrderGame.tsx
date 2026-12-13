"use client";
import { useState } from "react";
import { Burst } from "@/components/Burst";

export type OrderStep = { name: string; why: string };

// Steps shown out of order. The learner picks what comes next, one step at a time.
export function OrderGame({ prompt, steps, done }: { prompt: string; steps: OrderStep[]; done: string }) {
  const [placed, setPlaced] = useState(0); // how many steps are in place
  const [wrong, setWrong] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  // A fixed shuffle, so the page is the same on the server and in the browser.
  const mix = (i: number) => (i * i * 7 + i * 3 + 5) % 11;
  const shuffled = steps.map((_, i) => i).sort((a, b) => mix(a) - mix(b));
  const finished = placed === steps.length;

  return (
    <div>
      <p className="font-bold">{prompt}</p>
      <ol className="mt-3 grid gap-1.5">
        {steps.slice(0, placed).map((step, i) => (
          <li key={step.name} className="pop rounded-lg border-2 border-ink bg-pair-green/15 px-3 py-2">
            <strong>
              {i + 1}. {step.name}.
            </strong>{" "}
            {step.why}
          </li>
        ))}
        {!finished && (
          <li className="rounded-lg border-2 border-dashed border-line px-3 py-2 text-muted">
            {placed + 1}. {placed === 0 ? "What comes first?" : "What comes next?"}
          </li>
        )}
      </ol>

      {!finished && (
        <div className="mt-3 flex flex-wrap gap-2">
          {shuffled
            .filter((i) => i >= placed)
            .map((i) => (
              <button
                key={steps[i].name}
                onClick={() => {
                  if (i === placed) {
                    setPlaced(placed + 1);
                    setWrong(null);
                  } else {
                    setWrong(i);
                    setMisses(misses + 1);
                  }
                }}
                className={`cursor-pointer rounded-md border-2 border-ink px-3 py-2 font-bold transition-transform hover:-translate-y-0.5 ${wrong === i ? "shake bg-pair-brown text-on-brown" : "bg-surface"}`}
              >
                {steps[i].name}
              </button>
            ))}
        </div>
      )}

      <div role="status" className="mt-3 min-h-[3.5em]">
        {wrong !== null && !finished && (
          <p key={`${wrong}-${misses}`} className="pop border-l-8 border-pair-brown bg-panel px-4 py-2">
            <strong>Not yet.</strong> {steps[wrong].name} matters, but something has to happen before it.
          </p>
        )}
        {finished && (
          <p className="pop relative w-fit font-bold">
            <span className="led led-on mr-2" aria-hidden />
            {done} {misses === 0 ? "First try, no mistakes." : ""}
            <Burst />
          </p>
        )}
      </div>
      {finished && (
        <button
          className="btn btn-quiet mt-2 text-base"
          onClick={() => {
            setPlaced(0);
            setMisses(0);
          }}
        >
          Try it again
        </button>
      )}
    </div>
  );
}
