import { shortPort, portName } from "./ios";
import { isHost, type Link } from "./plan";

const rank = (name: string, model: string) => (name.startsWith("ISP") ? 0 : model === "2911" ? 1 : model === "3560" ? 2 : model === "2960" ? 3 : 4);
const colour = ["var(--color-pair-brown)", "var(--color-pair-orange)", "var(--color-pair-blue)", "var(--color-pair-blue)", "var(--color-pair-green)"];

// The drawing: routers on top, then switches, then PCs and servers.
export function PacketMap({ devices, links }: { devices: [string, string][]; links: Link[] }) {
  const model = new Map(devices);
  const joined = (n: string) => links.flatMap((l) => (l.a === n ? [l.b] : l.b === n ? [l.a] : []));
  // A layer 3 switch gets a row of its own only when another switch hangs below it.
  const core = devices.some(([n, m]) => m === "3560" && joined(n).some((o) => model.get(o) === "2960"));
  const level = ([n, m]: [string, string]) => (m === "3560" && !core ? 3 : rank(n, m));
  const rows = [0, 1, 2, 3, 4].map((r) => devices.filter((d) => level(d) === r)).filter((row) => row.length);
  const wide = Math.max(3, ...rows.map((r) => r.length)) * 175;
  const at = new Map<string, { x: number; y: number }>();
  rows.forEach((row, y) => {
    // Each device goes below what it is plugged in to, so that few cables cross.
    const above = ([n]: [string, string]) => {
      const xs = joined(n).flatMap((o) => at.get(o)?.x ?? []);
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
    };
    const order = y ? row.map((d) => ({ d, x: above(d) })).sort((a, b) => a.x - b.x).map(({ d }) => d) : row;
    order.forEach(([n], x) => at.set(n, { x: ((x + 0.5) * wide) / row.length, y: 75 + y * 125 }));
  });
    const twins = (l: Link) => links.filter((o) => (o.a === l.a && o.b === l.b) || (o.a === l.b && o.b === l.a));
  const label = (dev: string, port: string) => (isHost(model.get(dev)!) ? "" : shortPort(portName(port)));
  return (
    <div className="overflow-x-auto rounded-xl border-2 border-ink bg-surface">
      <svg viewBox={`0 0 ${wide} ${rows.length * 125 + 10}`} className="mx-auto block w-full" style={{ minWidth: Math.min(wide, 520), maxWidth: wide * 1.3 }} role="img" aria-label={`Drawing of the network. ${links.map((l) => `${l.a} to ${l.b}`).join(", ")}.`}>
        {links.map((l) => {
          const [a, b] = [at.get(l.a)!, at.get(l.b)!];
          const same = twins(l);
          const row = a.y === b.y;
          // Two cables between the same pair lie side by side, and one that would run behind a device bends round it.
          const shift = (same.indexOf(l) - (same.length - 1) / 2) * 26;
          const between = row && [...at.values()].some((p) => p.y === a.y && p.x > Math.min(a.x, b.x) && p.x < Math.max(a.x, b.x));
          const bend = between ? -58 : row ? shift * 2 : 0;
          const dx = row ? 0 : shift;
          const spot = (p: typeof a, q: typeof a) => {
            const t = Math.min(0.4, 64 / Math.hypot(q.x - p.x, q.y - p.y));
            return { x: p.x + dx + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t + bend * (between ? 1.6 : 2.6) * t };
          };
          return (
            <g key={`${l.a}${l.ap}`}>
              <path d={`M${a.x + dx} ${a.y}Q${(a.x + b.x) / 2 + dx} ${(a.y + b.y) / 2 + bend * 2} ${b.x + dx} ${b.y}`} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />
              {[{ p: spot(a, b), t: label(l.a, l.ap) }, { p: spot(b, a), t: label(l.b, l.bp) }].map(
                ({ p, t }, i) =>
                  t && (
                    <text key={i} x={p.x} y={p.y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--color-ink)" stroke="var(--color-surface)" strokeWidth={5} paintOrder="stroke" className="font-mono">
                      {t}
                    </text>
                  ),
              )}
            </g>
          );
        })}
        {devices.map(([name, type]) => {
          const p = at.get(name)!;
          const w = Math.max(76, name.length * 9.5 + 14);
          return (
            <g key={name} transform={`translate(${p.x} ${p.y})`}>
              <rect x={-w / 2} y={-22} width={w} height={44} rx={rank(name, type) < 2 ? 22 : 8} fill="var(--color-surface)" stroke={colour[rank(name, type)]} strokeWidth={4} />
              <text y={-2} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--color-ink)">
                {name}
              </text>
              <text y={13} textAnchor="middle" fontSize={11} fill="var(--color-muted)">
                {type}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
