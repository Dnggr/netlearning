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

// `starter` marks the first few jobs, for someone who has never seen a network.
// `warmup` marks an easy job with one thing to fix, just before a hard one that uses the same idea.
export type Challenge = { starter?: true; warmup?: true; slug: string; title: string; brief: string; hint: string; from: string; to: string; net: Net };

// In every challenge the goal is a successful ping from device `from` to device `to`.
export const challenges: Challenge[] = [
  {
    starter: true,
    slug: "plug-it-in",
    title: "The loose cable",
    brief: "A switch joins computers, so that they can talk. PC1 is plugged in to it. PC2 is not! Plug PC2 in, and then send a ping.",
    hint: 'Press "Connect a cable". Tap PC2, and then tap SW1. Now press "Send ping".',
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [pc("pc1", "PC1", 240, "192.168.1.10"), { ...blank("switch", "sw1", "SW1", 400, 150) }, pc("pc2", "PC2", 560, "192.168.1.20")],
      links: [{ id: "l1", a: "pc1", b: "sw1" }],
    },
  },
  {
    starter: true,
    slug: "the-gap",
    title: "Two rooms",
    brief: "There is a PC and a switch in each room, but no cable from one room to the other. Send a ping and see it get stuck. Then close the gap.",
    hint: 'Press "Connect a cable". Tap SW1, and then tap SW2. A switch can talk to a switch!',
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [pc("pc1", "PC1", 200, "192.168.1.10"), blank("switch", "sw1", "SW1", 310, 340), blank("switch", "sw2", "SW2", 490, 340), pc("pc2", "PC2", 600, "192.168.1.20")],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw2", b: "pc2" },
      ],
    },
  },
  {
    starter: true,
    slug: "no-address",
    title: "No address",
    brief: "A computer needs an address, just like a house does. PC1 has one: 192.168.1.10. PC2 has none, so no message can find it. Give PC2 an address.",
    hint: "Tap PC2 and type 192.168.1.20 in the first box. The first three numbers are the same as on PC1, like the name of a street. The last one is its own, like the number on a door.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [pc("pc1", "PC1", 230, "192.168.1.10"), blank("switch", "sw1", "SW1", 400, 240), pc("pc2", "PC2", 570)],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw1", b: "pc2" },
      ],
    },
  },
  {
    starter: true,
    slug: "same-number",
    title: "The same number",
    brief: "Send a ping to PC2 and see who gets it. PC2 and PC3 have the same address! Give one of them a new number, so that each has its own.",
    hint: "Tap PC3. Change the last number of its address from 20 to 30. Then send the ping to PC2 again.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [pc("pc1", "PC1", 230, "192.168.1.10"), blank("switch", "sw1", "SW1", 400, 240), { ...pc("pc2", "PC2", 570, "192.168.1.20"), y: 150 }, { ...pc("pc3", "PC3", 570, "192.168.1.20"), y: 350 }],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw1", b: "pc3" },
        { id: "l3", a: "sw1", b: "pc2" },
      ],
    },
  },
  {
    starter: true,
    slug: "the-way-out",
    title: "The way out",
    brief: "Here are two networks, with a router in the middle. The router is the door from one to the other. PC2 knows where its door is, but PC1 does not. Tell PC1.",
    hint: "Look at the router, R1. Its address on the side of PC1 is 192.168.1.1. Tap PC1 and type that number in the box for the default gateway.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        pc("pc1", "PC1", 210, "192.168.1.10"),
        { ...blank("router", "r1", "R1", 400, 240), ports: { l1: { ip: "192.168.1.1", prefix: 24 }, l2: { ip: "192.168.2.1", prefix: 24 } } },
        pc("pc2", "PC2", 590, "192.168.2.10", "192.168.2.1"),
      ],
      links: [
        { id: "l1", a: "pc1", b: "r1" },
        { id: "l2", a: "r1", b: "pc2" },
      ],
    },
  },
  {
    slug: "first-link",
    title: "Two new computers",
    brief: "Both PCs are plugged in, but no one has an address yet. Give each PC its own address in the same network. Then send a ping from PC1 to PC2.",
    hint: "Try 192.168.1.10 on PC1 and 192.168.1.20 on PC2. Leave the subnet mask as it is.",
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
    brief: "Someone set up PC2 in a rush, and now PC1 can not find it. Send a ping, read what went wrong, and fix it.",
    hint: "Look at the first three numbers of each address. In one network they must be the same. Is there a digit too many?",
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
    brief: "PC1 and PC2 are in two networks, with a router in the middle. All the addresses are right, but the ping still fails. Look at the trail. Where does it get lost?",
    hint: "The answer has to find its way back too. PC2 needs a default gateway: the address of the router on its own side.",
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
    brief: "Each router knows only the networks that it is plugged in to. Tell each one about the network on the far side. That is called a static route.",
    hint: "Tap R1 and add a route. To network 192.168.2.0, next hop 10.0.0.2. The next hop is the next router on the way. Then do the same on R2, for 192.168.1.0 and with next hop 10.0.0.1.",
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
    brief: "PC1 and PC2 both belong in VLAN 10. Their addresses are right, but PC1 can not find PC2. Tap the switch and look at its ports.",
    hint: "The port to PC2 was left in VLAN 20. Two ports can only talk when they are in the same VLAN.",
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
    warmup: true,
    slug: "half-a-trunk",
    title: "Half a trunk",
    brief: "Two switches share one cable. It must be a trunk at both ends, so that it can carry VLAN 10. SW1 is set, but SW2 is not. Set the other end.",
    hint: "Tap SW2. Find the port to SW1, and change it to Trunk. Leave the port to PC2 as it is.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        { ...pc("pc1", "PC1", 230, "192.168.10.10"), y: 160 },
        { ...blank("switch", "sw1", "SW1", 310, 340), vlans: { l1: 10, l2: "trunk" } },
        { ...blank("switch", "sw2", "SW2", 490, 340), vlans: { l3: 10 } },
        { ...pc("pc2", "PC2", 570, "192.168.10.20"), y: 160 },
      ],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw1", b: "sw2" },
        { id: "l3", a: "sw2", b: "pc2" },
      ],
    },
  },
  {
    slug: "the-trunk",
    title: "The trunk",
    brief: "There are two teams, VLAN 10 and VLAN 20, and each has a PC on both floors. The ports to the PCs are right. But nothing gets from one switch to the other. Get a ping from PC1 to PC3.",
    hint: "The cable between the switches has to carry both teams. Set that port to Trunk on SW1, and on SW2 too.",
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
    warmup: true,
    slug: "one-more-door",
    title: "One more door",
    brief: "PC1 is in VLAN 10 and PC2 is in VLAN 20. The router has to act as a door for each one. The door for VLAN 10 is there. Add the one for VLAN 20.",
    hint: 'Tap R1 and press "Add a sub-interface". Pick VLAN 20, and type the address 192.168.20.1. PC2 already uses that as its gateway.',
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        { ...pc("pc1", "PC1", 220, "192.168.10.10", "192.168.10.1"), y: 360 },
        { ...pc("pc2", "PC2", 580, "192.168.20.10", "192.168.20.1"), y: 360 },
        { ...blank("switch", "sw1", "SW1", 400, 280), vlans: { l1: 10, l2: 20, l3: "trunk" } },
        { ...blank("router", "r1", "R1", 400, 130), ports: { l3: { ip: "", prefix: 24, subs: [{ vlan: 10, ip: "192.168.10.1", prefix: 24 }] } } },
      ],
      links: [
        { id: "l1", a: "pc1", b: "sw1" },
        { id: "l2", a: "sw1", b: "pc2" },
        { id: "l3", a: "sw1", b: "r1" },
      ],
    },
  },
  {
    slug: "router-on-a-stick",
    title: "Router on a stick",
    brief: "PC1 is in VLAN 10 and PC2 is in VLAN 20. To get from one to the other, a message must go through the router. But R1 has just one cable, and no one has set it up. Get a ping from PC1 to PC2.",
    hint: "On SW1, set the port to R1 to Trunk. On R1, add two sub-interfaces. VLAN 10 gets the address 192.168.10.1. VLAN 20 gets 192.168.20.1. The PCs already use those as their gateways.",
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
    warmup: true,
    slug: "all-the-rest",
    title: "All the rest",
    brief: "R1 has just one way out, and that is R2. So it does not need a long list. It needs one route that says: send all the rest to R2. R2 is set up and ready.",
    hint: "Tap R1 and add a route. To network 0.0.0.0, with the mask 0.0.0.0. That fits every address there is. The next hop is R2, and that is 10.0.0.2.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        { ...pc("pc1", "PC1", 210, "192.168.1.10", "192.168.1.1"), y: 340 },
        { ...blank("router", "r1", "R1", 280, 170), ports: { l1: { ip: "192.168.1.1", prefix: 24 }, l2: { ip: "10.0.0.1", prefix: 24 } } },
        {
          ...blank("router", "r2", "R2", 520, 170),
          ports: { l2: { ip: "10.0.0.2", prefix: 24 }, l3: { ip: "192.168.2.1", prefix: 24 } },
          routes: [{ net: "192.168.1.0", prefix: 24, via: "10.0.0.1" }],
        },
        { ...pc("pc2", "PC2", 590, "192.168.2.10", "192.168.2.1"), y: 340 },
      ],
      links: [
        { id: "l1", a: "pc1", b: "r1" },
        { id: "l2", a: "r1", b: "r2" },
        { id: "l3", a: "r2", b: "pc2" },
      ],
    },
  },
  {
    slug: "default-route",
    title: "Default route",
    brief: "Here are three routers in a row. R2 in the middle knows both ends. R1 and R3 have just one way out, so each needs just one route: send all the rest this way! Get a ping from PC1 to PC2.",
    hint: "That is a default route. The network is 0.0.0.0 and the mask is 0.0.0.0, and that fits every address. On R1 the next hop is 10.0.1.2. On R3 it is 10.0.2.1.",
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
    warmup: true,
    slug: "the-wrong-turn",
    title: "The wrong turn",
    brief: "PC2 is behind R2. But R1 sends the message to R3, and that is a dead end! Send a ping and see it take the wrong turn. Then tell R1 the right way.",
    hint: "Tap R1 and find its route. The next hop is 10.0.9.2, and that is R3. Change it to the address of R2, which is 10.0.0.2.",
    from: "pc1",
    to: "pc2",
    net: {
      seq: 100,
      devices: [
        pc("pc1", "PC1", 130, "192.168.1.10", "192.168.1.1"),
        {
          ...blank("router", "r1", "R1", 290, 240),
          ports: { l1: { ip: "192.168.1.1", prefix: 24 }, l2: { ip: "10.0.0.1", prefix: 24 }, l3: { ip: "10.0.9.1", prefix: 24 } },
          routes: [{ net: "192.168.2.0", prefix: 24, via: "10.0.9.2" }],
        },
        {
          ...blank("router", "r2", "R2", 480, 150),
          ports: { l2: { ip: "10.0.0.2", prefix: 24 }, l4: { ip: "192.168.2.1", prefix: 24 } },
          routes: [{ net: "192.168.1.0", prefix: 24, via: "10.0.0.1" }],
        },
        { ...blank("router", "r3", "R3", 480, 360), ports: { l3: { ip: "10.0.9.2", prefix: 24 } } },
        { ...pc("pc2", "PC2", 670, "192.168.2.10", "192.168.2.1"), y: 150 },
      ],
      links: [
        { id: "l1", a: "pc1", b: "r1" },
        { id: "l2", a: "r1", b: "r2" },
        { id: "l3", a: "r1", b: "r3" },
        { id: "l4", a: "r2", b: "pc2" },
      ],
    },
  },
  {
    slug: "bad-directions",
    title: "Bad directions",
    brief: "Both routers have a route, but one of them sends messages to the wrong place. Send a ping, see where it stops, and put that route right.",
    hint: "Look at the route on R1. Its next hop must be the address of R2 on the cable between them. That is 10.0.0.2.",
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
