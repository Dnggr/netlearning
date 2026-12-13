"use client";
import { useState } from "react";
import { parseIp, sameNet } from "@/lab/sim";

const table = [
  { net: "192.168.1.0", prefix: 24, via: "directly connected, port 1" },
  { net: "10.0.0.0", prefix: 8, via: "next hop 172.16.0.2" },
  { net: "10.1.0.0", prefix: 16, via: "next hop 172.16.0.3" },
  { net: "10.1.5.0", prefix: 24, via: "next hop 172.16.0.4" },
  { net: "0.0.0.0", prefix: 0, via: "next hop 203.0.113.1 (default route)" },
];
const samples = ["192.168.1.77", "10.200.3.4", "10.1.8.8", "10.1.5.9", "8.8.8.8"];

export function RouteLookup() {
  const [text, setText] = useState(samples[0]);
  const ip = parseIp(text);
  const matches = table.map((row) => ip !== null && sameNet(parseIp(row.net)!, ip, row.prefix));
  const best = Math.max(...table.map((row, i) => (matches[i] ? row.prefix : -1)));
  const winner = table.find((row, i) => matches[i] && row.prefix === best);

  return (
    <div>
      <div className="flex flex-wrap items-end gap-2">
        <label>
          <span className="block text-base font-bold">A packet arrives for</span>
          <input value={text} onChange={(e) => setText(e.target.value)} inputMode="decimal" className="w-44 rounded-lg border-2 border-ink bg-surface px-3 py-2 font-mono" />
        </label>
        {samples.map((sample) => (
          <button key={sample} className={`btn font-mono text-base ${text === sample ? "" : "btn-quiet"}`} onClick={() => setText(sample)}>
            {sample}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-base">
          <caption className="pb-1 text-left font-bold">Routing table</caption>
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th className="pr-3">Network</th>
              <th className="pr-3">Send it to</th>
              <th>Match?</th>
            </tr>
          </thead>
          <tbody>
            {table.map((row, i) => {
              const wins = row === winner;
              return (
                <tr key={row.net + row.prefix} className={`border-b border-line ${wins ? "bg-pair-green text-on-green" : matches[i] ? "" : "text-muted"}`}>
                  <td className="py-1.5 pr-3 pl-2 font-mono whitespace-nowrap">
                    {row.net}/{row.prefix}
                  </td>
                  <td className="pr-3">{row.via}</td>
                  <td className="pr-2 font-bold whitespace-nowrap">{wins ? "yes, most specific" : matches[i] ? "yes" : "no"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p role="status" className="mt-3 min-h-[3.5em]">
        {ip === null
          ? "Enter a valid address, like 10.1.5.9."
          : `The router checks every row. ${matches.filter(Boolean).length} of them match, and the one with the longest mask (/${winner!.prefix}) wins: ${winner!.via}.`}
      </p>
    </div>
  );
}
