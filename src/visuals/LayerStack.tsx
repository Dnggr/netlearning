"use client";
import { useState } from "react";

// `row` is the grid row where the block starts (row 1 holds the column titles).
const groups = [
  { name: "Application", color: "blue", row: 2, span: 3 },
  { name: "Transport", color: "green", row: 5, span: 1 },
  { name: "Internet", color: "orange", row: 6, span: 1 },
  { name: "Network access", color: "brown", row: 7, span: 2 },
];

// Top to bottom. `group` indexes into groups above.
const layers = [
  { n: 7, name: "Application", group: 0, job: "Where programs meet the network: web pages, email, name lookups.", examples: "HTTP, DNS, SMTP", unit: "Data", letter: "You write the letter." },
  { n: 6, name: "Presentation", group: 0, job: "Puts data in a form both sides understand: encoding, compression, encryption.", examples: "TLS, JPEG, UTF-8", unit: "Data", letter: "You translate it into the reader's language and seal it." },
  { n: 5, name: "Session", group: 0, job: "Opens, keeps and closes a conversation between two programs.", examples: "Logins, video call sessions", unit: "Data", letter: "You agree to keep writing to each other until one says goodbye." },
  { n: 4, name: "Transport", group: 1, job: "Splits data into pieces, numbers them, and gets them to the right program using port numbers.", examples: "TCP, UDP", unit: "Segment", letter: "You split a long letter over numbered pages and name the person it is for." },
  { n: 3, name: "Network", group: 2, job: "Gives every device an address and finds a path across many networks.", examples: "IP, routers", unit: "Packet", letter: "The envelope gets a full postal address, and sorting centres choose the route." },
  { n: 2, name: "Data link", group: 3, job: "Delivers to the next device on the same cable or Wi-Fi, and checks for damage.", examples: "Ethernet, Wi-Fi, switches, MAC addresses", unit: "Frame", letter: "A courier carries it to the next stop only." },
  { n: 1, name: "Physical", group: 3, job: "Turns bits into electrical signals, light or radio waves.", examples: "Cables, plugs, radio", unit: "Bits", letter: "The road and the truck." },
];

export function LayerStack() {
  const [selected, setSelected] = useState(3);
  const layer = layers[selected];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="grid grid-cols-[1.4fr_1fr] gap-x-3 gap-y-1.5">
        <p className="text-base font-bold">OSI model</p>
        <p className="text-base font-bold">TCP/IP model</p>
        {layers.map((l, i) => (
          <button
            key={l.n}
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
            style={{ gridRow: i + 2, gridColumn: 1, borderLeftColor: `var(--${groups[l.group].color})` }}
            className={`cursor-pointer rounded-md border-2 border-l-8 border-ink px-3 py-2 text-left ${selected === i ? "bg-ink text-on-ink" : "bg-surface"}`}
          >
            <span className="font-mono">{l.n}</span> {l.name}
          </button>
        ))}
        {groups.map((g, i) => (
          <div
            key={g.name}
            style={{ gridRow: `${g.row} / span ${g.span}`, gridColumn: 2, background: `var(--${g.color})`, color: `var(--on-${g.color})` }}
            className={`flex items-center rounded-md px-3 font-bold ${layer.group === i ? "outline-3 outline-offset-1 outline-ink" : ""}`}
          >
            {g.name}
          </div>
        ))}
      </div>

      <div role="status">
        <p className="font-display text-2xl font-bold">
          Layer {layer.n}: {layer.name}
        </p>
        <p className="mt-2">{layer.job}</p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="font-bold">Examples</dt>
          <dd>{layer.examples}</dd>
          <dt className="font-bold">Data is called</dt>
          <dd>{layer.unit}</dd>
          <dt className="font-bold">In TCP/IP</dt>
          <dd>{groups[layer.group].name}</dd>
          <dt className="font-bold">Like a letter</dt>
          <dd>{layer.letter}</dd>
        </dl>
      </div>
    </div>
  );
}
