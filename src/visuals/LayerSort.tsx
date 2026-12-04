"use client";
import { useState } from "react";

const layerNames = ["Application", "Transport", "Network", "Data link", "Physical"];

const items = [
  { name: "An IP address", layer: 2, why: "IP addresses identify devices across networks, which is the network layer's job." },
  { name: "A network cable", layer: 4, why: "Cables carry the raw signal. That is the physical layer." },
  { name: "HTTP, the language of web pages", layer: 0, why: "HTTP is spoken by apps (browsers and web servers), so it is an application layer protocol." },
  { name: "A MAC address", layer: 3, why: "MAC addresses identify devices on one local link, which is the data link layer." },
  { name: "TCP", layer: 1, why: "TCP delivers data reliably between programs. That is the transport layer." },
  { name: "A router", layer: 2, why: "Routers forward by IP address, so they are network layer devices." },
  { name: "A switch", layer: 3, why: "Switches forward by MAC address, so they are data link layer devices." },
  { name: "Wi-Fi radio waves", layer: 4, why: "The radio signal itself is physical. The rules for sharing the air sit one layer up." },
  { name: "DNS, which turns names into addresses", layer: 0, why: "DNS is a service that programs ask for answers, so it is an application layer protocol." },
  { name: "A port number, like 443", layer: 1, why: "Ports tell the transport layer which program the data belongs to." },
];

export function LayerSort() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  if (index === items.length) {
    return (
      <div role="status">
        <p className="font-display text-4xl font-bold">
          {score} of {items.length} sorted correctly
        </p>
        <button
          className="btn mt-4"
          onClick={() => {
            setIndex(0);
            setScore(0);
          }}
        >
          Play again
        </button>
      </div>
    );
  }

  const item = items[index];
  return (
    <div>
      <p className="text-base text-muted">
        Item {index + 1} of {items.length}. Which layer does it belong to?
      </p>
      <p className="mt-1 font-display text-3xl font-bold">{item.name}</p>
      <div className="mt-4 grid max-w-sm gap-1.5">
        {layerNames.map((name, i) => {
          let style = "bg-surface";
          if (picked !== null && i === item.layer) style = "bg-pair-green text-white";
          else if (picked === i) style = "bg-pair-brown text-white";
          return (
            <button
              key={name}
              disabled={picked !== null}
              onClick={() => {
                setPicked(i);
                if (i === item.layer) setScore(score + 1);
              }}
              className={`rounded-md border-2 border-ink px-4 py-2 text-left font-bold ${style} ${picked === null ? "cursor-pointer" : ""}`}
            >
              {name}
            </button>
          );
        })}
      </div>
      <div role="status" className="mt-3 min-h-[6.5em]">
        {picked !== null && (
          <>
            <p>
              <strong>{picked === item.layer ? "Correct." : "Not quite."}</strong> {item.why}
            </p>
            <button
              className="btn mt-3"
              onClick={() => {
                setIndex(index + 1);
                setPicked(null);
              }}
            >
              {index === items.length - 1 ? "See my score" : "Next item"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
