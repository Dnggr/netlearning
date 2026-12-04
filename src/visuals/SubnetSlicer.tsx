"use client";
import { useState } from "react";

export function SubnetSlicer() {
  const [prefix, setPrefix] = useState(24);
  const [picked, setPicked] = useState(0);
  const count = 2 ** (prefix - 24);
  const size = 256 / count;
  const slice = Math.min(picked, count - 1);
  const start = slice * size;

  return (
    <div>
      <p>
        You have one network, <strong className="font-mono">192.168.1.0/24</strong>, with 256 addresses. Lengthen the mask to
        cut it into smaller networks.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[24, 25, 26, 27, 28].map((p) => (
          <button key={p} aria-pressed={prefix === p} className={`btn font-mono ${prefix === p ? "" : "btn-quiet"}`} onClick={() => setPrefix(p)}>
            /{p}
          </button>
        ))}
      </div>

      <div className="mt-4 flex overflow-hidden rounded-md border-2 border-ink">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            aria-pressed={slice === i}
            aria-label={`Subnet ${i + 1}, starting at 192.168.1.${i * size}`}
            onClick={() => setPicked(i)}
            className={`h-14 flex-1 cursor-pointer border-r-2 border-ink last:border-r-0 ${slice === i ? "bg-pair-orange" : i % 2 ? "bg-panel" : "bg-surface"}`}
          />
        ))}
      </div>
      <div className="flex justify-between font-mono text-sm">
        <span>.0</span>
        <span>.255</span>
      </div>

      <div role="status" className="mt-3">
        <p className="font-bold">
          {count === 1 ? "1 network" : `${count} networks`} of {size} addresses each. Selected: number {slice + 1}.
        </p>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1">
          <dt className="font-bold">Network</dt>
          <dd className="font-mono">
            192.168.1.{start}/{prefix}
          </dd>
          <dt className="font-bold">Mask</dt>
          <dd className="font-mono">255.255.255.{256 - size}</dd>
          <dt className="font-bold">Devices</dt>
          <dd className="font-mono">
            192.168.1.{start + 1} to 192.168.1.{start + size - 2} ({size - 2} usable)
          </dd>
          <dt className="font-bold">Broadcast</dt>
          <dd className="font-mono">192.168.1.{start + size - 1}</dd>
        </dl>
      </div>
    </div>
  );
}
