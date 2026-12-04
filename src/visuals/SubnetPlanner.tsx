"use client";
import { useState } from "react";
import { ipText, maskText } from "@/lab/sim";

const BASE = (10 << 24) + (10 << 16); // 10.10.0.0
const names = ["Staff", "Guests", "Phones", "Servers", "Management"];

export function SubnetPlanner() {
  const [users, setUsers] = useState([120, 60, 120, 12, 10]);

  // Each group needs its devices plus one gateway, inside the smallest subnet that fits.
  const sized = users.map((count, i) => {
    let prefix = 30;
    while (2 ** (32 - prefix) - 2 < count + 1) prefix--;
    return { i, prefix };
  });
  // Hand out the biggest blocks first so that no block overlaps another.
  let next = BASE;
  const start: number[] = [];
  for (const { i, prefix } of [...sized].sort((a, b) => a.prefix - b.prefix)) {
    start[i] = next;
    next += 2 ** (32 - prefix);
  }

  return (
    <div>
      <p>
        You have been given <strong className="font-mono">10.10.0.0/16</strong>. Change how many devices each group has and
        watch the plan adjust.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-base">
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th className="pr-3">VLAN</th>
              <th className="pr-3">Group</th>
              <th className="pr-3">Devices</th>
              <th className="pr-3">Network</th>
              <th className="pr-3">Gateway</th>
              <th>Room</th>
            </tr>
          </thead>
          <tbody>
            {names.map((name, i) => {
              const { prefix } = sized[i];
              return (
                <tr key={name} className="border-b border-line">
                  <td className="py-1.5 pr-3 font-mono">{(i + 1) * 10}</td>
                  <td className="pr-3 font-bold">{name}</td>
                  <td className="pr-3">
                    <input
                      type="number"
                      min={1}
                      max={2000}
                      aria-label={`Devices in ${name}`}
                      value={users[i]}
                      onChange={(e) => setUsers(users.map((u, j) => (j === i ? Math.min(2000, Math.max(1, Number(e.target.value) || 1)) : u)))}
                      className="w-20 rounded-md border-2 border-ink bg-surface px-2 py-0.5 font-mono"
                    />
                  </td>
                  <td className="pr-3 font-mono whitespace-nowrap" title={maskText(prefix)}>
                    {ipText(start[i])}/{prefix}
                  </td>
                  <td className="pr-3 font-mono whitespace-nowrap">{ipText(start[i] + 1)}</td>
                  <td className="font-mono whitespace-nowrap">{2 ** (32 - prefix) - 2}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p role="status" className="mt-3">
        The plan uses {(next - BASE).toLocaleString("en")} of 65,536 addresses. Every group sits in the smallest block that
        holds its devices plus a gateway, and the largest blocks are placed first so nothing overlaps. When addresses are plentiful, many teams round every group up to a /24 instead, so that VLAN 20 is simply 10.10.20.0.
      </p>
    </div>
  );
}
