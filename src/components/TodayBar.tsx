"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { seeToday, useClock, useProgress } from "@/lib/progress";
import { isDone } from "@/lib/today";

// Tells the learner that today's job is done, wherever they finished it, so that they know they may stop.
export function TodayBar() {
  const p = useProgress();
  const { day } = useClock();
  const path = usePathname();
  const t = p.today;
  const show = path !== "/today" && !!t && t.day === day && !!t.id && !t.seen && isDone(t.id, t.at, p);
  return (
    <div role="status" className={show ? "sticky bottom-0 z-10 border-t-2 border-ink bg-surface print:hidden" : ""}>
      {show && (
        <div className="rise mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <p className="flex-1 basis-60 font-bold">Job done for today, agent! A light just came on in the city.</p>
          <Link className="btn" href="/today" onClick={seeToday}>
            See the city
          </Link>
          <button className="btn btn-quiet" onClick={seeToday}>
            Stay here
          </button>
        </div>
      )}
    </div>
  );
}
