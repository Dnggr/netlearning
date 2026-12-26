"use client";
import { toggleDone, useProgress } from "@/lib/progress";

export function ActivityTick({ slug, title }: { slug: string; title: string }) {
  const id = `activity/${slug}`;
  const done = useProgress().done.includes(id);
  return (
    <label className="mt-5 flex w-fit cursor-pointer items-center gap-3 rounded-lg border-2 border-ink bg-panel px-4 py-2 font-bold print:hidden">
      <input type="checkbox" className="h-5 w-5" checked={done} onChange={() => toggleDone(id)} />
      <span>
        We did it!<span className="sr-only"> {title}</span>
      </span>
    </label>
  );
}
