import type { TrackId } from "@/content/types";

const frame = { stroke: "var(--ink)", strokeWidth: 3, strokeLinejoin: "round" as const };

// A small picture for each subject: a network, a terminal and a shield. Decoration only.
export function TrackArt({ track, className = "h-28 w-full" }: { track: TrackId; className?: string }) {
  if (track === "linux")
    return (
      <svg viewBox="0 0 240 112" className={className} aria-hidden>
        <rect x={34} y={10} width={172} height={92} rx={8} fill="#0b1220" {...frame} />
        <path d="M34 31H206" stroke="#2a3a55" strokeWidth={2} />
        {["#e8731a", "#2e9b57", "#2563c9"].map((color, i) => (
          <circle key={color} cx={48 + i * 13} cy={21} r={4} fill={color} />
        ))}
        <text x={48} y={57} className="font-mono" fontSize={15} fontWeight={700} fill="#7ee0a1">
          $
        </text>
        <text x={63} y={57} className="font-mono" fontSize={15} fontWeight={700} fill="#f0a35e">
          ls -la
        </text>
        <rect className="caret" x={124} y={44} width={9} height={16} fill="#f0a35e" />
        <path d="M48 74h92M48 88h58" stroke="#a9b6c9" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
      </svg>
    );
  if (track === "security")
    return (
      <svg viewBox="0 0 240 112" className={className} aria-hidden>
        <path d="M120 8l44 16v30c0 26-20 42-44 50-24-8-44-24-44-50V24z" fill="var(--surface)" {...frame} />
        <path d="M120 8l44 16v30c0 26-20 42-44 50z" fill="#2563c9" {...frame} />
        <path d="M102 56l13 13 25-28" fill="none" stroke="var(--ink)" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M102 56l13 13 25-28" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        {/* Packets that arrive, are refused and go back the way they came. */}
        <rect className="motion-only" x={16} y={36} width={13} height={13} rx={2} fill="#7a4b2a" stroke="var(--ink)" strokeWidth={2}>
          <animateMotion dur="2.6s" repeatCount="indefinite" path="M0 0H40H0" />
        </rect>
        <rect className="motion-only" x={211} y={62} width={13} height={13} rx={2} fill="#e8731a" stroke="var(--ink)" strokeWidth={2}>
          <animateMotion dur="3.2s" repeatCount="indefinite" path="M0 0H-40H0" />
        </rect>
      </svg>
    );
  return (
    <svg viewBox="0 0 240 112" className={className} aria-hidden>
      <path d="M40 86L120 28l80 58M120 28v58M40 86h160" fill="none" {...frame} />
      {[
        [40, 86, "var(--surface)"],
        [200, 86, "var(--surface)"],
        [120, 86, "#2e9b57"],
        [120, 28, "#e8731a"],
      ].map(([x, y, fill]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={13} fill={fill as string} {...frame} />
      ))}
      <circle className="motion-only" r={6} fill="#2563c9" stroke="var(--ink)" strokeWidth={2}>
        <animateMotion dur="4s" repeatCount="indefinite" path="M40 86L120 28L200 86H40Z" />
      </circle>
    </svg>
  );
}
