"use client";
import Link from "next/link";
import { useProgress } from "@/lib/progress";
import { usePaths } from "./Course";
import { PrintCertificate } from "./PrintCertificate";

const PASS = 70;

// Unlocks when every mission quiz has been passed.
export function Certificate() {
  const { quiz } = useProgress();
  const missions = usePaths().find((path) => path.track.id === "junior")?.modules ?? [];
  const passed = missions.filter((m) => quiz[m.slug] >= PASS).length;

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
    <PrintCertificate did="has finished all five missions and is now a" title="Network and Cyber Explorer">
      They can follow a packet across the world, spot a trick, crack a code and defend a school. They always ask before they test, and they tell a grown-up when something is wrong.
    </PrintCertificate>
  );
}
