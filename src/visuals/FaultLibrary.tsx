"use client";
import { useState } from "react";

const faults = [
  { area: "Cabling", effect: "No link light on the port.", cause: "Cable unplugged, broken, or longer than 100 metres.", fix: "Reseat it, test it, replace it. Shorten the run or add a switch.", check: "show interfaces status" },
  { area: "Cabling", effect: "The link is up but slow, and error counters keep rising.", cause: "A damaged pair, or one side set to half duplex and the other to full.", fix: "Replace the cable. Set both ends to auto.", check: "show interfaces fa0/1" },
  { area: "Switching", effect: "A PC gets an address from another department's range.", cause: "Its switch port is in the wrong VLAN.", fix: "Move the port to the right VLAN.", check: "show vlan brief" },
  { area: "Switching", effect: "A VLAN works on one switch but not on the next.", cause: "The trunk between them does not allow that VLAN, or the VLAN was never created on the second switch.", fix: "Add the VLAN to the allowed list and create it on both switches.", check: "show interfaces trunk" },
  { area: "Switching", effect: "A port goes dead the moment a different device is plugged in.", cause: "Port security saw an unknown MAC address and shut the port.", fix: "Remove the device, then shut and no shut the port. Adjust the allowed addresses if the device is legitimate.", check: "show port-security interface fa0/1" },
  { area: "Switching", effect: "The whole network crawls and every switch light flashes.", cause: "A loop: two ports joined without spanning tree, so broadcasts circle forever.", fix: "Unplug the looping cable. Keep spanning tree on and enable BPDU guard on access ports.", check: "show spanning-tree" },
  { area: "Addressing", effect: "The PC shows an address starting 169.254.", cause: "No answer from DHCP: the server is down, the pool is empty, or the request cannot reach it.", fix: "Fix the server or the pool. On another VLAN, add ip helper-address on the gateway.", check: "show ip dhcp pool" },
  { area: "Addressing", effect: "A connection that works, drops and comes back at random.", cause: "Two devices have the same IP address.", fix: "Find the duplicate and change it. Reserve fixed addresses outside the DHCP pool.", check: "arp -a (on the PC)" },
  { area: "Addressing", effect: "A PC reaches its own network and nothing else.", cause: "Wrong or missing default gateway, or wrong subnet mask.", fix: "Correct the settings, ideally by using DHCP.", check: "ipconfig (on the PC)" },
  { area: "Routing", effect: "Devices in one VLAN cannot reach another VLAN.", cause: "No gateway for that VLAN: the sub-interface or VLAN interface is missing or down.", fix: "Create it, give it the gateway address, and make sure it is up.", check: "show ip interface brief" },
  { area: "Routing", effect: "The request arrives but the reply never comes back.", cause: "The far router has no route back to your network.", fix: "Add the return route. Routing must work in both directions.", check: "show ip route" },
  { area: "Routing", effect: "An interface shows administratively down.", cause: "Nobody typed no shutdown.", fix: "Enter the interface and type no shutdown.", check: "show ip interface brief" },
  { area: "Services", effect: "Sites open by IP address but not by name.", cause: "The DNS server is wrong or not answering.", fix: "Point clients at a DNS server that works.", check: "nslookup example.com" },
  { area: "Services", effect: "Inside devices reach the router but not the internet.", cause: "NAT is missing, so private addresses go out and replies cannot return.", fix: "Configure NAT overload on the outside interface.", check: "show ip nat translations" },
  { area: "Security", effect: "Ping works but the application does not.", cause: "An ACL or firewall rule blocks that port.", fix: "Find the rule that matches and correct it. Remember the hidden deny at the end.", check: "show access-lists" },
  { area: "Security", effect: "After adding one ACL line, everything is blocked.", cause: "The implicit deny at the end of every ACL drops whatever you did not permit.", fix: "Add the permit lines you need, or end with permit ip any any if that is what you intend.", check: "show access-lists" },
];
const areas = ["All", ...new Set(faults.map((f) => f.area))];

// A reference of common faults, each written as effect, cause and solution.
export function FaultLibrary() {
  const [area, setArea] = useState("All");
  const shown = faults.filter((f) => area === "All" || f.area === area);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {areas.map((a) => (
          <button key={a} aria-pressed={area === a} className={`btn text-base ${area === a ? "" : "btn-quiet"}`} onClick={() => setArea(a)}>
            {a}
          </button>
        ))}
      </div>
      <p className="mt-4 text-base text-muted">{shown.length} faults. Select one to open it.</p>
      <div key={area} className="mt-2 grid gap-2">
        {shown.map((fault) => (
          <details key={fault.effect} className="pop rounded-lg border-2 border-ink bg-surface open:bg-panel">
            <summary className="cursor-pointer px-4 py-3">
              <span className="font-bold">{fault.effect}</span> <span className="text-base text-muted">{fault.area}</span>
            </summary>
            <dl className="pop grid gap-x-4 gap-y-1 px-4 pb-4 sm:grid-cols-[auto_1fr]">
              <dt className="font-bold">Cause</dt>
              <dd>{fault.cause}</dd>
              <dt className="font-bold">Solution</dt>
              <dd>{fault.fix}</dd>
              <dt className="font-bold">Check with</dt>
              <dd className="font-mono text-base">{fault.check}</dd>
            </dl>
          </details>
        ))}
      </div>
    </div>
  );
}
