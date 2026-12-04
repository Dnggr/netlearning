"use client";
import { useState } from "react";
import { Device } from "./Device";

const INK = "var(--ink)";
const YOU = "#e8731a";

const Line = ({ d }: { d: string }) => <path d={d} stroke={INK} strokeWidth={2} fill="none" />;

const House = ({ x, y, you }: { x: number; y: number; you?: boolean }) => (
  <path
    d={`M${x - 16} ${y + 14}v-18l16-13 16 13v18z`}
    fill={you ? YOU : "var(--surface)"}
    stroke={INK}
    strokeWidth={2}
    strokeLinejoin="round"
  />
);

const levels = [
  {
    name: "Your home",
    text: "A LAN: your devices and your router in one place. Everything here belongs to you.",
    scene: (
      <>
        <Line d="M260 110L110 60M260 110L110 170M260 110L410 60M260 110L410 170" />
        <Device kind="router" x={260} y={110} label="Your router" fill={YOU} />
        <Device kind="pc" x={110} y={60} label="Laptop" />
        <Device kind="pc" x={110} y={170} label="TV" />
        <Device kind="pc" x={410} y={60} label="Phone" />
        <Device kind="pc" x={410} y={170} label="Console" />
      </>
    ),
  },
  {
    name: "Your provider",
    text: "A WAN: your provider links thousands of homes and offices across the city. Your whole home is one dot here.",
    scene: (
      <>
        <Line d="M260 110L90 55M260 110L90 175M260 110L430 55M260 110L430 175M260 110L180 205M260 110L340 205" />
        <Device kind="server" x={260} y={105} label="Internet provider" />
        <House x={90} y={55} you />
        <House x={90} y={175} />
        <House x={430} y={55} />
        <House x={430} y={175} />
        <House x={180} y={205} />
        <House x={340} y={205} />
        <text x={90} y={22} textAnchor="middle" fontSize={14} fill={INK}>
          Your home
        </text>
      </>
    ),
  },
  {
    name: "The internet",
    text: "A network of networks: providers all over the world connect to each other, many of them by cables on the sea floor.",
    scene: (
      <>
        <Line d="M90 70L260 45L430 70L390 180L150 180L90 70M260 45L150 180M260 45L390 180M90 70L390 180" />
        <Device kind="cloud" x={90} y={70} label="Your provider" fill={YOU} />
        <Device kind="cloud" x={260} y={45} />
        <Device kind="cloud" x={430} y={70} />
        <Device kind="cloud" x={390} y={180} />
        <Device kind="cloud" x={150} y={180} />
      </>
    ),
  },
];

export function NetworkScale() {
  const [level, setLevel] = useState(0);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {levels.map((l, i) => (
          <button key={l.name} aria-pressed={level === i} className={`btn ${level === i ? "" : "btn-quiet"}`} onClick={() => setLevel(i)}>
            {l.name}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 520 240" className="mt-3 w-full" role="img" aria-label={levels[level].name}>
        {levels[level].scene}
      </svg>
      <p role="status" className="min-h-[3.5em]">
        {levels[level].text}
      </p>
    </div>
  );
}
