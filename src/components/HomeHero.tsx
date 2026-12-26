"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { play } from "@/lib/sound";
import { Ping, PlaceArt, SkyArt } from "./Scene";

const WIRE = "M96 116Q200 160 305 114Q420 160 530 134";
// How far along the wire the packet is at each stage, and what Ping says about it.
const stages: { at: number; says: string }[] = [
  { at: 0, says: "This house wants a page from the big server. Tap the button, and follow the orange packet!" },
  { at: 47.5, says: "Off it goes, down the wire. It has two addresses on it: where it is going, and where it came from." },
  { at: 47.5, says: "Stop! This is the router. It reads the address, and picks the best way to go." },
  { at: 100, says: "On to the server. It never sleeps. It waits all day for packets like yours." },
  { at: 0, says: "It got there! Now the answer flies back home, to the address on your packet." },
  { at: 0, says: "There and back! In real life, that takes less time than a blink. Now you know how each page gets to you." },
];
const LAST = stages.length - 1;

// The top of the home page: a street with a house, a router and a server, and a packet to send between them.
export function HomeHero({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState(0);
  const street = useRef<HTMLDivElement>(null);
  const moving = stage > 0 && stage < LAST;
  useEffect(() => {
    if (!moving) return;
    const timer = setTimeout(() => {
      setStage(stage + 1);
      play(stage + 1 === LAST ? "done" : "send");
    }, 3200);
    return () => clearTimeout(timer);
  }, [stage, moving]);

  return (
    <div className="scene home-scene">
      <SkyArt />
      <div className="home-ground" aria-hidden />
      <div className="relative mx-auto grid w-full max-w-6xl items-end gap-x-8 px-4 pt-6 sm:px-5 lg:grid-cols-[1fr_1.15fr] lg:pt-10">
        <div className="rounded-2xl border-2 border-ink bg-surface p-5 shadow-[6px_6px_0_var(--color-pair-orange)] sm:p-7 lg:mb-14">{children}</div>
        <div ref={street} className="mt-6 scroll-mb-(--tabs) lg:mt-0">
          <div className="flex items-end gap-2 sm:gap-4">
            <Ping happy={stage === LAST} className="h-20 w-20 sm:h-28 sm:w-28" />
            <div className="home-bubble">
              <p role="status" className="min-h-[4.8em] sm:min-h-[3.2em]">
                <strong className="font-display">Ping: </strong>
                {stages[stage].says}
              </p>
              <button
                className="btn mt-2"
                disabled={moving}
                onClick={() => {
                  setStage(1);
                  street.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
                  play("send");
                }}
              >
                {moving ? "On its way" : stage ? "Send one more" : "Send a packet"}
              </button>
            </div>
          </div>
          <svg viewBox="0 0 640 220" className="block w-full overflow-visible" role="img" aria-label="A street with a house, a router and a big server, with a wire from one to the next.">
            <PlaceArt place="post" lit={stage >= 2 ? 1 : 0} at={{ x: 190, y: 92, width: 230 }} />
            <PlaceArt place="racks" lit={stage >= 4 ? 1 : 0.2} at={{ x: 424, y: 100, width: 216 }} />
            <g stroke="#0b1526" strokeWidth={3} strokeLinejoin="round">
              <path d="M96 150v-34" />
              <path d="M26 220v-58h92v58z" fill="#4d8df0" />
              <path d="M14 164l58-44 58 44z" fill="#d43d2a" />
              <path d="M82 220v-34h22v34z" fill="#5a3a22" />
              <rect x={38} y={178} width={30} height={22} rx={2} fill={stage === LAST ? "#ffd35c" : "#33486b"} className="transition-[fill] duration-700" />
              <path d="M53 178v22" />
            </g>
            <path d={WIRE} fill="none" stroke="var(--pen)" strokeWidth={3} strokeLinecap="round" />
            {[
              [96, 116],
              [305, 114],
              [530, 134],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r={5} fill="#e8a13a" stroke="#0b1526" strokeWidth={2} />
            ))}
            {stage > 0 && (
              <g className="home-packet" style={{ offsetPath: `path("${WIRE}")`, offsetDistance: `${stages[stage].at}%` }}>
                <circle className="motion-only home-ring" r={20} fill="none" stroke={stage >= 4 ? "#5fd08a" : "#ffd35c"} strokeWidth={4} />
                <rect x={-17} y={-12} width={34} height={24} rx={4} fill={stage >= 4 ? "#2e9b57" : "#e8731a"} stroke="#0b1526" strokeWidth={3} />
                <path d="m-15-10 15 11 15-11" fill="none" stroke="#0b1526" strokeWidth={3} strokeLinejoin="round" />
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
