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
  {
    slug: "wrong-vlan",
    title: "Wrong VLAN",
    brief: "PC1 and PC2 are both in Sales, which is VLAN 10. Their addresses are right, yet PC1 cannot reach PC2. Select the switch and look at its ports.",
    hint: "PC2's port was left in VLAN 20. Two ports only pass frames to each other when they are in the same VLAN.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        { ...pc("pc1", "PC1", 150, "192.168.10.10"), y: 130 },
        { ...pc("pc2", "PC2", 650, "192.168.10.20"), y: 130 },
        { ...pc("pc3", "PC3", 400, "192.168.20.10"), y: 380 },
        { ...blank("switch", "sw1", "SW1", 400, 200), vlans: { l1: 10, l2: 20, l3: 20 } },
      ],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw1", b: "pc2" },
        { id: "l3", a: "sw1", b: "pc3" },
      ],
    },
  },
  {
    slug: "the-trunk",
    title: "The trunk",
    brief: "Sales (VLAN 10) and IT (VLAN 20) each have a PC on both switches. Every PC port is set correctly, but nothing crosses from one switch to the other. Make PC1 reach PC3.",
    hint: "The cable between the switches has to carry both VLANs. Set that port to Trunk on SW1 and on SW2.",
    from: "pc1",
    to: "pc3",
    net: {
      seq: 100,
      devices: [
        { ...pc("pc1", "PC1", 110, "192.168.10.10"), y: 110 },
        { ...pc("pc2", "PC2", 110, "192.168.20.10"), y: 350 },
        { ...pc("pc3", "PC3", 690, "192.168.10.20"), y: 110 },
        { ...pc("pc4", "PC4", 690, "192.168.20.20"), y: 350 },
        { ...blank("switch", "sw1", "SW1", 290, 230), vlans: { l1: 10, l2: 20 } },
        { ...blank("switch", "sw2", "SW2", 510, 230), vlans: { l4: 10, l5: 20 } },
      ],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "pc2", b: "sw1" },
        { id: "l3", a: "sw1", b: "sw2" },
        { id: "l4", a: "sw2", b: "pc3" },
        { id: "l5", a: "sw2", b: "pc4" },
      ],
    },
  },
  {
    slug: "router-on-a-stick",
    title: "Router on a stick",
    brief: "PC1 is in VLAN 10 and PC2 in VLAN 20, so they are in different networks and need a router. R1 has one cable to the switch and no settings. Make PC1 reach PC2.",
    hint: "Set the switch port to R1 to Trunk. On R1 add two sub-interfaces: VLAN 10 with 192.168.10.1 and VLAN 20 with 192.168.20.1. Those are the gateways the PCs already use.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        { ...pc("pc1", "PC1", 170, "192.168.10.10", "192.168.10.1"), y: 360 },
        { ...pc("pc2", "PC2", 630, "192.168.20.10", "192.168.20.1"), y: 360 },
        { ...blank("switch", "sw1", "SW1", 400, 260), vlans: { l1: 10, l2: 20 } },
        blank("router", "r1", "R1", 400, 90),
      ],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw1", b: "pc2" },
        { id: "l3", a: "sw1", b: "r1" },
      ],
    },
  },
  {
    slug: "default-route",
    title: "Default route",
    brief: "Three routers in a row. R2 in the middle knows both end networks. R1 and R3 have only one way out, so one route each is enough: a default route. Make PC1 reach PC2.",
    hint: "A default route is network 0.0.0.0 with the mask 0.0.0.0 (/0), and it matches everything. On R1 the next hop is 10.0.1.2. On R3 it is 10.0.2.1.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        { ...pc("pc1", "PC1", 90, "192.168.1.10", "192.168.1.1"), y: 330 },
        { ...blank("router", "r1", "R1", 220, 190), ports: { l1: { ip: "192.168.1.1", prefix: 24 }, l2: { ip: "10.0.1.1", prefix: 30 } } },
        {
          ...blank("router", "r2", "R2", 400, 110),
          ports: { l2: { ip: "10.0.1.2", prefix: 30 }, l3: { ip: "10.0.2.1", prefix: 30 } },
          routes: [
            { net: "192.168.1.0", prefix: 24, via: "10.0.1.1" },
            { net: "192.168.3.0", prefix: 24, via: "10.0.2.2" },
          ],
        },
        { ...blank("router", "r3", "R3", 580, 190), ports: { l3: { ip: "10.0.2.2", prefix: 30 }, l4: { ip: "192.168.3.1", prefix: 24 } } },
        { ...pc("pc2", "PC2", 710, "192.168.3.10", "192.168.3.1"), y: 330 },
      ],
      links: [
        { id: "l1", a: "pc1", b: "r1" },
        { id: "l2", a: "r1", b: "r2" },
        { id: "l3", a: "r2", b: "r3" },
        { id: "l4", a: "r3", b: "pc2" },
      ],
    },
  },
  {
    slug: "bad-directions",
    title: "Bad directions",
    brief: "Both routers already have a static route, and the ping still fails. One of the routes sends packets to the wrong place. Run the ping, read where it stops, and correct that route.",
    hint: "Look at R1's route. Its next hop must be R2's address on the cable between them, which is 10.0.0.2.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        pc("pc1", "PC1", 100, "192.168.1.10", "192.168.1.1"),
        {
          ...blank("router", "r1", "R1", 300, 240),
          ports: { l1: { ip: "192.168.1.1", prefix: 24 }, l2: { ip: "10.0.0.1", prefix: 24 } },
          routes: [{ net: "192.168.2.0", prefix: 24, via: "10.0.0.3" }],
        },
        {
          ...blank("router", "r2", "R2", 500, 240),
          ports: { l2: { ip: "10.0.0.2", prefix: 24 }, l3: { ip: "192.168.2.1", prefix: 24 } },
          routes: [{ net: "192.168.1.0", prefix: 24, via: "10.0.0.1" }],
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
