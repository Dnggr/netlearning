"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { challenges } from "@/lab/challenges";
import { earnedAwards, type Award } from "@/lib/awardList";
import { FINALE, hasFinale } from "@/lib/finale";
import { markDone, readProgress } from "@/lib/progress";
import { play } from "@/lib/sound";
import { AwardMark } from "./AwardMark";
import { Burst } from "./Burst";
import { useCourse } from "./Course";

// Says so, wherever you are, at the moment that an award is earned.
export function AwardToast() {
  const course = useCourse();
  // The finale says it better, and the message would lie over its title.
  const quiet = usePathname() === "/finale";
  const [fresh, setFresh] = useState<Award[]>([]);

  useEffect(() => {
    // Kept for good, so that a lesson added later does not take it away.
    const ids = course.flatMap((m) => m.lessons.map((l) => `${m.slug}/${l.slug}`));
    const keep = () => {
      if (!readProgress().done.includes(FINALE) && hasFinale(readProgress(), ids)) markDone(FINALE);
    };
    keep();
    let had = earnedAwards(readProgress(), course, challenges).map((a) => a.name);
    const check = () => {
      const now = earnedAwards(readProgress(), course, challenges);
      const gained = now.filter((a) => !had.includes(a.name));
      had = now.map((a) => a.name);
      keep();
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
      {fresh.length > 0 && !quiet && (
        <div key={fresh[0].name} className="award-card relative flex items-center gap-3 rounded-xl border-2 border-ink bg-surface p-3 pl-4 shadow-[5px_5px_0_var(--color-pair-orange)]">
          <span className="relative">
            <AwardMark color={fresh[0].color} />
            <Burst />
          </span>
          <p className="min-w-0 flex-1 leading-snug">
            <span className="block text-base">{fresh.length > 1 ? `${fresh.length} new awards!` : "New award!"}</span>
            <strong className="block font-display text-xl">{fresh.map((a) => a.name).join(", ")}</strong>
            <Link href={fresh.some((a) => a.name === "The whole course") ? "/finale" : "/progress"} onClick={() => setFresh([])} className="inline-block py-1 text-base font-bold underline underline-offset-4">
              {fresh.some((a) => a.name === "The whole course") ? "Light up the city" : "See my awards"}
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
