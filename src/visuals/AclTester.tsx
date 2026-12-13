"use client";
import { useState } from "react";

const lines = [
  "10 permit tcp 192.168.10.0 0.0.0.255 host 10.0.0.5 eq 443",
  "20 deny   ip  192.168.20.0 0.0.0.255 10.0.0.0 0.0.0.255",
  "30 permit ip  192.168.0.0 0.0.255.255 any",
];
// `hit` is the index of the first matching line; 3 means nothing matched.
const packets = [
  { name: "Sales PC to the web server, HTTPS", detail: "192.168.10.7 to 10.0.0.5, TCP port 443", hit: 0, why: "Line 10 matches: right source network, right server, right port. The router stops reading there." },
  { name: "Guest PC to the web server, HTTPS", detail: "192.168.20.9 to 10.0.0.5, TCP port 443", hit: 1, why: "Line 10 does not match because the source is the wrong network. Line 20 does, and it denies everything from guests to the server network." },
  { name: "Guest PC to a DNS server on the internet", detail: "192.168.20.9 to 8.8.8.8, UDP port 53", hit: 2, why: "Line 20 only covers traffic to 10.0.0.x, so it does not match. Line 30 permits anything from 192.168.x.x." },
  { name: "Sales PC to the web server, SSH", detail: "192.168.10.7 to 10.0.0.5, TCP port 22", hit: 2, why: "Line 10 allows only port 443, so it does not match. But line 30 does, and SSH gets through. If that was not intended, the list has a hole." },
  { name: "Unknown device to the web server", detail: "172.16.5.5 to 10.0.0.5, TCP port 443", hit: 3, why: "No line matches, so the packet meets the invisible last line of every ACL: deny everything." },
];

export function AclTester() {
  const [picked, setPicked] = useState(0);
  const packet = packets[picked];
  const permitted = packet.hit < 3 && lines[packet.hit].includes("permit");

  return (
    <div>
      <p className="font-bold">Send a packet through this access list:</p>
      <div className="mt-2 grid gap-1.5">
        {packets.map((p, i) => (
          <button key={p.name} aria-pressed={picked === i} onClick={() => setPicked(i)} className={`cursor-pointer rounded-md border-2 border-ink px-3 py-1.5 text-left transition-transform hover:translate-x-1 ${picked === i ? "bg-ink text-on-ink" : "bg-surface"}`}>
            <span className="font-bold">{p.name}</span> <span className="font-mono text-sm">{p.detail}</span>
          </button>
        ))}
      </div>

      <ol key={picked} tabIndex={0} aria-label="Access list" className="mt-4 overflow-x-auto rounded-lg border-2 border-ink bg-[#0b1220] p-3 font-mono text-sm text-white">
        {[...lines, "   (deny ip any any, added automatically)"].map((line, i) => (
          <li key={line} className={`rise px-2 py-1 whitespace-pre ${i === packet.hit ? (permitted ? "bg-[#2e9b57] font-bold text-[#0b1220]" : "bg-[#9c6035] font-bold") : i < packet.hit ? "text-[#a9b6c9]" : "text-[#8391a7]"}`} style={{ animationDelay: `${i * 120}ms` }}>
            {line}
            {i < packet.hit && "   no match"}
            {i === packet.hit && "   MATCH"}
          </li>
        ))}
      </ol>
      <p role="status" className="mt-3 min-h-[5em]">
        <strong>{permitted ? "Permitted." : "Denied."}</strong> {packet.why}
      </p>
    </div>
  );
}
