"use client";
import Link from "next/link";
import { useState } from "react";
import { Device, type DeviceKind } from "@/visuals/Device";

const items: { kind: DeviceKind; name: string; job: string; href: string; lesson: string }[] = [
  { kind: "pc", name: "End device", job: "A PC, phone, printer or TV: anything people use. It sits at the edge of the network and is where data starts or ends.", href: "/learn/how-networks-work/devices", lesson: "The devices" },
  { kind: "switch", name: "Switch", job: "Connects the devices in one place. It learns who is on which port and passes each message only to the port that needs it.", href: "/learn/switching-and-routing/mac-tables", lesson: "How a switch learns" },
  { kind: "router", name: "Router", job: "Connects different networks and chooses the way forward for every packet. Your home router links your devices to your provider.", href: "/learn/switching-and-routing/routing-tables", lesson: "Routing tables" },
  { kind: "cloud", name: "Internet", job: "Not one thing but thousands of provider networks joined together, passing packets from one to the next.", href: "/learn/how-networks-work/lan-wan", lesson: "LAN, WAN and the internet" },
  { kind: "server", name: "Server", job: "A computer that waits for requests and answers them: web pages, email, name lookups, addresses.", href: "/learn/services/dns", lesson: "DNS: names to addresses" },
];

export function Hardware() {
  const [picked, setPicked] = useState(1);
  const item = items[picked];
  return (
    <div className="card p-5">
      <div className="grid grid-cols-5 gap-1 sm:gap-3">
        {items.map((it, i) => (
          <button
            key={it.name}
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className={`wiggle cursor-pointer rounded-lg border-2 py-2 transition-colors ${picked === i ? "border-ink bg-panel" : "border-transparent hover:border-line"}`}
          >
            <svg viewBox="0 0 80 70" className="mx-auto h-14 w-full sm:h-20" aria-hidden>
              <Device kind={it.kind} x={40} y={35} fill={picked === i ? "#e8731a" : "var(--surface)"} />
            </svg>
            <span className="block text-sm font-bold sm:text-base">{it.name}</span>
          </button>
        ))}
      </div>
      <div key={picked} role="status" className="pop mt-4 min-h-[8.5em] border-t-2 border-ink pt-4 sm:min-h-[6em]">
        <p>
          <strong>{item.name}.</strong> {item.job}
        </p>
        <Link href={item.href} className="mt-2 inline-block font-bold underline underline-offset-4">
          Lesson: {item.lesson}
        </Link>
      </div>
    </div>
  );
}
