"use client";
import { useState } from "react";
import { ipText, maskOf, maskText, parseIp } from "@/lab/sim";

export function IpAnatomy() {
  const [text, setText] = useState("192.168.1.130");
  const [prefix, setPrefix] = useState(24);
  const ip = parseIp(text);

  if (ip === null) {
    return (
      <div>
        <Address text={text} setText={setText} />
        <p role="status" className="mt-3">
          That is not a valid address. Use four numbers from 0 to 255, like 192.168.1.130.
        </p>
      </div>
    );
  }

  const network = (ip & maskOf(prefix)) >>> 0;
  const broadcast = (network | ~maskOf(prefix)) >>> 0;
  const bits = ip.toString(2).padStart(32, "0");
  const facts = [
    ["Subnet mask", maskText(prefix)],
    ["Network address", ipText(network)],
    ["First device", ipText(network + 1)],
    ["Last device", ipText(broadcast - 1)],
    ["Broadcast address", ipText(broadcast)],
    ["Room for devices", (2 ** (32 - prefix) - 2).toLocaleString("en")],
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end gap-4">
        <Address text={text} setText={setText} />
        <label className="flex-1 basis-56">
          <span className="block text-base font-bold">
            Mask length: /{prefix} ({maskText(prefix)})
          </span>
          <input type="range" min={8} max={30} value={prefix} onChange={(e) => setPrefix(Number(e.target.value))} className="w-full" />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-sm sm:text-lg" aria-hidden>
        {[0, 8, 16, 24].map((start) => (
          <span key={start} className="flex">
            {[...bits.slice(start, start + 8)].map((bit, i) => (
              <span key={i} className={`px-[3px] ${start + i < prefix ? "bg-pair-blue text-on-blue" : "bg-pair-orange text-on-orange"}`}>
                {bit}
              </span>
            ))}
          </span>
        ))}
      </div>
      <p className="mt-2 text-base">
        <strong className="bg-pair-blue px-1 text-on-blue">Blue bits</strong> name the network.{" "}
        <strong className="bg-pair-orange px-1 text-on-orange">Orange bits</strong>{" "}
        name the device inside it.
      </p>

      <div role="status">
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1">
        {facts.map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="font-bold">{name}</dt>
            <dd className="font-mono">{value}</dd>
          </div>
        ))}
      </dl>
      </div>
    </div>
  );
}

function Address({ text, setText }: { text: string; setText: (v: string) => void }) {
  return (
    <label>
      <span className="block text-base font-bold">IP address</span>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        inputMode="decimal"
        className="w-44 rounded-lg border-2 border-ink bg-surface px-3 py-2 font-mono"
      />
    </label>
  );
}
