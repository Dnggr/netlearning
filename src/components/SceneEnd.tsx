import type { ReactNode } from "react";
import type { PlaceId } from "@/content/story";
import { SkyArt } from "./Scene";
import { Street } from "./Street";

// How a lesson or a mission ends: the same place as at the start, with one more lamp lit.
export function SceneEnd({ slug, lesson, place, says, children }: { slug: string; lesson?: string; place?: PlaceId; says?: string; children?: ReactNode }) {
  return (
    <div className="scene scene-end pop">
      <SkyArt />
      <div className="relative m-4 rounded-xl border-2 border-ink bg-surface p-4 sm:m-5 sm:p-5">
        {says && (
          <p className="text-xl">
            <strong className="font-display">Ping: </strong>
            {says}
          </p>
        )}
        {children}
      </div>
      <Street slug={slug} lesson={lesson} place={place} happy />
    </div>
  );
}
