import type { ReactNode } from "react";
import type { PlaceId } from "@/content/story";
import { SkyArt } from "./Scene";
import { Street } from "./Street";

// Where a lesson or a mission opens: its title on a card, the sky above and the street below, from edge to edge.
export function LessonScene({ slug, lesson, place, children }: { slug: string; lesson?: string; place?: PlaceId; children: ReactNode }) {
  return (
    <div className="scene lesson-scene">
      <SkyArt />
      <div className="relative mx-auto w-full max-w-6xl px-4 pt-6 sm:px-5 sm:pt-8">
        <div className="rise max-w-3xl rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--track)] sm:p-7">{children}</div>
      </div>
      <Street slug={slug} lesson={lesson} place={place} />
    </div>
  );
}

// What Ping says. The quote marks are drawn, so that a screen reader hears who speaks instead.
export function PingSays({ children }: { children: ReactNode }) {
  return (
    <div data-read className="mt-4 border-l-8 border-(--track) pl-4 text-xl">
      <p>
        <strong className="font-display">Ping: </strong>
        {children}
      </p>
    </div>
  );
}
