"use client";
import { useState } from "react";
import { Device } from "./Device";

const pcs = [
  { name: "A", x: 70, y: 50 },
  { name: "B", x: 450, y: 50 },
  { name: "C", x: 450, y: 190 },
  { name: "D", x: 70, y: 190 },
];
const centre = { x: 260, y: 120 };

export function MacLearning() {
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(2);
  const [known, setKnown] = useState<number[]>([]);
  const [last, setLast] = useState<{ from: number; to: number; flooded: boolean; learned: boolean } | null>(null);

  const send = () => {
    setLast({ from, to, flooded: !known.includes(to), learned: !known.includes(from) });
    if (!known.includes(from)) setKnown([...known, from]);
  };
  const carried = (i: number) => last !== null && (i === last.from || i === last.to || last.flooded);
  const picker = (label: string, value: number, set: (i: number) => void, skip: number) => (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-12 font-bold">{label}</span>
      {pcs.map((pc, i) => (
        <button key={pc.name} disabled={i === skip} aria-pressed={value === i} className={`btn ${value === i ? "" : "btn-quiet"}`} onClick={() => set(i)}>
          {pc.name}
        </button>
      ))}
    </div>
  );

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_13rem]">
      <div>
        <svg viewBox="0 0 520 250" className="w-full" role="img" aria-label="Four PCs connected to a switch">
          {pcs.map((pc, i) => (
            <g key={pc.name}>
              <path d={`M${pc.x} ${pc.y}L${centre.x} ${centre.y}`} stroke={carried(i) ? "#e8731a" : "var(--ink)"} strokeWidth={carried(i) ? 5 : 2} />
              <text x={(pc.x + centre.x * 2) / 3} y={(pc.y + centre.y * 2) / 3 - 8} textAnchor="middle" fontSize={12} fill="var(--ink)">
                port {i + 1}
              </text>
            </g>
          ))}
          <Device kind="switch" x={centre.x} y={centre.y} label="Switch" />
          {pcs.map((pc, i) => (
            <Device
              key={pc.name}
              kind="pc"
              x={pc.x}
              y={pc.y}
              label={`PC ${pc.name}`}
              fill={last && i === last.to ? "#2e9b57" : last && i === last.from ? "#e8731a" : carried(i) ? "var(--line)" : "var(--surface)"}
            />
          ))}
        </svg>
        <div className="space-y-2">
          {picker("From", from, setFrom, to)}
          {picker("To", to, setTo, from)}
          <button className="btn" onClick={send}>
            Send a frame
          </button>
        </div>
      </div>

      <div>
        <table className="w-full text-base">
          <caption className="pb-1 text-left font-bold">The switch&apos;s MAC table</caption>
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th>Device</th>
              <th>Port</th>
            </tr>
          </thead>
          <tbody>
            {known.length === 0 && (
              <tr>
                <td colSpan={2} className="py-2 text-muted">
                  Empty. The switch has just been switched on.
                </td>
              </tr>
            )}
            {known.map((i) => (
              <tr key={i} className="border-b border-line font-mono">
                <td className="py-1">PC {pcs[i].name}</td>
                <td>{i + 1}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          className="mt-2 py-2 text-base font-bold underline"
          onClick={() => {
            setKnown([]);
            setLast(null);
          }}
        >
          Clear the table
        </button>
      </div>

      <p role="status" className="min-h-[5em] md:col-span-2">
        {!last && "Send a few frames and watch the table fill in."}
        {last &&
          `${last.learned ? `The frame came in on port ${last.from + 1}, so the switch learned where PC ${pcs[last.from].name} is. ` : ""}${
            last.flooded
              ? `It does not know where PC ${pcs[last.to].name} is yet, so it sent the frame out of every other port. This is called flooding.`
              : `It already knows PC ${pcs[last.to].name} is on port ${last.to + 1}, so the frame went out of that port only.`
          }`}
      </p>
    </div>
  );
}
