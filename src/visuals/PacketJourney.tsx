"use client";
import { useEffect, useState } from "react";
import { Device, type DeviceKind } from "./Device";

const stops: { kind: DeviceKind; label: string }[] = [
  { kind: "pc", label: "You" },
  { kind: "switch", label: "Switch" },
  { kind: "router", label: "Router" },
  { kind: "cloud", label: "Internet" },
  { kind: "server", label: "Server" },
];
const xs = stops.map((_, i) => 50 + i * 105);

const captions = [
  "Your computer cuts the message into a packet and labels it with the server's address.",
  "The switch reads the label and passes the packet down one cable only: the one to the router.",
  "Your router sees the address is outside your network and sends the packet to your internet provider.",
  "Routers across the internet pass it along. Each one only chooses the next step.",
];

export function PacketJourney() {
  const [message, setMessage] = useState("Hello!");
  const [hop, setHop] = useState(-1);
  const travelling = hop >= 0 && hop < 4;

  useEffect(() => {
    if (!travelling) return;
    const timer = setTimeout(() => setHop(hop + 1), 1600);
    return () => clearTimeout(timer);
  }, [hop, travelling]);

  return (
    <div>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setHop(0);
        }}
      >
        <label className="flex-1 basis-56">
          <span className="block text-base font-bold">Your message</span>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={40}
            required
            className="mt-1 w-full rounded-lg border-2 border-ink bg-surface px-3 py-2"
          />
        </label>
        <button className="btn" disabled={travelling}>
          {hop === 4 ? "Send again" : "Send packet"}
        </button>
      </form>

      <svg viewBox="0 0 520 150" className="mt-4 w-full" role="img" aria-label="A packet travelling from your computer through a switch, a router and the internet to a server">
        <path d={`M${xs[0]} 85H${xs[4]}`} stroke="var(--ink)" strokeWidth={2} />
        {stops.map((s, i) => (
          <Device key={s.label} kind={s.kind} label={s.label} x={xs[i]} y={85} fill={i === hop ? "#e8731a" : "var(--surface)"} />
        ))}
        <g style={{ transform: `translate(${xs[Math.max(hop, 0)]}px, 30px)`, transition: "transform 900ms ease-in-out" }}>
          <rect x={-17} y={-11} width={34} height={22} rx={3} fill="#e8731a" stroke="var(--ink)" strokeWidth={2} />
          <path d="M-17 -9l17 11 17-11" fill="none" stroke="var(--ink)" strokeWidth={2} />
        </g>
      </svg>

      <p role="status" className="mt-2 min-h-[3.5em]">
        {hop === -1 && "Press send and follow the orange packet."}
        {travelling && captions[hop]}
        {hop === 4 && (
          <>
            The server opens the packet and reads: <strong>{message}</strong>
          </>
        )}
      </p>
    </div>
  );
}
