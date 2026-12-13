"use client";
import { useState } from "react";
import { Device, press } from "./Device";

export function EtherChannel() {
  const [bundled, setBundled] = useState(false);
  const [down, setDown] = useState<number | null>(null);
  // Without a bundle, spanning tree blocks the second link and uses it only as a spare.
  const carrying = [0, 1].filter((i) => i !== down && (bundled || i === (down === 0 ? 1 : 0)));
  const state = (i: number) => (i === down ? "cut" : carrying.includes(i) ? "on" : "blocked");

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {[false, true].map((mode) => (
          <button
            key={String(mode)}
            aria-pressed={bundled === mode}
            className={`btn ${bundled === mode ? "" : "btn-quiet"}`}
            onClick={() => {
              setBundled(mode);
              setDown(null);
            }}
          >
            {mode ? "Bundled as an EtherChannel" : "Two separate links"}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 520 150" className="mt-2 w-full">
        {[0, 1].map((i) => {
          const y = 55 + i * 30;
          const s = state(i);
          return (
            <g key={i} {...press(() => setDown(down === i ? null : i), `1 Gbps, ${s === "on" ? "carrying traffic" : s === "blocked" ? "blocked by spanning tree" : "cut"}. ${down === i ? "Repair" : "Cut"} link ${i + 1}`)}>
              <line x1={110} y1={y} x2={410} y2={y} stroke="transparent" strokeWidth={22} />
              <line x1={110} y1={y} x2={410} y2={y} stroke={s === "on" ? "#2e9b57" : s === "blocked" ? "#e8731a" : "var(--brown)"} strokeWidth={s === "on" ? 6 : 3} strokeDasharray={s === "on" ? undefined : s === "blocked" ? "10 7" : "3 10"} />
              <text x={260} y={y - 9} textAnchor="middle" fontSize={12} fill="var(--ink)" stroke="var(--surface)" strokeWidth={4} paintOrder="stroke">
                1 Gbps, {s === "on" ? "carrying traffic" : s === "blocked" ? "blocked by spanning tree" : "cut"}
              </text>
            </g>
          );
        })}
        {bundled && <ellipse cx={260} cy={70} rx={26} ry={34} fill="none" stroke="var(--ink)" strokeWidth={2} />}
        <Device kind="switch" x={80} y={70} label="SW1" />
        <Device kind="switch" x={440} y={70} label="SW2" />
      </svg>
      <p role="status" className="min-h-[5em]">
        <strong>Usable speed: {carrying.length} Gbps.</strong>{" "}
        {bundled
          ? down === null
            ? "The switches treat both cables as one logical link, so spanning tree has nothing to block and you get the speed of both."
            : "One cable is gone and the bundle simply carries on at half speed. No port had to change state, so nobody notices."
          : down === null
            ? "Two cables between the same switches form a loop, so spanning tree blocks one. You paid for two links and use one."
            : "The spare link takes over, but only after spanning tree has reacted, and you still get the speed of one."}{" "}
        Select a cable to cut it.
      </p>
    </div>
  );
}
