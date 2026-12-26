"use client";
import type { CSSProperties } from "react";
import { subjectPlace, type PlaceId } from "@/content/story";
import { useProgress } from "@/lib/progress";
import { useCourse } from "./Course";
import { Ping, PlaceArt } from "./Scene";

// The street in front of a module's place, with one lamp for each lesson. A lamp comes on when its lesson is done.
// On the Explorers missions Ping walks up to the lamp of the lesson that is open.
export function Street({ slug, lesson, place, happy = false }: { slug: string; lesson?: string; place?: PlaceId; happy?: boolean }) {
  const { done } = useProgress();
  const mod = useCourse().find((m) => m.slug === slug);
  if (!mod) return null;
  const on = mod.lessons.map((l) => done.includes(`${slug}/${l.slug}`));
  const count = on.filter(Boolean).length;
  const n = on.length;
  const here = mod.lessons.findIndex((l) => l.slug === lesson);
  // Without a lesson, Ping waits at the first lamp that is still dark.
  const stop = here >= 0 ? here : Math.max(0, on.includes(false) ? on.indexOf(false) : n - 1);
  const at = (i: number) => `${((i + 0.5) / n) * 100}%`;

  return (
    <div className="scene-street" role="img" aria-label={`A street with ${n} lamps, one for each lesson. ${count} of them ${count === 1 ? "is" : "are"} lit.`}>
      <svg className="absolute inset-x-0 bottom-6 h-24 w-full" aria-hidden>
        <defs>
          <pattern id={`far-${slug}`} width={260} height={96} patternUnits="userSpaceOnUse">
            <path d="M0 96V52h44v44zM50 96V22h36v74zM92 96V62h52v34zM150 96V34h40v62zM196 96V56h58v40z" fill="#0b1526" opacity={0.45} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#far-${slug})`} />
      </svg>
      <PlaceArt place={place ?? subjectPlace[mod.track] ?? "racks"} lit={count / n} />
      <div className="scene-road" />
      <div className="absolute inset-0 mx-auto max-w-5xl" aria-hidden>
        {on.map((lit, i) => (
          <svg key={i} viewBox="0 0 40 100" className={`scene-lamp ${i === here && lit ? "scene-lamp-new" : ""}`} style={{ left: at(i) }}>
            {lit && <circle cx={20} cy={18} r={18} fill="#ffd35c" opacity={0.35} />}
            <path d="M20 100V30M12 100h16" stroke="var(--post)" strokeWidth={4} strokeLinecap="round" />
            <path d="M12 10h16l-3 20H15z" fill={lit ? "#ffd35c" : "#33486b"} stroke="var(--post)" strokeWidth={3} strokeLinejoin="round" />
          </svg>
        ))}
        {place ? (
          <div key={stop} className="scene-walk" style={{ left: at(stop), "--step": stop ? `${-100 / n}cqw` : "-4rem" } as CSSProperties}>
            <Ping happy={happy} className="h-11 w-11 sm:h-16 sm:w-16" />
          </div>
        ) : (
          here >= 0 && (
            <svg viewBox="0 0 20 16" className="scene-here today-bob" style={{ left: at(here) }}>
              <path d="M2 2h16l-8 12z" fill="#e8731a" stroke="var(--pen)" strokeWidth={2} strokeLinejoin="round" />
            </svg>
          )
        )}
      </div>
    </div>
  );
}
