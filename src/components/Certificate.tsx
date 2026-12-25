"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { useProgress } from "@/lib/progress";
import { Burst } from "./Burst";
import { usePaths } from "./Course";

const PASS = 70;

// Unlocks when every mission quiz has been passed. The name is only drawn on the page:
// it is not saved and not sent anywhere.
export function Certificate() {
  const { quiz } = useProgress();
  const missions = usePaths().find((path) => path.track.id === "junior")?.modules ?? [];
  const passed = missions.filter((m) => quiz[m.slug] >= PASS).length;
  const [name, setName] = useState("");
  const id = useId();

  if (passed < missions.length)
    return (
      <div className="card max-w-2xl p-6">
        <p className="font-display text-3xl font-bold">
          {passed} of {missions.length} missions passed
        </p>
        <p className="mt-2">Pass the quiz at the end of each mission with {PASS}% or more. Then your certificate opens up here.</p>
        <ul className="mt-4 space-y-2">
          {missions.map((m) => (
            <li key={m.slug} className="flex items-center gap-3">
              <span className={`led ${quiz[m.slug] >= PASS ? "led-on" : ""}`} aria-hidden />
              <Link href={`/learn/${m.slug}`} className="underline underline-offset-4">
                {m.label}: {m.title}
              </Link>
              <span className="ml-auto text-base text-muted">{quiz[m.slug] === undefined ? "not taken yet" : `best ${quiz[m.slug]}%`}</span>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <div>
      <div className="mb-6 max-w-md print:hidden">
        <label htmlFor={id} className="font-bold">
          What name should it say?
        </label>
        <p className="text-base text-muted">A first name or a nickname is best. It stays on this page. We do not save it or send it.</p>
        <input id={id} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} autoComplete="off" className="mt-2 w-full rounded-lg border-2 border-ink bg-surface px-3 py-2" />
      </div>
      <div className="certificate max-w-3xl rounded-xl border-4 border-ink bg-surface p-8 text-center sm:p-12">
        <div className="cable rounded-full" aria-hidden />
        <p className="mt-8 font-bold tracking-wide text-muted uppercase">This is to say that</p>
        <p className="relative mt-3 min-h-[1.2em] font-display text-5xl font-bold">
          {name || "Your name"}
          <Burst />
        </p>
        <p className="mx-auto mt-5 max-w-[44ch] text-xl">has finished all four missions and is now a</p>
        <p className="mt-3 font-display text-4xl font-bold">Network and Cyber Explorer</p>
        <p className="mx-auto mt-5 max-w-[52ch]">They can follow a packet across the world, spot a trick, crack a code and defend a school. They always ask before they test, and they tell a grown-up when something is wrong.</p>
        <p className="mt-8 font-display text-2xl font-bold">NetLearning</p>
        <div className="cable mt-6 rounded-full" aria-hidden />
      </div>
      <button className="btn mt-6 print:hidden" onClick={() => window.print()}>
        Print it
      </button>
    </div>
  );
}
