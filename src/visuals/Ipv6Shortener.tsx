"use client";
import { useState } from "react";

const stages = [
  { address: "2001:0db8:0000:0000:0000:ff00:0042:8329", text: "The full address: eight groups of four hexadecimal digits, 128 bits in total. Nobody wants to type this." },
  { address: "2001:db8:0:0:0:ff00:42:8329", text: "Rule 1: drop the leading zeros in every group. 0db8 becomes db8, 0042 becomes 42, and 0000 becomes 0." },
  { address: "2001:db8::ff00:42:8329", text: "Rule 2: replace one run of all-zero groups with a double colon. You may do this only once per address, otherwise nobody could tell how many groups each gap stands for." },
];

export function Ipv6Shortener() {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <p role="status">
        <span className="block font-mono text-lg font-bold break-all sm:text-2xl">{stages[index].address}</span>
        <span className="mt-3 block min-h-[5em]">{stages[index].text}</span>
      </p>
      <div className="flex items-center gap-3">
        <button className="btn btn-quiet" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Back
        </button>
        <button className="btn" disabled={index === stages.length - 1} onClick={() => setIndex(index + 1)}>
          Shorten it
        </button>
      </div>
    </div>
  );
}
