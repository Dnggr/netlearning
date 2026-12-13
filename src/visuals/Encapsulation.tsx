"use client";
import { useState } from "react";

const headers = {
  eth: { label: "Ethernet header", color: "orange", lines: ["to: router's MAC", "from: your MAC"] },
  ip: { label: "IP header", color: "blue", lines: ["to: 203.0.113.9", "from: 192.168.1.10"] },
  tcp: { label: "TCP header", color: "green", lines: ["to port: 443", "from port: 51000"] },
  fcs: { label: "Check", color: "brown", lines: ["error check"] },
};
type Part = keyof typeof headers | "data";

const steps: { side: string; layer: string; unit: string; parts: Part[]; text: string }[] = [
  { side: "Your computer", layer: "Application", unit: "Data", parts: ["data"], text: "Your app produces the data. So far it has no address at all." },
  { side: "Your computer", layer: "Transport", unit: "Segment", parts: ["tcp", "data"], text: "TCP adds port numbers, so the server knows which program should get the data." },
  { side: "Your computer", layer: "Network", unit: "Packet", parts: ["ip", "tcp", "data"], text: "IP adds the addresses of the two ends: your computer and the server." },
  { side: "Your computer", layer: "Data link", unit: "Frame", parts: ["eth", "ip", "tcp", "data", "fcs"], text: "Ethernet adds MAC addresses for the next stop only, and a check value at the end to detect damage." },
  { side: "On the cable", layer: "Physical", unit: "Bits", parts: [], text: "The whole frame leaves as a stream of ones and zeros: voltages, light pulses or radio waves." },
  { side: "The server", layer: "Data link", unit: "Packet", parts: ["ip", "tcp", "data"], text: "The server's network card verifies the check value, sees the frame is addressed to it, and removes the Ethernet wrapper." },
  { side: "The server", layer: "Network", unit: "Segment", parts: ["tcp", "data"], text: "IP confirms the packet is for this server and removes its header." },
  { side: "The server", layer: "Transport", unit: "Data", parts: ["data"], text: "TCP reads port 443, removes its header and hands the data to the web server program." },
];

export function Encapsulation() {
  const [message, setMessage] = useState("Hello!");
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const bits = [...message].map((c) => c.charCodeAt(0).toString(2).padStart(8, "0")).join(" ");

  return (
    <div>
      <label>
        <span className="block text-base font-bold">Your message</span>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={24}
          className="mt-1 w-full max-w-xs rounded-lg border-2 border-ink bg-surface px-3 py-2"
        />
      </label>

      <div role="status" className="mt-5">
        <p className="font-bold">
          {step.side}, {step.layer.toLowerCase()} layer. This is now called: {step.unit.toLowerCase()}
        </p>
        <div className="mt-3 flex min-h-24 flex-wrap items-stretch gap-y-1 rounded-lg border-2 border-ink bg-panel p-2">
          {step.parts.length === 0 && (
            <p className="self-center overflow-hidden font-mono text-base break-all">{bits || "0"}</p>
          )}
          {step.parts.map((part) =>
            part === "data" ? (
              <div key={part} className="flex min-w-24 flex-1 items-center justify-center border-2 border-ink bg-surface px-3 font-bold">
                {message || "(empty)"}
              </div>
            ) : (
              <div key={part} style={{ background: `var(--${headers[part].color})`, color: `var(--on-${headers[part].color})` }} className="flex-none border-2 border-ink px-2 py-1">
                <p className="text-base font-bold whitespace-nowrap">{headers[part].label}</p>
                {headers[part].lines.map((line) => (
                  <p key={line} className="font-mono text-xs whitespace-nowrap">
                    {line}
                  </p>
                ))}
              </div>
            ),
          )}
        </div>
        <p className="mt-3 min-h-[5em]">{step.text}</p>
      </div>

      <div className="flex items-center gap-3">
        <button className="btn btn-quiet" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Back
        </button>
        <button className="btn" disabled={index === steps.length - 1} onClick={() => setIndex(index + 1)}>
          Next step
        </button>
        <span className="text-base text-muted">
          Step {index + 1} of {steps.length}
        </span>
      </div>
    </div>
  );
}
