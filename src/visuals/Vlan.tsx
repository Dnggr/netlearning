"use client";
import { useState } from "react";

const names = ["Accounts 1", "Accounts 2", "Accounts 3", "Guest 1", "Guest 2", "Guest 3"];
const colors = { 10: "#2563c9", 20: "#2e9b57" };

export function Vlan() {
  const [vlans, setVlans] = useState<(10 | 20)[]>([10, 10, 10, 20, 20, 20]);
  const [sender, setSender] = useState<number | null>(null);
  const heard = sender === null ? 0 : vlans.filter((v, i) => i !== sender && v === vlans[sender]).length;

  return (
    <div>
      <p>Six PCs are plugged into one switch. Each port is assigned to a VLAN.</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {names.map((name, i) => {
          const got = sender !== null && i !== sender && vlans[i] === vlans[sender];
          return (
            <div key={name} className="rounded-lg border-2 border-ink p-3" style={{ borderLeft: `12px solid ${colors[vlans[i]]}`, background: got ? "#e8731a" : i === sender ? "var(--panel)" : "var(--surface)" }}>
              <p className="font-bold">{name}</p>
              <p className="min-h-[1.6em] text-base">{i === sender ? "sent a broadcast" : got ? "received it" : ""}</p>
              <button
                className="mt-1 block text-base font-bold underline"
                onClick={() => {
                  setVlans(vlans.map((v, j) => (j === i ? (v === 10 ? 20 : 10) : v)));
                  setSender(null);
                }}
              >
                VLAN {vlans[i]}, change
              </button>
              <button className="btn btn-quiet mt-2 text-base" onClick={() => setSender(i)}>
                Broadcast
              </button>
            </div>
          );
        })}
      </div>
      <p role="status" className="mt-4 min-h-[3.5em]">
        {sender === null
          ? "Send a broadcast from any PC and see who receives it. Then move a PC to the other VLAN and try again."
          : `${names[sender]} is in VLAN ${vlans[sender]}. Its broadcast reached ${heard} of the other 5 PCs: only the ones in the same VLAN. To the rest it is as if they were on a different switch.`}
      </p>
    </div>
  );
}
