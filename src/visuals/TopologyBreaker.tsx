"use client";
import { useState } from "react";
import { Device, press, type DeviceKind } from "./Device";

type Node = { x: number; y: number; kind: DeviceKind };
type Topology = { nodes: Node[]; links: [number, number][]; note: string };

const circle = (n: number): Node[] =>
  Array.from({ length: n }, (_, i) => ({
    x: Math.round(260 + 95 * Math.sin((2 * Math.PI * i) / n)),
    y: Math.round(115 - 85 * Math.cos((2 * Math.PI * i) / n)),
    kind: "pc",
  }));
const five = circle(5);

// Node 0 is always you.
const topologies: Record<string, Topology> = {
  star: {
    nodes: [...five, { x: 260, y: 115, kind: "switch" }],
    links: [0, 1, 2, 3, 4].map((i) => [i, 5]),
    note: "Star: one cable each to a central switch. A cut cable isolates one device. Switch off the switch and everyone is alone.",
  },
  bus: {
    nodes: [0, 1, 2, 3, 4].map((i) => ({ x: 60 + i * 100, y: 115, kind: "pc" })),
    links: [0, 1, 2, 3].map((i) => [i, i + 1]),
    note: "Bus: everyone shares one long cable. Any cut splits the network in two. Real bus cables were worse: one break stopped all of it.",
  },
  ring: {
    nodes: five,
    links: [0, 1, 2, 3, 4].map((i) => [i, (i + 1) % 5]),
    note: "Ring: each device links to two neighbours. One cut is survivable because traffic can go the other way round. Two cuts split it.",
  },
  mesh: {
    nodes: five,
    links: [0, 1, 2, 3, 4].flatMap((a) => [0, 1, 2, 3, 4].filter((b) => b > a).map((b): [number, number] => [a, b])),
    note: "Mesh: everyone is linked to everyone. It takes many failures to isolate a device, and it takes ten cables for five devices.",
  },
};

export function TopologyBreaker() {
  const [name, setName] = useState("star");
  const [broken, setBroken] = useState<string[]>([]);
  const { nodes, links, note } = topologies[name];

  const toggle = (id: string) => setBroken(broken.includes(id) ? broken.filter((b) => b !== id) : [...broken, id]);

  const reached = new Set([0]);
  const queue = [0];
  while (queue.length) {
    const at = queue.pop()!;
    links.forEach(([a, b], i) => {
      if (broken.includes(`link${i}`) || (a !== at && b !== at)) return;
      const other = a === at ? b : a;
      if (reached.has(other) || broken.includes(`node${other}`)) return;
      reached.add(other);
      queue.push(other);
    });
  }
  const others = nodes.filter((n, i) => i > 0 && n.kind === "pc");
  const reachable = nodes.filter((n, i) => i > 0 && n.kind === "pc" && reached.has(i)).length;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {Object.keys(topologies).map((key) => (
          <button
            key={key}
            aria-pressed={name === key}
            className={`btn capitalize ${name === key ? "" : "btn-quiet"}`}
            onClick={() => {
              setName(key);
              setBroken([]);
            }}
          >
            {key}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 520 250" className="mt-3 w-full">
        {links.map(([a, b], i) => {
          const cut = broken.includes(`link${i}`);
          return (
            <g key={`${name}${i}`} {...press(() => toggle(`link${i}`), `${cut ? "Repair" : "Cut"} cable ${i + 1}`)}>
              <line x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="transparent" strokeWidth={18} />
              <line
                x1={nodes[a].x}
                y1={nodes[a].y}
                x2={nodes[b].x}
                y2={nodes[b].y}
                stroke={cut ? "#7a4b2a" : "var(--ink)"}
                strokeWidth={3}
                strokeDasharray={cut ? "5 8" : undefined}
              />
            </g>
          );
        })}
        {nodes.map((node, i) => {
          const off = broken.includes(`node${i}`);
          const label = i === 0 ? "You" : node.kind === "switch" ? "Switch" : undefined;
          const glyph = (
            <Device
              kind={node.kind}
              x={node.x}
              y={node.y}
              label={off ? "off" : label}
              dim={off}
              fill={i === 0 ? "#e8731a" : reached.has(i) ? "#2e9b57" : "var(--line)"}
            />
          );
          return i === 0 ? (
            <g key={`${name}${i}`}>{glyph}</g>
          ) : (
            <g key={`${name}${i}`} {...press(() => toggle(`node${i}`), `Switch ${off ? "on" : "off"} device ${i + 1}`)}>
              {glyph}
            </g>
          );
        })}
      </svg>

      <p role="status" className="font-bold">
        You can reach {reachable} of {others.length} devices.
        {broken.length === 0 && " Select a cable or a device to break it."}
      </p>
      <p className="mt-2 min-h-[5em]">{note}</p>
    </div>
  );
}
