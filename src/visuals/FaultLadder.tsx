"use client";
import { useState } from "react";

// Ordered from closest to the PC to furthest away.
const rungs = [
  { test: "ping 127.0.0.1", name: "Your own PC", suspect: "The network software on this PC is broken. This is rare. Restart the PC, then look at the network driver." },
  { test: "ping your default gateway", name: "Your local network", suspect: "Something between you and the router: the cable, the Wi-Fi connection, the switch, or the PC's own IP settings. Check the link light and run ipconfig." },
  { test: "ping 8.8.8.8", name: "The internet connection", suspect: "Your local network is fine, so look beyond it: the router's internet link, the modem, or the provider. Check the router's status lights." },
  { test: "ping example.com", name: "Name lookups", suspect: "You can reach the internet by address but not by name. That is DNS. Check which DNS server the PC uses, and try another one." },
  { test: "open the website", name: "The app or the site", suspect: "The whole network works. The problem is in the browser, a proxy or firewall setting, or the website itself is down. Try another site and another browser." },
];

export function FaultLadder() {
  const [failed, setFailed] = useState<number | null>(null);
  return (
    <div>
      <p>Run these tests from the top. Select the first one that fails.</p>
      <ol className="mt-3 grid gap-1.5">
        {rungs.map((rung, i) => {
          const state = failed === null ? "" : i < failed ? "bg-pair-green text-on-green" : i === failed ? "bg-pair-brown text-on-brown" : "bg-panel text-muted";
          return (
            <li key={rung.test}>
              <button aria-pressed={failed === i} onClick={() => setFailed(i)} className={`flex w-full cursor-pointer flex-wrap items-baseline justify-between gap-x-4 rounded-md border-2 border-ink px-4 py-2 text-left ${state || "bg-surface"}`}>
                <span className="font-mono font-bold">{rung.test}</span>
                <span className="text-base">
                  {failed === null ? rung.name : i < failed ? "works" : i === failed ? "fails first" : "not worth testing yet"}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p role="status" className="mt-4 min-h-[6.5em]">
        {failed === null ? (
          "Each test reaches one step further than the one before. The first failure tells you where to look."
        ) : (
          <>
            <strong>Look at: {rungs[failed].name.toLowerCase()}.</strong> {rungs[failed].suspect}
          </>
        )}
      </p>
    </div>
  );
}
