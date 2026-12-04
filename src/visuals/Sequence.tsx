"use client";
import { useState } from "react";

// A message from one actor to another, to "all" (a broadcast),
// or to itself (a note about something that actor does on its own).
export type SeqStep = { from: number; to: number | "all"; label: string; text: string };

const W = 520;
const INK = "var(--ink)";

// A message sequence diagram revealed one step at a time.
export function Sequence({ actors, steps }: { actors: string[]; steps: SeqStep[] }) {
  const [index, setIndex] = useState(0);
  const x = (i: number) => 60 + (i * (W - 120)) / (actors.length - 1);
  const height = 70 + steps.length * 40;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img" aria-label={`Messages between ${actors.join(", ")}`}>
        {actors.map((name, i) => (
          <g key={name}>
            <line x1={x(i)} y1={32} x2={x(i)} y2={height - 8} stroke="var(--line)" strokeWidth={2} />
            <text x={x(i)} y={20} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>
              {name}
            </text>
          </g>
        ))}
        {steps.slice(0, index + 1).map((step, i) => {
          const y = 66 + i * 40;
          const color = i === index ? "#e8731a" : INK;
          const ends = step.to === "all" ? actors.map((_, a) => a).filter((a) => a !== step.from) : [step.to];
          const span = [step.from, ...ends].map(x);
          const middle = (Math.min(...span) + Math.max(...span)) / 2;
          return (
            <g key={i} opacity={i === index ? 1 : 0.65}>
              {ends.map((end) => {
                if (end === step.from)
                  return <rect key={end} x={x(end) - 6} y={y - 6} width={12} height={12} fill={color} />;
                const dir = Math.sign(x(end) - x(step.from));
                const tip = x(end) - dir * 2;
                return (
                  <g key={end}>
                    <line x1={x(step.from)} y1={y} x2={tip - dir * 8} y2={y} stroke={color} strokeWidth={3} strokeDasharray={step.to === "all" ? "6 4" : undefined} />
                    <path d={`M${tip} ${y}l${-dir * 10} -6v12z`} fill={color} />
                  </g>
                );
              })}
              <text
                x={Math.min(W - 8, Math.max(8, middle))}
                y={y - 9}
                textAnchor={middle < 100 ? "start" : middle > W - 100 ? "end" : "middle"}
                fontSize={12.5}
                fill={INK}
                stroke="var(--surface)"
                strokeWidth={4}
                paintOrder="stroke"
              >
                {step.label}
              </text>
            </g>
          );
        })}
      </svg>

      <p role="status" className="mt-2 min-h-[5em]">
        {steps[index].text}
      </p>
      <div className="flex items-center gap-3">
        <button className="btn btn-quiet" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Back
        </button>
        <button className="btn" disabled={index === steps.length - 1} onClick={() => setIndex(index + 1)}>
          Next step
        </button>
        <span className="text-base text-muted">
          Step {index + 1} of {steps.length}
        </span>
      </div>
    </div>
  );
}
