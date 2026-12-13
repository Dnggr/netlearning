"use client";
import { useState } from "react";
import { Device, press, type DeviceKind } from "./Device";

const PC = "AA:AA:AA:00:00:01";
const ROUTER_IN = "CC:CC:CC:00:00:01";
const ROUTER_OUT = "CC:CC:CC:00:00:02";
const SERVER = "BB:BB:BB:00:00:01";

const stops: { kind: DeviceKind; label: string; reads: number; srcMac: string; dstMac: string; text: string }[] = [
  { kind: "pc", label: "Your PC", reads: 7, srcMac: PC, dstMac: ROUTER_IN, text: "Your PC builds every layer. The server is on another network, so the frame is addressed to the router's MAC, while the packet inside is addressed to the server's IP." },
  { kind: "switch", label: "Switch", reads: 2, srcMac: PC, dstMac: ROUTER_IN, text: "The switch reads only the destination MAC and forwards the frame towards the router. It changes nothing and never looks at the IP addresses." },
  { kind: "router", label: "Router", reads: 3, srcMac: ROUTER_OUT, dstMac: SERVER, text: "The router throws the old frame away, reads the destination IP to choose the way out, and builds a new frame with new MAC addresses. The IP addresses are untouched." },
  { kind: "switch", label: "Switch", reads: 2, srcMac: ROUTER_OUT, dstMac: SERVER, text: "The second switch does the same as the first: it reads the destination MAC and forwards the frame to the server's port." },
  { kind: "server", label: "Server", reads: 7, srcMac: ROUTER_OUT, dstMac: SERVER, text: "The server opens every layer and reads the data. From the frame alone it looks as if the message came from the router. The IP address shows who really sent it." },
];
const xs = stops.map((_, i) => 50 + i * 105);

export function LayerDepth() {
  const [at, setAt] = useState(0);
  const stop = stops[at];
  const macChanged = at === 2;
  const rows = [
    ["Source MAC", stop.srcMac, macChanged],
    ["Destination MAC", stop.dstMac, macChanged],
    ["Source IP", "192.168.1.10", false],
    ["Destination IP", "10.0.0.50", false],
  ] as const;

  return (
    <div>
      <svg viewBox="0 0 520 130" className="w-full">
        <path d={`M${xs[0]} 55H${xs[4]}`} stroke="var(--ink)" strokeWidth={2} />
        {stops.map((s, i) => (
          <g key={i} {...press(() => setAt(i), `Stop ${i + 1}: ${s.label}`)} aria-pressed={at === i}>
            <rect x={xs[i] - 45} y={10} width={90} height={110} fill="transparent" />
            <Device kind={s.kind} x={xs[i]} y={55} label={s.label} fill={at === i ? "#e8731a" : "var(--surface)"} />
          </g>
        ))}
      </svg>

      <div role="status" className="mt-3 grid gap-5 md:grid-cols-2">
        <div>
          <p className="font-bold">
            {stop.label} reads up to layer {stop.reads}
          </p>
          <div className="mt-2 flex gap-1" aria-hidden>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <span
                key={n}
                className={`flex h-9 w-9 items-center justify-center rounded border-2 border-ink font-mono text-base ${n <= stop.reads ? "bg-pair-green text-on-green" : "bg-surface"}`}
              >
                {n}
              </span>
            ))}
          </div>
          <p className="mt-3">{stop.text}</p>
        </div>
        <table className="self-start text-base">
          <caption className="pb-1 text-left font-bold">Addresses as the frame leaves this stop</caption>
          <tbody>
            {rows.map(([name, value, changed]) => (
              <tr key={name} className="border-t border-line">
                <th className="py-1.5 pr-4 text-left font-normal">{name}</th>
                <td className="font-mono text-sm">
                  {value}
                  {changed && <strong className="ml-2 font-sans text-warn">new</strong>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
