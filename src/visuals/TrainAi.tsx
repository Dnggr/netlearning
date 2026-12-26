"use client";
import { useState } from "react";
import { Burst } from "@/components/Burst";
import { type AiLesson, aiSays, aiTests, lessonsForAi } from "./explorer";

// Pick what to show the AI, then see what it makes of four new things. The rule is in explorer.ts.
export function TrainAi() {
  const [shown, setShown] = useState<AiLesson[]>(["red"]);
  const [tested, setTested] = useState(false);
  const says = aiSays(shown);
  const right = says.filter((s, i) => s === aiTests[i].apple).length;
  return (
    <div>
      <fieldset>
        <legend className="font-bold">1. What will you show it?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {lessonsForAi.map((l) => (
            <label key={l.id} className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-ink bg-surface px-3 py-2">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0"
                checked={shown.includes(l.id)}
                onChange={() => {
                  setShown(shown.includes(l.id) ? shown.filter((id) => id !== l.id) : [...shown, l.id]);
                  setTested(false);
                }}
              />
              {l.name}
            </label>
          ))}
        </div>
      </fieldset>
      <button className="btn mt-4" onClick={() => setTested(true)}>
        Train it and test it
      </button>
      <div role="status" className="mt-5 min-h-[14em]">
        {tested && (
          <>
            <p className="font-bold">2. It sees four new things. What does it say?</p>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {aiTests.map((t, i) => (
                <li key={t.name} className={`flex items-center gap-3 rounded-lg border-2 bg-surface px-3 py-2 ${says[i] === t.apple ? "border-pair-green" : "border-pair-brown"}`}>
                  <span className="h-8 w-8 shrink-0 rounded-full border-2 border-ink" style={{ background: t.color }} aria-hidden />
                  <span>
                    <strong>{t.name}:</strong> {says[i] ? "apple" : "not an apple"}. {says[i] === t.apple ? "Right!" : "Wrong!"}
                  </span>
                </li>
              ))}
            </ul>
            {right === 4 ? (
              <p className="pop relative mt-3 w-fit font-bold">
                All four right! You showed it enough to tell them apart.
                <Burst />
              </p>
            ) : (
              <p className="mt-3">{right} of 4 right. What has it not seen yet?</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
