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
import { FaultRouting, FaultSwitching, LayerSort, PortMatch, SecurityMatch, StandardsMatch } from "./games";
import { IpAnatomy } from "./IpAnatomy";
import { Ipv6Shortener } from "./Ipv6Shortener";
import { MacLearning } from "./MacLearning";
import { RouteLookup } from "./RouteLookup";
import { SameNetwork } from "./SameNetwork";
import { Arp, Dhcp, Dns, Nat, TcpHandshake } from "./sequences";
import { SubnetSlicer } from "./SubnetSlicer";
import { FreeTerminal, TicketDhcp, TicketDns, TicketGateway } from "./terminals";
import { Vlan } from "./Vlan";
import { AclTester } from "./AclTester";
import { CcnaChecklist } from "./CcnaChecklist";
import { CcnaMap } from "./CcnaMap";
import { DefenseCards } from "./DefenseCards";
import { EtherChannel } from "./EtherChannel";
import { FaultLibrary } from "./FaultLibrary";
import { FirewallZones } from "./FirewallZones";
import { DesignSize, Hierarchy } from "./Hierarchy";
import { IosBasics, IosDhcp, IosRouter, IosSecure, IosStick, IosTrunk, IosVlans } from "./ios";
import { OspfPath } from "./OspfPath";
import { Stp } from "./Stp";
import { SubnetPlanner } from "./SubnetPlanner";

import { SubnetTrainer } from "./SubnetTrainer";
import { CliAcl, CliErrDisabled, CliHealthy, CliRoute, CliShutdown, CliTrunk, CliWrongVlan, LinuxDns, LinuxExplore, LinuxService } from "./consoles";
import { CaptureDns, CaptureLoss, CaptureRefused, CaptureTimeout, CaptureWeb } from "./captures";
import { CloudMatch, FilterMatch, LinuxMatch, ToolMatch } from "./games";
import { CloudTiers } from "./Hierarchy";
import { CodeAnsible, CodeJson, CodePython } from "./code";
import { TemplateTests, TemplateWriteup } from "./templates";
import { CapstoneChecklist } from "./CcnaChecklist";
import { BehaviouralCards, TechnicalCards } from "./DefenseCards";
import { UrlJourney } from "./sequences";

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
  "hierarchy": Hierarchy,
  "design-size": DesignSize,
  "firewall-zones": FirewallZones,
  "subnet-planner": SubnetPlanner,
  "standards-match": StandardsMatch,
  "defense-cards": DefenseCards,
  "ios-basics": IosBasics,
  "ios-vlans": IosVlans,
  "ios-trunk": IosTrunk,
  "ios-stick": IosStick,
  "ios-router": IosRouter,
  "ios-dhcp": IosDhcp,
  "ios-secure": IosSecure,
  "fault-library": FaultLibrary,
  "fault-switching": FaultSwitching,
  "fault-routing": FaultRouting,
  "ccna-map": CcnaMap,
  "stp": Stp,
  "etherchannel": EtherChannel,
  "ospf-path": OspfPath,
  "acl-tester": AclTester,
  "security-match": SecurityMatch,
  "ccna-checklist": CcnaChecklist,
  "subnet-trainer": SubnetTrainer,
  "cli-healthy": CliHealthy,
  "cli-wrong-vlan": CliWrongVlan,
  "cli-trunk": CliTrunk,
  "cli-errdisabled": CliErrDisabled,
  "cli-shutdown": CliShutdown,
  "cli-route": CliRoute,
  "cli-acl": CliAcl,
  "linux-explore": LinuxExplore,
  "linux-service": LinuxService,
  "linux-dns": LinuxDns,
  "capture-web": CaptureWeb,
  "capture-dns": CaptureDns,
  "capture-refused": CaptureRefused,
  "capture-timeout": CaptureTimeout,
  "capture-loss": CaptureLoss,
  "filter-match": FilterMatch,
  "linux-match": LinuxMatch,
  "cloud-match": CloudMatch,
  "tool-match": ToolMatch,
  "cloud-tiers": CloudTiers,
  "code-json": CodeJson,
  "code-python": CodePython,
  "code-ansible": CodeAnsible,
  "template-tests": TemplateTests,
  "template-writeup": TemplateWriteup,
  "capstone-checklist": CapstoneChecklist,
  "technical-cards": TechnicalCards,
  "behavioural-cards": BehaviouralCards,
  "url-journey": UrlJourney,
};

export function Visual({ name }: { name: VisualKey }) {
  return (
    <figure className="visual my-8 rounded-xl border-2 border-ink bg-surface p-3 shadow-[5px_5px_0_var(--color-ink)] sm:p-6">{createElement(visuals[name])}</figure>
  );
}
