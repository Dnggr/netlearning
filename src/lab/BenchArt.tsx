import { Device as Glyph } from "@/visuals/Device";
import type { Device } from "./sim";

export const W = 800;
export const H = 480;

const skins = ["#8d5a34", "#e0ac7c", "#c98d5e", "#6b4226", "#f0c9a0"];
const shirts = ["#e8731a", "#4d8df0", "#8a4c9a", "#2e9b57", "#d43d2a"];

// The room that the network is in: a wall with windows and lamps, and a tiled floor. The lamps are out until it works.
export function Room({ sign, lit }: { sign: string; lit: boolean }) {
  return (
    <g aria-hidden>
      <defs>
        <pattern id="lab-tiles" width={50} height={50} patternUnits="userSpaceOnUse">
          <path d="M50 0H0v50" fill="none" stroke="var(--ink)" strokeOpacity={0.12} strokeWidth={1.5} />
        </pattern>
      </defs>
      <rect y={52} width={W} height={H - 52} fill="url(#lab-tiles)" />
      <rect width={W} height={52} fill="var(--wall)" />
      <path d={`M0 52H${W}`} stroke="#0b1526" strokeWidth={4} />
      {[40, 110, 620, 690].map((x) => (
        <g key={x} stroke="#0b1526" strokeWidth={2.5}>
          <rect x={x} y={9} width={56} height={32} rx={2} fill={lit ? "#a9dbf5" : "#1c2f4d"} className="lab-glow" />
          <path d={`M${x + 28} 9v32`} />
        </g>
      ))}
      <rect x={W / 2 - 130} y={8} width={260} height={34} rx={5} fill="#0b1526" />
      <text x={W / 2} y={32} textAnchor="middle" fontSize={20} fontWeight={700} fill={lit ? "#ffd35c" : "#a3b4cc"} className="lab-glow">
        {sign}
      </text>
      {[210, 590].map((x) => (
        <g key={x}>
          <path d={`M${x} 52v14`} stroke="var(--ink)" strokeWidth={3} />
          <path className="lab-light" d={`M${x - 14} 82 ${x - 150} ${H}h300L${x + 14} 82z`} fill="#ffd35c" style={{ opacity: lit ? 0.2 : 0 }} />
          <path d={`M${x - 20} 84q4-20 20-20t20 20z`} fill={lit ? "#ffd35c" : "#4a5a75"} stroke="#0b1526" strokeWidth={3} className="lab-glow" />
        </g>
      ))}
    </g>
  );
}

export type Mood = "waiting" | "calm" | "happy";

// A device as it stands on the bench. A PC has a desk and someone who works there. The rest have link lights.
export function OnBench({ device: d, order, fill, mood }: { device: Device; order: number; fill: string; mood: Mood }) {
  const side = d.x < W / 2 ? -1 : 1;
  return (
    <>
      {d.kind === "pc" && (
        <g transform={`translate(${d.x} ${d.y})`} stroke="#0b1526" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
          <g transform={`translate(${side * 37} 0)`} className={mood === "happy" ? "lab-cheer" : undefined}>
            <path d="M-10 26V8q0-9 10-9t10 9v18z" fill={shirts[order % 5]} />
            {mood === "happy" && <path d="M-10 6l-6-13M10 6l6-13" fill="none" stroke={skins[order % 5]} strokeWidth={5} />}
            <circle cy={-12} r={11} fill={skins[order % 5]} />
            <path d="M-11-13q1-11 11-11t11 11q-11-6-22 0z" fill="#0b1526" stroke="none" />
            <g fill="#0b1526" stroke="none">
              <circle cx={-4} cy={-11} r={1.5} />
              <circle cx={4} cy={-11} r={1.5} />
            </g>
            <path d={mood === "happy" ? "M-4-7q4 5 8 0" : mood === "waiting" ? "M-4-4q4-4 8 0" : "M-3-5h6"} fill="none" strokeWidth={1.8} />
          </g>
          <path d="M-28 18h56v6h-56z" fill="#a9713f" />
        </g>
      )}
      <Glyph kind={d.kind} x={d.x} y={d.y} label={d.name} fill={fill} />
      {d.kind === "switch" && [-18, -9, 0, 9, 18].map((x, i) => <circle key={x} className="led-blink" cx={d.x + x} cy={d.y - 7} r={1.8} fill="#5fd08a" style={{ animationDelay: `${i * -0.5}s` }} />)}
      {d.kind === "router" && <circle className="led-blink" cx={d.x} cy={d.y - 26} r={3} fill="#5fd08a" stroke="#0b1526" strokeWidth={1.5} />}
    </>
  );
}

// The ping itself: orange on the way there, green on the way back, and brown where it got stuck.
export function Packet({ x, y, state }: { x: number; y: number; state: "there" | "back" | "lost" }) {
  const lost = state === "lost";
  return (
    <g className="lab-packet" style={{ transform: `translate(${x}px, ${y - 40}px)` }} aria-hidden>
      <g className={lost ? "shake" : undefined}>
        {!lost && <circle className="motion-only home-ring" r={18} fill="none" stroke={state === "back" ? "#2e9b57" : "#e8731a"} strokeWidth={3} />}
        <rect x={-15} y={-11} width={30} height={22} rx={4} fill={lost ? "#7a4b2a" : state === "back" ? "#2e9b57" : "#e8731a"} stroke="#0b1526" strokeWidth={2.5} />
        <path d={lost ? "m-6-5 12 10M6-5-6 5" : "m-13-9 13 10 13-10"} fill="none" stroke={lost ? "#fff" : "#0b1526"} strokeWidth={lost ? 3.5 : 2.5} strokeLinecap="round" />
      </g>
    </g>
  );
}
