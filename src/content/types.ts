export type VisualKey =
  | "packet-journey"
  | "hub-vs-switch"
  | "cable-builder"
  | "topology-breaker"
  | "network-scale"
  | "layer-stack"
  | "encapsulation"
  | "layer-depth"
  | "layer-sort"
  | "bit-flipper"
  | "ip-anatomy"
  | "subnet-slicer"
  | "same-network"
  | "ipv6-shortener"
  | "mac-learning"
  | "arp"
  | "vlan"
  | "route-lookup"
  | "nat"
  | "dhcp"
  | "dns"
  | "tcp-handshake"
  | "port-match"
  | "fault-ladder"
  | "terminal"
  | "ticket-dns"
  | "ticket-dhcp"
  | "ticket-gateway"
  | "hierarchy"
  | "design-size"
  | "firewall-zones"
  | "subnet-planner"
  | "standards-match"
  | "defense-cards"
  | "ios-basics"
  | "ios-vlans"
  | "ios-trunk"
  | "ios-stick"
  | "ios-router"
  | "ios-dhcp"
  | "ios-secure"
  | "fault-library"
  | "fault-switching"
  | "fault-routing"
  | "ccna-map"
  | "stp"
  | "etherchannel"
  | "ospf-path"
  | "acl-tester"
  | "security-match"
  | "ccna-checklist"
  | "subnet-trainer"
  | "cli-healthy"
  | "cli-wrong-vlan"
  | "cli-trunk"
  | "cli-errdisabled"
  | "cli-shutdown"
  | "cli-route"
  | "cli-acl"
  | "linux-explore"
  | "linux-service"
  | "linux-dns"
  | "capture-web"
  | "capture-dns"
  | "capture-refused"
  | "capture-timeout"
  | "capture-loss"
  | "filter-match"
  | "linux-match"
  | "cloud-match"
  | "tool-match"
  | "cloud-tiers"
  | "code-json"
  | "code-python"
  | "code-ansible"
  | "template-tests"
  | "template-writeup"
  | "capstone-checklist"
  | "technical-cards"
  | "behavioural-cards"
  | "url-journey";

export type Question = { q: string; options: string[]; answer: number; why: string };

// A plain string is a paragraph; **double stars** mark a key term.
export type Block = string | { visual: VisualKey } | { tip: string } | { real: string };

// tricks: short, practical tips and memory aids for this lesson, shown before the quick check.
export type Lesson = { slug: string; title: string; body: Block[]; check: Question; tricks?: string[] };

export type Module = {
  slug: string;
  title: string;
  summary: string;
  lessons: Lesson[];
  quiz: Question[];
  tips: string[];
};
