import type { Device, Net } from "./sim";

export const blank = (kind: Device["kind"], id: string, name: string, x: number, y: number): Device => ({
  id,
  kind,
  name,
  x,
  y,
  ip: "",
  prefix: 24,
  gateway: "",
  ports: {},
  routes: [],
});

const pc = (id: string, name: string, x: number, ip = "", gateway = "") => ({ ...blank("pc", id, name, x, 240), ip, gateway });

export type Challenge = { slug: string; title: string; brief: string; hint: string; from: string; to: string; net: Net };

// In every challenge the goal is a successful ping from device `from` to device `to`.
export const challenges: Challenge[] = [
  {
    slug: "first-link",
    title: "First link",
    brief: "Both PCs are cabled to the switch, but neither has an address. Give them addresses in the same network, then ping from PC1 to PC2.",
    hint: "Try 192.168.1.10 and 192.168.1.20 with the mask 255.255.255.0.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [pc("pc1", "PC1", 150), blank("switch", "sw1", "SW1", 400, 240), pc("pc2", "PC2", 650)],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw1", b: "pc2" },
      ],
    },
  },
  {
    slug: "the-typo",
    title: "The typo",
    brief: "A colleague set up PC2 and it cannot reach PC1. Run the ping, read the reason, and fix it.",
    hint: "Compare the first three numbers of the two addresses. With this mask they must match.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [pc("pc1", "PC1", 150, "192.168.1.10"), blank("switch", "sw1", "SW1", 400, 240), pc("pc2", "PC2", 650, "192.168.11.20")],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw1", b: "pc2" },
      ],
    },
  },
  {
    slug: "one-way-trip",
    title: "One-way trip",
    brief: "PC1 and PC2 are in different networks, joined by a router. Every address looks right, yet the ping fails. Read carefully where it gets lost.",
    hint: "A reply needs to find its way back. Check what PC2 knows about leaving its own network.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        pc("pc1", "PC1", 130, "192.168.1.10", "192.168.1.1"),
        blank("switch", "sw1", "SW1", 300, 240),
        {
          ...blank("router", "r1", "R1", 480, 240),
          ports: { l2: { ip: "192.168.1.1", prefix: 24 }, l3: { ip: "10.0.0.1", prefix: 24 } },
        },
        pc("pc2", "PC2", 670, "10.0.0.20"),
      ],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw1", b: "r1" },
        { id: "l3", a: "r1", b: "pc2" },
      ],
    },
  },
  {
    slug: "two-routers",
    title: "Two routers",
    brief: "A router only knows the networks plugged into its own ports. Teach each router about the network on the far side with a static route.",
    hint: "On R1: network 192.168.2.0, next hop 10.0.0.2. R2 needs the mirror image for 192.168.1.0.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        pc("pc1", "PC1", 100, "192.168.1.10", "192.168.1.1"),
        {
          ...blank("router", "r1", "R1", 300, 240),
          ports: { l1: { ip: "192.168.1.1", prefix: 24 }, l2: { ip: "10.0.0.1", prefix: 24 } },
        },
        {
          ...blank("router", "r2", "R2", 500, 240),
          ports: { l2: { ip: "10.0.0.2", prefix: 24 }, l3: { ip: "192.168.2.1", prefix: 24 } },
        },
        pc("pc2", "PC2", 700, "192.168.2.10", "192.168.2.1"),
      ],
      links: [
        { id: "l1", a: "pc1", b: "r1" },
        { id: "l2", a: "r1", b: "r2" },
        { id: "l3", a: "r2", b: "pc2" },
      ],
    },
  },
];
