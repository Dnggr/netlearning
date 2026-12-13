"use client";
import { useState } from "react";
import { Device, press } from "./Device";

const switches = [
  { name: "SW-A", mac: "00:0A", x: 260, y: 45 },
  { name: "SW-B", mac: "00:0B", x: 90, y: 190 },
  { name: "SW-C", mac: "00:0C", x: 430, y: 190 },
];
const links = [
  [0, 1],
  [0, 2],
  [1, 2],
];

export function Stp() {
  const [low, setLow] = useState<number | null>(null); // the switch given the low priority, if any
  const [cut, setCut] = useState<number | null>(null);
  const root = low ?? 0; // equal priorities: the lowest MAC address wins
  // The loop is broken on the link that does not touch the root, at the switch with the higher ID.
  const spare = links.findIndex((l) => !l.includes(root));
  const blocked = cut === null ? spare : null;
  const blocker = Math.max(...links[spare]);
  const other = Math.min(...links[spare]);

  return (
    <div>
      <svg viewBox="0 0 520 262" className="w-full">
        {links.map(([a, b], i) => {
          const state = cut === i ? "cut" : blocked === i ? "blocked" : "on";
          return (
            <g key={i} {...press(() => setCut(cut === i ? null : i), `${cut === i ? "Repair" : "Cut"} the cable between ${switches[a].name} and ${switches[b].name}`)}>
              <line x1={switches[a].x} y1={switches[a].y} x2={switches[b].x} y2={switches[b].y} stroke="transparent" strokeWidth={20} />
              <line
                x1={switches[a].x}
                y1={switches[a].y}
                x2={switches[b].x}
                y2={switches[b].y}
                stroke={state === "on" ? "#2e9b57" : state === "blocked" ? "#e8731a" : "var(--brown)"}
                strokeWidth={state === "on" ? 5 : 3}
                strokeDasharray={state === "on" ? undefined : state === "blocked" ? "10 7" : "3 10"}
              />
            </g>
          );
        })}
        {blocked !== null && (
          <text
            x={switches[blocker].x + (switches[other].x - switches[blocker].x) * 0.3}
            y={switches[blocker].y + (switches[other].y - switches[blocker].y) * 0.3 - 12}
            textAnchor="middle"
            fontSize={13}
            fontWeight={700}
            fill="var(--ink)"
            stroke="var(--surface)"
            strokeWidth={5}
            paintOrder="stroke"
          >
            blocked here
          </text>
        )}
        {switches.map((sw, i) => (
          <g key={sw.name}>
            <g {...press(() => setLow(i), `${sw.name}${i === root ? " (root)" : ""}, priority ${low === i ? 4096 : 32768}, MAC ending ${sw.mac}. Give it the lowest priority`)}>
              <rect x={sw.x - 50} y={sw.y - 26} width={100} height={84} fill="transparent" />
              <Device kind="switch" x={sw.x} y={sw.y} label={`${sw.name}${i === root ? " (root)" : ""}`} fill={i === root ? "#e8731a" : "var(--surface)"} />
            </g>
            {/* Outside the button, so the button's name can start with exactly what it shows. */}
            <text aria-hidden x={sw.x} y={sw.y + 57} textAnchor="middle" fontSize={12} fontFamily="var(--font-jetbrains)" fill="var(--ink)" pointerEvents="none">
              {low === i ? 4096 : 32768} / {sw.mac}
            </text>
          </g>
        ))}
      </svg>
      <p role="status" className="min-h-[7.5em]">
        <strong>{switches[root].name} is the root bridge</strong>{" "}
        {low === null ? "because all priorities are equal and it has the lowest MAC address." : "because you gave it the lowest priority."}{" "}
        {cut === null
          ? `Three switches in a triangle form a loop, so spanning tree blocks one port: the one on ${switches[blocker].name}, furthest from the root. The orange link carries no traffic.`
          : cut === spare
            ? "You cut the link that was blocked anyway. Nothing changes for the users."
            : "You cut an active link. Spanning tree notices and opens the blocked port, so every switch is still reachable. That is what the spare link was for."}
      </p>
      <p className="text-base text-muted">Select a switch to make it the root. Select a cable to cut or repair it.</p>
    </div>
  );
}
