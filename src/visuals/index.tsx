"use client";
import { createElement, type ComponentType } from "react";
import type { VisualKey } from "@/content/types";
import { BitFlipper } from "./BitFlipper";
import { CableBuilder } from "./CableBuilder";
import { Encapsulation } from "./Encapsulation";
import { HubVsSwitch } from "./HubVsSwitch";
import { LayerDepth } from "./LayerDepth";
import { LayerStack } from "./LayerStack";
import { NetworkScale } from "./NetworkScale";
import { PacketJourney } from "./PacketJourney";
import { TopologyBreaker } from "./TopologyBreaker";
import { FaultLadder } from "./FaultLadder";
import { LayerSort, PortMatch } from "./games";
import { IpAnatomy } from "./IpAnatomy";
import { Ipv6Shortener } from "./Ipv6Shortener";
import { MacLearning } from "./MacLearning";
import { RouteLookup } from "./RouteLookup";
import { SameNetwork } from "./SameNetwork";
import { Arp, Dhcp, Dns, Nat, TcpHandshake } from "./sequences";
import { SubnetSlicer } from "./SubnetSlicer";
import { FreeTerminal, TicketDhcp, TicketDns, TicketGateway } from "./terminals";
import { Vlan } from "./Vlan";

const visuals: Record<VisualKey, ComponentType> = {
  "packet-journey": PacketJourney,
  "hub-vs-switch": HubVsSwitch,
  "cable-builder": CableBuilder,
  "topology-breaker": TopologyBreaker,
  "network-scale": NetworkScale,
  "layer-stack": LayerStack,
  "encapsulation": Encapsulation,
  "layer-depth": LayerDepth,
  "layer-sort": LayerSort,
  "bit-flipper": BitFlipper,
  "ip-anatomy": IpAnatomy,
  "subnet-slicer": SubnetSlicer,
  "same-network": SameNetwork,
  "ipv6-shortener": Ipv6Shortener,
  "mac-learning": MacLearning,
  "arp": Arp,
  "vlan": Vlan,
  "route-lookup": RouteLookup,
  "nat": Nat,
  "dhcp": Dhcp,
  "dns": Dns,
  "tcp-handshake": TcpHandshake,
  "port-match": PortMatch,
  "fault-ladder": FaultLadder,
  "terminal": FreeTerminal,
  "ticket-dns": TicketDns,
  "ticket-dhcp": TicketDhcp,
  "ticket-gateway": TicketGateway,
};

export function Visual({ name }: { name: VisualKey }) {
  return (
    <figure className="my-8 rounded-xl border-2 border-ink bg-surface p-4 shadow-[5px_5px_0_var(--color-ink)] sm:p-6">{createElement(visuals[name])}</figure>
  );
}
