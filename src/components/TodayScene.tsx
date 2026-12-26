import { city, type Sky } from "@/lib/today";

const STARS = Array.from({ length: 36 }, (_, i) => ({ x: (i * i * 17 + i * 29 + 11) % 101, y: (i * i * 7 + i * 13 + 5) % 61, size: 2 + (i % 3), wait: (i % 7) * 0.6 }));

// The sky behind everything: it follows the clock of the visitor.
export function SkyArt({ sky }: { sky: Sky }) {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      {sky !== "day" && STARS.map((s, i) => <span key={i} className="twinkle absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, animationDelay: `${s.wait}s`, opacity: sky === "night" ? 0.9 : 0.35 }} />)}
      <span className={`today-orb today-orb-${sky}`} />
      {[0, 1, 2].map((i) => (
        <span key={i} className="today-cloud" style={{ top: `${8 + i * 17}%`, animationDuration: `${70 + i * 25}s`, animationDelay: `${-20 - i * 31}s`, scale: `${1 - i * 0.2}` }} />
      ))}
    </div>
  );
}

// One window for each thing to do. The last one to come on glows, and packets run down the street.
export function CityArt({ total, lit }: { total: number; lit: number }) {
  const { blocks, spots, width } = city(total);
  const TOP = 220;
  return (
    <svg viewBox={`0 0 ${width} ${TOP + 26}`} className="relative mx-auto block w-full max-w-5xl" role="img" aria-label={`A city at the foot of the page. ${lit} of ${total} windows are lit.`}>
      {blocks.map((b, i) => {
        const height = b.rows * 20 + 18;
        return (
          <g key={b.x}>
            {i % 3 === 1 && (
              <>
                <path d={`M${b.x + b.width / 2} ${TOP - height}v-22`} stroke="#0b1526" strokeWidth={3} />
                <circle className="twinkle" cx={b.x + b.width / 2} cy={TOP - height - 23} r={3.5} fill="#ff6b4a" />
              </>
            )}
            <rect x={b.x} y={TOP - height} width={b.width} height={height} rx={3} fill={i % 2 ? "#14233b" : "#1c2f4d"} />
          </g>
        );
      })}
      {spots.map((s) => (
        <rect key={`${s.x},${s.y}`} className={s.order === lit - 1 ? "today-new" : undefined} x={s.x - 2} y={TOP - s.y - 22} width={11} height={12} rx={1.5} fill={s.order < lit ? "#ffd35c" : "#33486b"} />
      ))}
      <rect y={TOP} width={width} height={26} fill="#0b1526" />
      <path d={`M0 ${TOP + 13}H${width}`} stroke="#33486b" strokeWidth={2} strokeDasharray="10 12" />
      {[0, 1, 2].map((i) => (
        <rect key={i} className="motion-only" y={TOP + 8} width={14} height={10} rx={2} fill={["#e8731a", "#2e9b57", "#4d8df0"][i]}>
          <animate attributeName="x" from={i % 2 ? width : -20} to={i % 2 ? -20 : width} dur={`${9 + i * 4}s`} begin={`${-i * 3}s`} repeatCount="indefinite" />
        </rect>
      ))}
    </svg>
  );
}

// Ping, the robot who hands out the jobs.
export function Ping({ happy, sky }: { happy: boolean; sky: Sky }) {
  // Drawn against the sky, not the theme: light lines at night, dark ones by day.
  const [pen, body] = sky === "day" ? ["#14233b", "#ffffff"] : ["#eef3f7", "#1c2f4d"];
  return (
    <svg viewBox="0 0 120 130" className="today-bob h-28 w-28 flex-none sm:h-36 sm:w-36" aria-hidden>
      <path d="M60 22V8" stroke={pen} strokeWidth={4} />
      <circle className="twinkle" cx={60} cy={8} r={6} fill="#e8731a" stroke={pen} strokeWidth={3} />
      <rect x={20} y={22} width={80} height={58} rx={16} fill={body} stroke={pen} strokeWidth={4} />
      <rect x={30} y={33} width={60} height={34} rx={9} fill="#14233b" />
      {happy ? (
        <path d="M40 50q6-9 12 0M68 50q6-9 12 0M52 57q8 6 16 0" fill="none" stroke="#ffd35c" strokeWidth={4} strokeLinecap="round" />
      ) : (
        <g className="today-look" fill="#ffd35c">
          <circle cx={47} cy={49} r={6} />
          <circle cx={73} cy={49} r={6} />
        </g>
      )}
      <rect x={34} y={84} width={52} height={32} rx={10} fill="#e8731a" stroke={pen} strokeWidth={4} />
      <path d={happy ? "M34 94L14 76M86 94L106 76" : "M34 94L16 106M86 94L106 80"} stroke={pen} strokeWidth={6} strokeLinecap="round" />
      <path d="M48 116v10M72 116v10" stroke={pen} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
}
