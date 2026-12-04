"use client";
import { useEffect, useState } from "react";
import { Device } from "./Device";

const pcs = [
  { name: "A", x: 70, y: 50 },
  { name: "B", x: 450, y: 50 },
  { name: "C", x: 450, y: 190 },
  { name: "D", x: 70, y: 190 },
];
const centre = { x: 260, y: 120 };

export function HubVsSwitch() {
  const [box, setBox] = useState<"hub" | "switch">("hub");
  const [dest, setDest] = useState(2);
  const [phase, setPhase] = useState(0); // 0 at A, 1 at the box, 2 delivered
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (run === 0) return;
    const t1 = setTimeout(() => setPhase(1), 50);
    const t2 = setTimeout(() => setPhase(2), 900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [run]);

  const send = (to: number) => {
    setDest(to);
    setPhase(0);
    setRun(run + 1);
  };
  const targets = box === "hub" ? [1, 2, 3] : [dest];
  const delivered = run > 0 && phase === 2;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(["hub", "switch"] as const).map((kind) => (
          <button
            key={kind}
            aria-pressed={box === kind}
            className={`btn ${box === kind ? "" : "btn-quiet"}`}
            onClick={() => {
              setBox(kind);
              setRun(0);
            }}
          >
            Use a {kind}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 520 250" className="mt-3 w-full" role="img" aria-label={`Four PCs connected to a ${box}`}>
        {pcs.map((pc) => (
          <path key={pc.name} d={`M${pc.x} ${pc.y}L${centre.x} ${centre.y}`} stroke="var(--ink)" strokeWidth={2} />
        ))}
        <Device kind="switch" x={centre.x} y={centre.y} label={box === "hub" ? "Hub" : "Switch"} />
        {pcs.map((pc, i) => {
          const got = delivered && targets.includes(i);
          const note = !got ? "" : i === dest ? "for me" : "not mine, dropped";
          return (
            <g key={pc.name}>
              <Device kind="pc" x={pc.x} y={pc.y} label={`PC ${pc.name}`} fill={got ? (i === dest ? "#2e9b57" : "var(--line)") : "var(--surface)"} />
              <text x={pc.x} y={pc.y - 28} textAnchor="middle" fontSize={13} fill="var(--ink)">
                {note}
              </text>
            </g>
          );
        })}
        {run > 0 &&
          targets.map((t) => {
            const at = phase === 0 ? pcs[0] : phase === 1 ? centre : pcs[t];
            return (
              <circle
                key={`${run}-${t}`}
                r={8}
                fill="#e8731a"
                stroke="var(--ink)"
                strokeWidth={2}
                style={{ transform: `translate(${at.x}px, ${at.y}px)`, transition: "transform 750ms ease-in-out" }}
              />
            );
          })}
      </svg>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold">Send from A to</span>
        {[1, 2, 3].map((i) => (
          <button key={i} className="btn btn-quiet" onClick={() => send(i)}>
            PC {pcs[i].name}
          </button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-[3.5em]">
        {!delivered && "Choose who A sends a message to."}
        {delivered &&
          box === "hub" &&
          `The hub copied the message to every port. Only PC ${pcs[dest].name} wanted it. The others had to receive it and throw it away, and any of them could have read it.`}
        {delivered &&
          box === "switch" &&
          `The switch sent the message only to PC ${pcs[dest].name}. The other PCs never saw it and their cables stayed free.`}
      </p>
    </div>
  );
}
