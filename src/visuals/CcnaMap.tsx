"use client";
import { useState } from "react";

type Domain = { name: string; weight: number; color: string; topics: string; here: string; more: string };

// Version 1.1, testable until 2 February 2027: six areas.
const v11: Domain[] = [
  { name: "Network fundamentals", weight: 20, color: "orange", topics: "Devices, topologies, cabling, IPv4 and IPv6 addressing, subnetting, TCP and UDP, wireless basics, virtualisation.", here: "Modules 1, 2, 3 and 5.", more: "IPv6 address types in depth, virtual machines and containers, more subnetting practice until it takes you under a minute." },
  { name: "Network access", weight: 20, color: "green", topics: "VLANs, trunks, spanning tree, EtherChannel, discovery protocols (CDP and LLDP), wireless LAN architecture.", here: "Modules 4 and 8, and the spanning tree and EtherChannel lessons in this module.", more: "Rapid PVST+ port roles and states, configuring a WLAN with WPA2 on a controller." },
  { name: "IP connectivity", weight: 25, color: "blue", topics: "Reading a routing table, how a router chooses a route, static routes for IPv4 and IPv6, single-area OSPF, first-hop redundancy.", here: "Modules 4 and 8, the lab, and the OSPF lesson in this module.", more: "Configuring OSPFv2 yourself, floating static routes, IPv6 static routes." },
  { name: "IP services", weight: 10, color: "brown", topics: "NAT, NTP, DHCP, DNS, SNMP, syslog, quality of service, SSH, TFTP and FTP.", here: "Modules 4, 5 and 8.", more: "Configuring NAT, NTP and syslog, and the ideas behind quality of service." },
  { name: "Security fundamentals", weight: 15, color: "orange", topics: "Threats and defences, passwords and access control, VPNs, ACLs, port security, DHCP snooping, wireless security.", here: "Modules 7 and 8, and the ACL and security lessons in this module.", more: "Writing ACLs yourself, dynamic ARP inspection, AAA with RADIUS and TACACS+." },
  { name: "Automation and programmability", weight: 10, color: "green", topics: "Controller-based networking, REST APIs, JSON, and configuration tools such as Ansible.", here: "The wireless and automation lesson in this module, and module 16.", more: "Reading JSON fluently, what software-defined networking changes, and the purpose of each configuration tool." },
];

// Version 2.0, the first sitting 3 February 2027: the same material in five areas,
// with artificial intelligence added. Names and weights are Cisco's; read their
// exam topics list for the full breakdown under each one.
const v20: Domain[] = [
  { name: "Network infrastructure and connectivity", weight: 25, color: "orange", topics: "The foundations: devices and their roles, topologies and cabling, IPv4 and IPv6 addressing, subnetting, and how traffic is carried end to end.", here: "Modules 1, 2, 3 and 11.", more: "IPv6 address types in depth, and subnetting until it is automatic." },
  { name: "Switching and network access", weight: 25, color: "green", topics: "The switched network: VLANs, trunks, spanning tree, EtherChannel, discovery protocols, and wireless access.", here: "Modules 4 and 8, and the spanning tree and EtherChannel lessons here.", more: "Rapid PVST+ port roles and states, and configuring a wireless LAN on a controller." },
  { name: "IP routing", weight: 20, color: "blue", topics: "How routers choose paths: the routing table, static routes for IPv4 and IPv6, single-area OSPF, and first-hop redundancy.", here: "Modules 4 and 8, the lab, and the OSPF lesson here.", more: "Configuring OSPFv2 yourself, floating static routes, IPv6 static routes." },
  { name: "Network services and security", weight: 20, color: "brown", topics: "The services a network runs and how it is defended: NAT, DHCP, DNS, NTP, syslog and quality of service, with threats, access control, ACLs, port security and wireless security.", here: "Modules 5, 7 and 8, and the ACL and security lessons here.", more: "Configuring NAT and syslog, dynamic ARP inspection, and AAA with RADIUS and TACACS+." },
  { name: "AI, and network operations and management", weight: 10, color: "green", topics: "Running and automating the network: controller-based networking, REST APIs, JSON, tools such as Ansible, and new in this version, the place of artificial intelligence in network operations, including judging what an AI assistant suggests.", here: "The wireless and automation lesson here, and module 16.", more: "What agentic AI means for network operations, and how to write a useful prompt for one. This is new material: read Cisco's own topics list for it." },
];

const versions = [
  { id: "1.1", label: "Version 1.1", when: "until 2 February 2027", domains: v11 },
  { id: "2.0", label: "Version 2.0", when: "from 3 February 2027", domains: v20 },
];

export function CcnaMap() {
  const [version, setVersion] = useState(1);
  const [picked, setPicked] = useState(2);
  const { domains, when } = versions[version];
  const domain = domains[Math.min(picked, domains.length - 1)];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Exam version">
        {versions.map((v, i) => (
          <button
            key={v.id}
            aria-pressed={version === i}
            onClick={() => {
              setVersion(i);
              setPicked(0);
            }}
            className={`btn ${version === i ? "" : "btn-quiet"}`}
          >
            {v.label}
          </button>
        ))}
        <span className="text-base text-muted">{when}</span>
      </div>

      <p className="mt-4">The width of each block is its share of the exam. Select a block or a name.</p>
      <div className="mt-3 flex h-16 overflow-hidden rounded-lg border-2 border-ink">
        {domains.map((d, i) => (
          <button
            key={d.name}
            aria-pressed={picked === i}
            aria-label={`${d.name}, ${d.weight} percent`}
            onClick={() => setPicked(i)}
            style={{ width: `${d.weight}%`, background: `var(--${d.color})`, color: `var(--on-${d.color})` }}
            className={`cursor-pointer border-r-2 border-ink font-mono text-base font-bold transition-[box-shadow] last:border-r-0 ${picked === i ? "underline decoration-2 underline-offset-4 shadow-[inset_0_-10px_0_var(--color-ink)]" : "hover:shadow-[inset_0_-4px_0_var(--color-ink)]"}`}
          >
            {d.weight}%
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {domains.map((d, i) => (
          <button key={d.name} aria-pressed={picked === i} onClick={() => setPicked(i)} className={`flex cursor-pointer items-center gap-2 rounded-md border-2 border-ink px-3 py-2 text-left text-base font-bold ${picked === i ? "bg-ink text-on-ink" : "bg-surface"}`}>
            <span className="h-3 w-3 flex-none rounded-full border border-ink" style={{ background: `var(--${d.color})` }} aria-hidden />
            {d.name}
          </button>
        ))}
      </div>
      <div key={`${version}-${picked}`} role="status" className="pop mt-4 min-h-[13em]">
        <p className="font-display text-2xl font-bold">
          {domain.name}, {domain.weight}% of the exam
        </p>
        <dl className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-[auto_1fr]">
          <dt className="font-bold">Covers</dt>
          <dd>{domain.topics}</dd>
          <dt className="font-bold">In this course</dt>
          <dd>{domain.here}</dd>
          <dt className="font-bold">Still to study</dt>
          <dd>{domain.more}</dd>
        </dl>
      </div>
    </div>
  );
}
