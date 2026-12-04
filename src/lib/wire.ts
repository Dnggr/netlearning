import type { CSSProperties } from "react";

export type Wire = { name: string; color: string; striped: boolean };

// The eight wires of an Ethernet cable in T568B pin order.
export const wires: Wire[] = [
  { name: "white/orange", color: "#e8731a", striped: true },
  { name: "orange", color: "#e8731a", striped: false },
  { name: "white/green", color: "#2e9b57", striped: true },
  { name: "blue", color: "#2563c9", striped: false },
  { name: "white/blue", color: "#2563c9", striped: true },
  { name: "green", color: "#2e9b57", striped: false },
  { name: "white/brown", color: "#7a4b2a", striped: true },
  { name: "brown", color: "#7a4b2a", striped: false },
];

export function wireStyle(w: Wire): CSSProperties {
  return {
    background: w.striped ? `repeating-linear-gradient(135deg, ${w.color} 0 5px, #fff 5px 10px)` : w.color,
  };
}
