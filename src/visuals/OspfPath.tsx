"use client";
import { useState } from "react";
import { Device, press } from "./Device";

const routers = [
  { name: "R1", x: 70, y: 115 },
  { name: "R2", x: 260, y: 40 },
  { name: "R3", x: 260, y: 190 },
  { name: "R4", x: 450, y: 115 },
];
const links = [
  [0, 1],
  [1, 3],
  [0, 2],
  [2, 3],
];
const speeds = [10, 100, 1000]; // Mbps
// OSPF cost is 100 Mbps divided by the link speed, never less than 1.
const cost = (mbps: number) => Math.max(1, Math.round(100 / mbps));

export function OspfPath() {
  const [speed, setSpeed] = useState([100, 100, 100, 10]);
  const top = cost(speed[0]) + cost(speed[1]);
  const bottom = cost(speed[2]) + cost(speed[3]);
  const used = (i: number) => (i < 2 ? top <= bottom : bottom <= top);

  return (
    <div>
      <svg viewBox="0 0 520 240" className="w-full">
        {links.map(([a, b], i) => {
          const from = routers[a];
          const to = routers[b];
          const next = speeds[(speeds.indexOf(speed[i]) + 1) % speeds.length];
          return (
            <g key={i} {...press(() => setSpeed(speed.map((s, j) => (j === i ? next : s))), `${speed[i] === 1000 ? "1 Gbps" : `${speed[i]} Mbps`}, cost ${cost(speed[i])}. Link ${from.name} to ${to.name}, change speed`)}>
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="transparent" strokeWidth={26} />
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={used(i) ? "#2e9b57" : "var(--line)"} strokeWidth={used(i) ? 6 : 3} />
              <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 + (i < 2 ? -12 : 24)} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)" stroke="var(--surface)" strokeWidth={5} paintOrder="stroke">
                {speed[i] === 1000 ? "1 Gbps" : `${speed[i]} Mbps`}, cost {cost(speed[i])}
              </text>
            </g>
          );
        })}
        {routers.map((r) => (
          <Device key={r.name} kind="router" x={r.x} y={r.y} label={r.name} />
        ))}
      </svg>
      <p role="status" className="min-h-[5em]">
        <strong>
          From R1 to R4: through R2 costs {top}, through R3 costs {bottom}.
        </strong>{" "}
        {top === bottom ? "The costs are equal, so OSPF uses both paths and shares the traffic between them." : `OSPF adds up the cost of every link on the way and takes the lower total, through ${top < bottom ? "R2" : "R3"}.`}{" "}
        {speed.includes(1000) && "Notice that 100 Mbps and 1 Gbps both cost 1. Engineers raise the reference bandwidth to tell fast links apart."}
      </p>
      <p className="text-base text-muted">Select a link to change its speed.</p>
    </div>
  );
}
