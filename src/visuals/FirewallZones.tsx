"use client";
import { useState } from "react";
import { Device, type DeviceKind } from "./Device";

const zones: { id: string; name: string; kind: DeviceKind; x: number; y: number; what: string }[] = [
  { id: "internet", name: "Internet", kind: "cloud", x: 260, y: 46, what: "untrusted" },
  { id: "guest", name: "Guest Wi-Fi", kind: "pc", x: 70, y: 118, what: "untrusted" },
  { id: "dmz", name: "DMZ", kind: "server", x: 450, y: 118, what: "public servers" },
  { id: "inside", name: "Inside", kind: "pc", x: 260, y: 205, what: "staff and data" },
];
const fw = { x: 260, y: 118 };

const allow = (why: string) => ({ ok: true, why });
const deny = (why: string) => ({ ok: false, why });
const rules: Record<string, { ok: boolean; why: string }> = {
  "inside>internet": allow("Staff may start connections to the internet. The firewall remembers each one and lets only its replies back in. This is what stateful means."),
  "inside>dmz": allow("Staff can use and manage the company's own public servers."),
  "inside>guest": deny("There is no reason for staff PCs to reach visitors' devices, so it stays closed."),
  "internet>dmz": allow("Only to the published services, for example port 443 on the web server. Every other port is closed."),
  "internet>inside": deny("Nothing on the internet may start a connection to the inside. This is the most important rule you have."),
  "internet>guest": deny("Nothing from outside may start a connection to a visitor's device."),
  "dmz>internet": allow("Limited: the servers may fetch updates and answer their visitors, and nothing more."),
  "dmz>inside": deny("This is the whole point of a DMZ. If the public web server is broken into, the attacker is stuck there and cannot walk into the inside network."),
  "dmz>guest": deny("Servers have no business starting connections to visitors."),
  "guest>internet": allow("Visitors get internet access and nothing else."),
  "guest>inside": deny("Visitors must never reach staff PCs, printers or file servers."),
  "guest>dmz": allow("Only the public services, exactly as if they were coming from the internet."),
};

export function FirewallZones() {
  const [from, setFrom] = useState("internet");
  const [to, setTo] = useState("inside");
  const rule = rules[`${from}>${to}`];
  const zone = (id: string) => zones.find((z) => z.id === id)!;
  const color = rule?.ok ? "#2e9b57" : "var(--brown)";
  const picker = (label: string, value: string, set: (id: string) => void) => (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-12 font-bold">{label}</span>
      {zones.map((z) => (
        <button key={z.id} aria-pressed={value === z.id} className={`btn text-base ${value === z.id ? "" : "btn-quiet"}`} onClick={() => set(z.id)}>
          {z.name}
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <svg viewBox="0 0 520 250" className="w-full" role="img" aria-label="A firewall in the middle of four zones">
        {zones.map((z) => {
          const used = rule && (z.id === from || z.id === to);
          return <line key={z.id} x1={z.x} y1={z.y} x2={fw.x} y2={fw.y} stroke={used ? color : "var(--ink)"} strokeWidth={used ? 6 : 2} strokeDasharray={used && !rule.ok && z.id === to ? "4 8" : undefined} />;
        })}
        {zones.map((z) => (
          <g key={z.id}>
            <Device kind={z.kind} x={z.x} y={z.y} fill={z.id === from ? "#e8731a" : z.id === to ? color : "var(--surface)"} />
            <text x={z.x} y={z.y + (z.id === "internet" ? -26 : 40)} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)" stroke="var(--surface)" strokeWidth={5} paintOrder="stroke">
              {z.name}
            </text>
          </g>
        ))}
        <Device kind="firewall" x={fw.x} y={fw.y} />
      </svg>
      <div className="space-y-2">
        {picker("From", from, setFrom)}
        {picker("To", to, setTo)}
      </div>
      <p key={from + to} role="status" className="pop mt-4 min-h-[6em]">
        {from === to ? (
          "Traffic inside one zone does not pass through the firewall at all. Pick two different zones."
        ) : (
          <>
            <strong>
              {zone(from).name} to {zone(to).name}: {rule.ok ? "allowed." : "blocked."}
            </strong>{" "}
            {rule.why}
          </>
        )}
      </p>
    </div>
  );
}
