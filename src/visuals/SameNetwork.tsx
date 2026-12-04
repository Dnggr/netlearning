"use client";
import { useState } from "react";
import { ipText, maskOf, maskText, parseIp } from "@/lab/sim";

export function SameNetwork() {
  const [a, setA] = useState("192.168.1.10");
  const [b, setB] = useState("192.168.1.200");
  const [prefix, setPrefix] = useState(24);
  const ipA = parseIp(a);
  const ipB = parseIp(b);
  const field = "w-44 rounded-lg border-2 border-ink bg-surface px-3 py-2 font-mono";

  return (
    <div>
      <div className="flex flex-wrap items-end gap-4">
        <label>
          <span className="block text-base font-bold">Your PC</span>
          <input value={a} onChange={(e) => setA(e.target.value)} inputMode="decimal" className={field} />
        </label>
        <label>
          <span className="block text-base font-bold">Destination</span>
          <input value={b} onChange={(e) => setB(e.target.value)} inputMode="decimal" className={field} />
        </label>
        <label>
          <span className="block text-base font-bold">Your subnet mask</span>
          <select value={prefix} onChange={(e) => setPrefix(Number(e.target.value))} className={field}>
            {[8, 16, 24, 25, 26, 28].map((p) => (
              <option key={p} value={p}>
                {maskText(p)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div role="status" className="mt-4 min-h-[7em]">
        {ipA === null || ipB === null ? (
          <p>Enter two valid addresses, like 192.168.1.10.</p>
        ) : (
          <>
            <p>
              Your network: <strong className="font-mono">{ipText((ipA & maskOf(prefix)) >>> 0)}</strong>. With your mask, the
              destination works out to network <strong className="font-mono">{ipText((ipB & maskOf(prefix)) >>> 0)}</strong>.
            </p>
            {(ipA & maskOf(prefix)) === (ipB & maskOf(prefix)) ? (
              <p className="mt-2 border-l-8 border-pair-green pl-3">
                <strong>Same network.</strong> Your PC finds the destination&apos;s MAC address and sends the frame straight to
                it. No router is involved.
              </p>
            ) : (
              <p className="mt-2 border-l-8 border-pair-orange pl-3">
                <strong>Different network.</strong> Your PC cannot reach it directly, so it sends the frame to its default
                gateway and lets the router take over.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
