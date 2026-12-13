"use client";
import { useState } from "react";
import { QuestionCard } from "@/components/QuestionCard";
import type { Question } from "@/content/types";

export type Packet = { time: string; src: string; dst: string; proto: string; info: string; note: string; bad?: boolean };
// Each protocol gets a wire colour; the text on it is the colour that stays readable in every theme.
const tint: Record<string, string> = { DNS: "blue", TCP: "green", TLS: "brown", HTTP: "green", ARP: "orange", ICMP: "orange", DHCP: "blue" };
const chip = (p: Packet) => (p.bad ? { background: "#b3261e", color: "#ffffff" } : tint[p.proto] ? { background: `var(--${tint[p.proto]})`, color: `var(--on-${tint[p.proto]})` } : { background: "#14233b", color: "#ffffff" });

// A packet list in the style of a capture tool. Select a row to have it explained.
export function Capture({ intro, packets, diagnosis }: { intro: string; packets: Packet[]; diagnosis?: Question }) {
  const [picked, setPicked] = useState(0);
  const packet = packets[picked];
  return (
    <div>
      <p>{intro}</p>
      <div className="mt-3 overflow-x-auto rounded-lg border-2 border-ink">
        <table className="w-full font-mono text-sm whitespace-nowrap">
          <thead>
            <tr className="bg-ink text-left text-on-ink">
              <th className="px-2 py-1">No.</th>
              <th className="px-2">Time</th>
              <th className="px-2">Source</th>
              <th className="px-2">Destination</th>
              <th className="px-2">Protocol</th>
              <th className="px-2">Info</th>
            </tr>
          </thead>
          <tbody>
            {packets.map((p, i) => (
              <tr key={i} onClick={() => setPicked(i)} className={`cursor-pointer border-t border-line ${picked === i ? "bg-panel font-bold outline-2 -outline-offset-2 outline-ink" : ""}`}>
                <td className="px-2 py-2">
                  <button aria-pressed={picked === i} aria-label={`Packet ${i + 1}: ${p.proto}, ${p.info}`} className="cursor-pointer underline">
                    {i + 1}
                  </button>
                </td>
                <td className="px-2">{p.time}</td>
                <td className="px-2">{p.src}</td>
                <td className="px-2">{p.dst}</td>
                <td className="px-2">
                  <span className="rounded px-1.5 py-0.5" style={chip(p)}>
                    {p.proto}
                  </span>
                </td>
                <td className="px-2 whitespace-nowrap">{p.info}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p key={picked} role="status" className="pop mt-3 min-h-[6em] border-l-8 border-pair-green bg-panel px-4 py-3">
        <strong>Packet {picked + 1}.</strong> {packet.note}
      </p>
      {diagnosis && (
        <div className="mt-5 border-t-2 border-ink pt-4">
          <QuestionCard question={diagnosis} />
        </div>
      )}
    </div>
  );
}
