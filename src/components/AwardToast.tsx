"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { challenges } from "@/lab/challenges";
import { earnedAwards, type Award } from "@/lib/awardList";
import { readProgress } from "@/lib/progress";
import { play } from "@/lib/sound";
import { AwardMark } from "./AwardMark";
import { Burst } from "./Burst";
import { useCourse } from "./Course";

const labs = challenges.map((c) => c.slug);

// Says so, wherever you are, at the moment that an award is earned.
export function AwardToast() {
  const course = useCourse();
  const [fresh, setFresh] = useState<Award[]>([]);

  useEffect(() => {
    let had = earnedAwards(readProgress(), course, labs).map((a) => a.name);
    const check = () => {
      const now = earnedAwards(readProgress(), course, labs);
      const gained = now.filter((a) => !had.includes(a.name));
      had = now.map((a) => a.name);
      // More than three at once is a saved copy being loaded, not something that was just done.
      if (!gained.length || gained.length > 3) return;
      setFresh(gained);
      play("award");
    };
    window.addEventListener("progress", check);
    return () => window.removeEventListener("progress", check);
  }, [course]);

  useEffect(() => {
    if (!fresh.length) return;
    const timer = setTimeout(() => setFresh([]), 12000);
    return () => clearTimeout(timer);
  }, [fresh]);

  return (
    <div role="status" className="award-toast print:hidden">
      {fresh.length > 0 && (
        <div key={fresh[0].name} className="award-card relative flex items-center gap-3 rounded-xl border-2 border-ink bg-surface p-3 pl-4 shadow-[5px_5px_0_var(--color-pair-orange)]">
          <span className="relative">
            <AwardMark color={fresh[0].color} />
            <Burst />
          </span>
          <p className="min-w-0 flex-1 leading-snug">
            <span className="block text-base">{fresh.length > 1 ? `${fresh.length} new awards!` : "New award!"}</span>
            <strong className="block font-display text-xl">{fresh.map((a) => a.name).join(", ")}</strong>
            <Link href="/progress" onClick={() => setFresh([])} className="inline-block py-1 text-base font-bold underline underline-offset-4">
              See my awards
            </Link>
          </p>
          <button className="grid h-10 w-10 flex-none cursor-pointer place-items-center self-start rounded-md hover:bg-panel" onClick={() => setFresh([])} aria-label="Close this message">
            <svg viewBox="0 0 20 20" className="h-4 w-4" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden>
              <path d="M3 3l14 14M17 3 3 17" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
