export type Topic = "basics" | "switching" | "vlans" | "routing" | "services" | "security" | "tickets";

// One activity. `config` is the solution, per device, in the form a person types it. In it:
//   "# Title" starts a step, "> text" says what else breaks when that step is wrong,
//   and a line that begins with a space belongs to the line above it, as in IOS.
export type Job = {
  slug: string;
  title: string;
  topic: Topic;
  level: 1 | 2 | 3;
  minutes: number;
  client: string;
  needs: string[];
  devices: string; // "R1 2911, S1 2960, PC1 PC"
  links: string[]; // "R1 G0/0 - S1 G0/1"
  hosts: string[]; // "PC1 192.168.1.10/24 192.168.1.1 192.168.1.5" (address, gateway, DNS) or "PC1 dhcp"
  config?: Record<string, string>;
  services?: Record<string, string[]>; // "http", "dns www.shop.local 10.0.0.5", "dhcp 10.0.0.1 10.0.0.50" (gateway, first address)
  // A broken network to repair: [device, right text, wrong text]. The learner enters the wrong version first.
  faults?: [string, string, string][];
  test: string[];
  hints: string[];
  ask: [string, string][];
};

export const topics: { id: Topic; name: string; about: string }[] = [
  { id: "basics", name: "First networks", about: "Cables, addresses and gateways" },
  { id: "switching", name: "Switches", about: "Setting up and protecting switches" },
  { id: "vlans", name: "VLANs", about: "Splitting one switch into many networks" },
  { id: "routing", name: "Routing", about: "Joining sites with static routes, OSPF and more" },
  { id: "services", name: "DHCP, DNS and NAT", about: "The services that every office needs" },
  { id: "security", name: "Access and security", about: "Access lists and safe remote login" },
  { id: "tickets", name: "Repairs and full builds", about: "Broken networks to fix, and whole offices to build" },
];

export const levels = { 1: "Easy", 2: "Medium", 3: "Hard" } as const;
