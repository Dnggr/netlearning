import { city } from "@/lib/today";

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
