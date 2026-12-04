"use client";
import { useState } from "react";
import { Device, press, type DeviceKind } from "./Device";

type Row = { name: string; kind: DeviceKind; count: number; text: string };
const W = 520;
const GAP = 74;

// Draws rows of devices top to bottom and joins neighbouring rows.
// End devices each hang off one switch; everything else links to every device in the row above.
function Tiers({ rows }: { rows: Row[] }) {
  const [picked, setPicked] = useState(Math.min(2, rows.length - 1));
  const x = (row: Row, i: number) => 150 + ((W - 180) * (i + 1)) / (row.count + 1);
  const y = (r: number) => 42 + r * GAP;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${rows.length * GAP + 10}`} className="w-full">
        {rows.map((row, r) => (
          <g key={row.name} {...press(() => setPicked(r), row.name)} aria-pressed={picked === r}>
            <rect x={4} y={y(r) - 33} width={W - 8} height={GAP - 8} rx={8} fill={picked === r ? "var(--panel)" : "transparent"} stroke={picked === r ? "var(--ink)" : "transparent"} strokeWidth={2} />
            <text x={16} y={y(r) + 5} fontSize={15} fontWeight={700} fill="var(--ink)">
              {row.name}
            </text>
          </g>
        ))}
        {rows.slice(1).map((row, r) =>
          Array.from({ length: row.count }, (_, i) =>
            Array.from({ length: rows[r].count }, (_, j) =>
              row.kind === "pc" && i !== j ? null : (
                <line key={`${r}-${i}-${j}`} x1={x(row, i)} y1={y(r + 1)} x2={x(rows[r], j)} y2={y(r)} stroke="var(--ink)" strokeWidth={1.5} pointerEvents="none" />
              ),
            ),
          ),
        )}
        {rows.map((row, r) =>
          Array.from({ length: row.count }, (_, i) => (
            <g key={`${r}-${i}`} pointerEvents="none" transform={`translate(${x(row, i)} ${y(r)}) scale(0.8)`}>
              <Device kind={row.kind} x={0} y={0} fill={picked === r ? "#e8731a" : "var(--surface)"} />
            </g>
          )),
        )}
      </svg>
      <div key={picked} role="status" className="pop mt-3 min-h-[9em] border-t-2 border-ink pt-3">
        <p className="font-display text-2xl font-bold">{rows[picked].name}</p>
        <p className="mt-1 whitespace-pre-line">{rows[picked].text}</p>
      </div>
    </div>
  );
}

const internet: Row = { name: "Internet", kind: "cloud", count: 1, text: "Your provider's line. It belongs to someone else, so treat everything arriving from it as untrusted." };
const users: Row = { name: "Devices", kind: "pc", count: 4, text: "PCs, phones, printers, cameras and Wi-Fi access points. They plug into the access layer and nowhere else." };

const full: Row[] = [
  internet,
  { name: "Firewall", kind: "firewall", count: 1, text: "Every packet entering or leaving passes through here. It applies the security rules and usually does NAT and VPN.\nWhere: at the edge, between the provider and your core. Never behind the access switches, or traffic could go round it." },
  { name: "Core", kind: "switch", count: 2, text: "Job: the backbone. It moves traffic between the distribution switches, the servers and the firewall as fast as possible.\nWhere: the main equipment room. Use your fastest and most reliable switches, always as a pair.\nKeep it simple: no end users plugged in and no heavy filtering. If the core stops, everything stops." },
  { name: "Distribution", kind: "switch", count: 2, text: "Job: the control point. It gathers the access switches of a building or floor, routes between VLANs (it holds their default gateways) and applies rules about who may talk to whom.\nWhere: one pair per building or per group of floors.\nUse it when you have more access switches than the core has sensible ports for. In smaller networks it is merged with the core." },
  { name: "Access", kind: "switch", count: 4, text: "Job: connect the end devices. Each port is put in a VLAN, protected with port security, and can power phones, cameras and access points over the cable (PoE).\nWhere: a wiring closet on each floor, within 100 metres of the desks.\nEach one has two uplinks to distribution. If an access switch fails, only its own users are affected." },
  users,
];

export const Hierarchy = () => <Tiers rows={full} />;

const sizes: { name: string; rows: Row[]; text: string }[] = [
  {
    name: "Small office",
    text: "Up to about 50 users in one place. One device does routing, firewalling and often Wi-Fi. A hierarchy would only add cost and things to break.",
    rows: [
      internet,
      { name: "Router and firewall", kind: "firewall", count: 1, text: "One box does both jobs. It holds the default gateway for every VLAN and the rules for the internet connection." },
      { name: "Access", kind: "switch", count: 2, text: "One or two switches that everything plugs into. VLANs still separate staff, guests and servers." },
      users,
    ],
  },
  {
    name: "One building",
    text: "A few hundred users on several floors. Core and distribution are merged into one pair of layer 3 switches. This is called a collapsed core, and it is the most common design in practice.",
    rows: [
      internet,
      { name: "Firewall", kind: "firewall", count: 1, text: "A dedicated firewall at the edge, separate from the switching." },
      { name: "Collapsed core", kind: "switch", count: 2, text: "A pair of layer 3 switches doing both jobs: the fast backbone and the routing between VLANs. Servers connect here as well." },
      { name: "Access", kind: "switch", count: 4, text: "One or more switches per floor, each with an uplink to both core switches." },
      users,
    ],
  },
  { name: "Campus", text: "Several buildings or thousands of users. Each building gets its own distribution pair, and the core only connects the buildings. A fault in one building stays in that building.", rows: full },
];

export function DesignSize() {
  const [size, setSize] = useState(1);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {sizes.map((s, i) => (
          <button key={s.name} aria-pressed={size === i} className={`btn ${size === i ? "" : "btn-quiet"}`} onClick={() => setSize(i)}>
            {s.name}
          </button>
        ))}
      </div>
      <p className="mt-4">{sizes[size].text}</p>
      <div className="mt-2">
        <Tiers key={size} rows={sizes[size].rows} />
      </div>
    </div>
  );
}

const cloud: Row[] = [
  { name: "Internet", kind: "cloud", count: 1, text: "Users arriving from anywhere. Nothing in your cloud network is reachable from here unless you allow it." },
  { name: "Internet gateway", kind: "router", count: 1, text: "The door between your virtual network and the internet. A subnet is public only if its route table has a default route to this gateway. Delete that route and the subnet is private." },
  { name: "Public subnet", kind: "switch", count: 2, text: "Holds the few things that must face the internet: the load balancer, which spreads visitors across the servers, and the NAT gateway, which lets private servers fetch updates without being reachable themselves.\nKeep this subnet as empty as you can." },
  { name: "Private subnet", kind: "server", count: 3, text: "The application servers. They have private addresses only. Their security group accepts traffic from the load balancer and from nothing else.\nSpread them over more than one availability zone, so that one data centre failing does not stop the service." },
  { name: "Database subnet", kind: "server", count: 2, text: "The data. Private, with a security group that accepts only the database port, and only from the application servers. No route to the internet at all.\nThis is the same idea as the inside zone behind a firewall in module 7." },
];
export const CloudTiers = () => <Tiers rows={cloud} />;
