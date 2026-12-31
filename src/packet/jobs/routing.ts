import type { Job } from "../types.ts";

export const routing: Job[] = [
  {
    slug: "two-branches", title: "Two branches, one route each", topic: "routing", level: 1, minutes: 30,
    client: "A bakery opens a second shop. Each shop has its own router, and the provider has put a line between them. The baker wants to see the till of the new shop from the old one. The line works, but neither router knows what is behind the other.",
    needs: ["Shop A is 192.168.1.0/24, shop B is 192.168.2.0/24", "The line is 10.0.0.0/30", "PCs in both shops reach each other"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 192.168.1.10/24 192.168.1.1", "PC2 192.168.2.10/24 192.168.2.1"],
    config: {
      R1: `
# Addresses
interface G0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.0.0.1 255.255.255.252
 no shutdown
# The way to shop B
ip route 192.168.2.0 255.255.255.0 10.0.0.2`,
      R2: `
# Addresses
interface G0/0
 ip address 192.168.2.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.0.0.2 255.255.255.252
 no shutdown
# The way back to shop A
ip route 192.168.1.0 255.255.255.0 10.0.0.1`,
    },
    test: ["PC1 pings 192.168.2.10.", "`show ip route` on R1 has a line with S."],
    hints: ["A route says: to get to this network, hand the packet to that neighbour.", "The neighbour's address is the far end of the line, never your own."],
    ask: [["R1 has its route but R2 has none. What does PC1 see?", "No reply. The request arrives, but the answer finds no way back."], ["Why does R1 need no route to 10.0.0.0/30?", "It is plugged in to that network itself."]],
  },
  {
    slug: "way-to-the-internet", title: "Everything else goes that way", topic: "routing", level: 1, minutes: 30,
    client: "A florist gets internet. The provider's router is in place, with a server behind it that plays the internet. You can not list every network in the world, so the florist's router needs one route for \"everything else\".",
    needs: ["R1 sends all unknown traffic to the provider, 203.0.113.1", "The provider, ISP1, knows the way back"],
    devices: "R1 2911, ISP1 2911, PC1 PC, SRV1 Server",
    links: ["R1 G0/1 - ISP1 G0/1", "R1 G0/0 - PC1 F0", "ISP1 G0/0 - SRV1 F0"],
    hosts: ["PC1 192.168.3.10/24 192.168.3.1", "SRV1 198.51.100.10/24 198.51.100.1"],
    config: {
      R1: `
# Addresses
interface G0/0
 ip address 192.168.3.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 203.0.113.2 255.255.255.252
 no shutdown
# The default route
ip route 0.0.0.0 0.0.0.0 203.0.113.1`,
      ISP1: `
# The provider's side
interface G0/0
 ip address 198.51.100.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 203.0.113.1 255.255.255.252
 no shutdown
ip route 192.168.3.0 255.255.255.0 203.0.113.2`,
    },
    test: ["PC1 pings 198.51.100.10."],
    hints: ["`show ip route` on R1 marks the default route with S*."],
    ask: [["R1 has a default route and a route for 10.5.0.0/16. Which one does a packet to 10.5.1.1 take?", "The /16. The most exact match wins, and the default is the least exact of all."], ["A real provider has no route to 192.168.3.0. What is used instead?", "NAT. The router swaps the private address for a public one."]],
  },
  {
    slug: "three-in-a-row", title: "Three sites in a row", topic: "routing", level: 2, minutes: 40,
    client: "A water company has a pumping station, a depot and a head office, joined one after the other. The control PC at the pump has to reach the head office, but only the depot in the middle can. You set up the routes by hand on all three routers.",
    needs: ["PC1 at the pump reaches PC2 at the head office", "Each router knows every network"],
    devices: "R1 2911, R2 2911, R3 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R2 G0/2 - R3 G0/1", "R1 G0/0 - PC1 F0", "R3 G0/0 - PC2 F0"],
    hosts: ["PC1 10.1.0.10/24 10.1.0.1", "PC2 10.3.0.10/24 10.3.0.1"],
    config: {
      R1: `
# Addresses
interface G0/0
 ip address 10.1.0.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.0.12.1 255.255.255.252
 no shutdown
# Routes
ip route 10.3.0.0 255.255.255.0 10.0.12.2
ip route 10.0.23.0 255.255.255.252 10.0.12.2`,
      R2: `
# Addresses
interface G0/1
 ip address 10.0.12.2 255.255.255.252
 no shutdown
interface G0/2
 ip address 10.0.23.1 255.255.255.252
 no shutdown
# Routes to both ends
> R2 is in the middle, so a gap here breaks the path in one direction.
ip route 10.1.0.0 255.255.255.0 10.0.12.1
ip route 10.3.0.0 255.255.255.0 10.0.23.2`,
      R3: `
# Addresses
interface G0/0
 ip address 10.3.0.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.0.23.2 255.255.255.252
 no shutdown
# Routes
ip route 10.1.0.0 255.255.255.0 10.0.23.1
ip route 10.0.12.0 255.255.255.252 10.0.23.1`,
    },
    test: ["PC1: `tracert 10.3.0.10` shows three routers and then PC2."],
    hints: ["Draw it on paper, and ask of each router: which networks am I not plugged in to?", "Every route points to the next router, not to the last one."],
    ask: [["The trace stops after the second line. Which routers do you check?", "The second and the third. R2 may not know the way on, or R3 may not know the way back."], ["How many routes would ten sites in a row need?", "Dozens, and each change means a visit to all of them. That is what OSPF is for."]],
  },
  {
    slug: "backup-line", title: "A second line for bad days", topic: "routing", level: 2, minutes: 40,
    client: "A blood bank can not be offline. Besides its fibre line it has rented a slower one from another company. The slow line should do nothing until the fibre is cut, and then take over with nobody touching anything.",
    needs: ["The main path is 10.0.1.0/30, on G0/1", "The backup is 10.0.2.0/30, on G0/2, with distance 10", "Both sides have both routes"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/2 - R2 G0/2", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 172.16.1.10/24 172.16.1.1", "PC2 172.16.2.10/24 172.16.2.1"],
    config: {
      R1: `
# Addresses
interface G0/0
 ip address 172.16.1.1 255.255.255.0
 no shutdown
interface G0/1
 description Fibre
 ip address 10.0.1.1 255.255.255.252
 no shutdown
interface G0/2
 description Backup line
 ip address 10.0.2.1 255.255.255.252
 no shutdown
# Main route and backup route
ip route 172.16.2.0 255.255.255.0 10.0.1.2
ip route 172.16.2.0 255.255.255.0 10.0.2.2 10`,
      R2: `
# Addresses
interface G0/0
 ip address 172.16.2.1 255.255.255.0
 no shutdown
interface G0/1
 description Fibre
 ip address 10.0.1.2 255.255.255.252
 no shutdown
interface G0/2
 description Backup line
 ip address 10.0.2.2 255.255.255.252
 no shutdown
# Main route and backup route
ip route 172.16.1.0 255.255.255.0 10.0.1.1
ip route 172.16.1.0 255.255.255.0 10.0.2.1 10`,
    },
    test: ["`show ip route` lists only the route by 10.0.1.x.", "Type `shutdown` on G0/1 of R1: the other route appears, and pings work. Switch it on again before you save."],
    hints: ["The number at the end is the administrative distance. A normal static route has 1, and the lowest wins."],
    ask: [["Why does the backup route not show in the table?", "The table holds only the best one. The backup waits in the settings."], ["The fibre breaks far away, but G0/1 stays up. Does the backup take over?", "No. The router sees no fault, so it keeps the main route. A routing protocol would notice."]],
  },
  {
    slug: "one-route-for-many", title: "Four networks, one route", topic: "routing", level: 2, minutes: 35,
    client: "The head office of a cinema chain has four networks, from 10.8.0.0/24 to 10.8.3.0/24. The router of the new cinema has a long list of routes, and each new network means one more. You replace the list with a single route. Two loopbacks stand in for networks that have no PC yet.",
    needs: ["R2 has one route that covers all four networks", "R1 has one route back"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 10.8.0.10/24 10.8.0.1", "PC2 192.168.44.10/24 192.168.44.1"],
    config: {
      R1: `
# Head office
interface G0/0
 ip address 10.8.0.1 255.255.255.0
 no shutdown
interface loopback 1
 ip address 10.8.1.1 255.255.255.0
interface loopback 2
 ip address 10.8.2.1 255.255.255.0
interface G0/1
 ip address 10.255.1.1 255.255.255.252
 no shutdown
ip route 192.168.44.0 255.255.255.0 10.255.1.2`,
      R2: `
# The cinema
interface G0/0
 ip address 192.168.44.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.255.1.2 255.255.255.252
 no shutdown
# One route for 10.8.0.0 to 10.8.3.255
ip route 10.8.0.0 255.255.252.0 10.255.1.1`,
    },
    test: ["PC2 pings 10.8.0.10, 10.8.1.1 and 10.8.2.1."],
    hints: ["Four /24 networks side by side make one /22, and its mask is 255.255.252.0."],
    ask: [["Can 10.8.1.0, 10.8.2.0, 10.8.3.0 and 10.8.4.0 be one /22?", "No. A /22 has to start at a multiple of 4, such as 0, 4 or 8."], ["10.8.3.0 does not exist yet. What happens to a packet for it?", "R2 sends it to R1, and R1 has no network for it and drops it. That is harmless."]],
  },
  {
    slug: "serial-line", title: "The old serial line", topic: "routing", level: 2, minutes: 40,
    client: "A lighthouse is joined to the harbour office by an old serial line, as no fibre goes out there. The new routers need an extra card for it. One end sets the pace of the line, and both ends use PPP.",
    needs: ["S0/0/0 on both routers, with PPP", "R1 is the DCE end and sets the clock to 64000", "The PC at the office reaches the lighthouse"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 S0/0/0 - R2 S0/0/0", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 192.168.31.10/24 192.168.31.1", "PC2 192.168.32.10/24 192.168.32.1"],
    config: {
      R1: `
# Office network
interface G0/0
 ip address 192.168.31.1 255.255.255.0
 no shutdown
# The DCE end of the line
interface S0/0/0
 ip address 10.31.0.1 255.255.255.252
 encapsulation ppp
 clock rate 64000
 no shutdown
ip route 192.168.32.0 255.255.255.0 10.31.0.2`,
      R2: `
# Lighthouse network
interface G0/0
 ip address 192.168.32.1 255.255.255.0
 no shutdown
# The other end of the line
interface S0/0/0
 ip address 10.31.0.2 255.255.255.252
 encapsulation ppp
 no shutdown
ip route 192.168.31.0 255.255.255.0 10.31.0.1`,
    },
    test: ["`show interfaces S0/0/0` says up, line protocol is up, Encapsulation PPP."],
    hints: ["Turn the router off in the Physical tab, put an HWIC-2T card in the right-hand slot, and turn it on again.", "Take the Serial DCE cable and click R1 first. The end with the clock is the first one you click."],
    ask: [["`show controllers S0/0/0` says DTE on R1. What went wrong?", "The cable was drawn from R2. Draw it again and start at R1, as only the DCE end can set the clock."], ["The port says up, line protocol down. What do you compare?", "The encapsulation at both ends, and then the clock."]],
  },
  {
    slug: "first-rip", title: "Routers that tell each other", topic: "routing", level: 2, minutes: 40,
    client: "A chain of three campsites adds networks each spring, and each time someone forgets a route. You turn on RIP, the simplest routing protocol, so that the routers tell each other what they have.",
    needs: ["RIP version 2 on all three routers", "No automatic summary", "All PCs reach each other with no static route"],
    devices: "R1 2911, R2 2911, R3 2911, PC1 PC, PC2 PC, PC3 PC",
    links: ["R1 G0/1 - R2 G0/1", "R2 G0/2 - R3 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0", "R3 G0/0 - PC3 F0"],
    hosts: ["PC1 192.168.1.10/24 192.168.1.1", "PC2 192.168.2.10/24 192.168.2.1", "PC3 192.168.3.10/24 192.168.3.1"],
    config: {
      R1: `
# Addresses
interface G0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.0.12.1 255.255.255.252
 no shutdown
# RIP
router rip
 version 2
 no auto-summary
 network 192.168.1.0
 network 10.0.0.0`,
      R2: `
# Addresses
interface G0/0
 ip address 192.168.2.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.0.12.2 255.255.255.252
 no shutdown
interface G0/2
 ip address 10.0.23.1 255.255.255.252
 no shutdown
# RIP
router rip
 version 2
 no auto-summary
 network 192.168.2.0
 network 10.0.0.0`,
      R3: `
# Addresses
interface G0/0
 ip address 192.168.3.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.0.23.2 255.255.255.252
 no shutdown
# RIP
router rip
 version 2
 no auto-summary
 network 192.168.3.0
 network 10.0.0.0`,
    },
    test: ["`show ip route` on R1 has lines with R.", "PC1 pings 192.168.3.10."],
    hints: ["RIP takes the class network, so for 10.0.12.0 you type `network 10.0.0.0`.", "Wait half a minute. RIP sends its news every 30 seconds."],
    ask: [["How does RIP choose the best path?", "It counts routers, and the fewest win. It does not care if a line is fast or slow."], ["Why is RIP rare today?", "It is slow to notice faults, and stops at 15 routers. OSPF does both better."]],
  },
  {
    slug: "ospf-start", title: "The first OSPF neighbours", topic: "routing", level: 2, minutes: 35,
    client: "A bus company wants to replace its static routes before it grows to ten depots. You begin with two depots and OSPF, and show the network manager that the routers find each other.",
    needs: ["OSPF in area 0 on both routers", "Each one shares its own network", "The two become neighbours"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 10.10.1.10/24 10.10.1.1", "PC2 10.10.2.10/24 10.10.2.1"],
    config: {
      R1: `
# Addresses
interface G0/0
 ip address 10.10.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.10.0.1 255.255.255.252
 no shutdown
# OSPF
router ospf 1
 network 10.10.1.0 0.0.0.255 area 0
 network 10.10.0.0 0.0.0.3 area 0`,
      R2: `
# Addresses
interface G0/0
 ip address 10.10.2.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.10.0.2 255.255.255.252
 no shutdown
# OSPF
router ospf 1
 network 10.10.2.0 0.0.0.255 area 0
 network 10.10.0.0 0.0.0.3 area 0`,
    },
    test: ["`show ip ospf neighbor` on R1 lists R2 with FULL.", "PC1 pings 10.10.2.10."],
    hints: ["OSPF uses the wildcard: 0.0.0.255 for a /24, and 0.0.0.3 for a /30.", "It takes up to 40 seconds before the neighbours are ready."],
    ask: [["Does the number after `router ospf` have to match?", "No, it only counts on that one router. The area number does have to match."], ["What does the `network` line really do?", "It picks the ports whose address fits. OSPF then runs on them and shares their networks."]],
  },
  {
    slug: "ospf-triangle", title: "Three depots in a triangle", topic: "routing", level: 2, minutes: 45,
    client: "The bus company adds a third depot, and lines so that each depot has two ways to the others. When a line is cut, the traffic should find the other way by itself. The PCs should not be bothered with routing messages.",
    needs: ["OSPF area 0 on all three routers", "Ports with PCs are passive", "Pings still work when one line is cut"],
    devices: "R1 2911, R2 2911, R3 2911, S1 2960, S2 2960, S3 2960, PC1 PC, PC2 PC, PC3 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/2 - R3 G0/1", "R2 G0/2 - R3 G0/2", "R1 G0/0 - S1 G0/1", "R2 G0/0 - S2 G0/1", "R3 G0/0 - S3 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1", "PC3 F0 - S3 F0/1"],
    hosts: ["PC1 10.20.1.10/24 10.20.1.1", "PC2 10.20.2.10/24 10.20.2.1", "PC3 10.20.3.10/24 10.20.3.1"],
    config: {
      R1: `
# Addresses
interface G0/0
 ip address 10.20.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.20.12.1 255.255.255.252
 no shutdown
interface G0/2
 ip address 10.20.13.1 255.255.255.252
 no shutdown
# OSPF
router ospf 1
 passive-interface G0/0
 network 10.20.1.0 0.0.0.255 area 0
 network 10.20.12.0 0.0.0.3 area 0
 network 10.20.13.0 0.0.0.3 area 0`,
      R2: `
# Addresses
interface G0/0
 ip address 10.20.2.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.20.12.2 255.255.255.252
 no shutdown
interface G0/2
 ip address 10.20.23.1 255.255.255.252
 no shutdown
# OSPF
router ospf 1
 passive-interface G0/0
 network 10.20.2.0 0.0.0.255 area 0
 network 10.20.12.0 0.0.0.3 area 0
 network 10.20.23.0 0.0.0.3 area 0`,
      R3: `
# Addresses
interface G0/0
 ip address 10.20.3.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.20.13.2 255.255.255.252
 no shutdown
interface G0/2
 ip address 10.20.23.2 255.255.255.252
 no shutdown
# OSPF
router ospf 1
 passive-interface G0/0
 network 10.20.3.0 0.0.0.255 area 0
 network 10.20.13.0 0.0.0.3 area 0
 network 10.20.23.0 0.0.0.3 area 0`,
    },
    test: ["Run `ping -t 10.20.2.10` on PC1 and switch G0/1 of R1 off. The pings stop for a moment and come back. Switch it on again before you save."],
    hints: ["Make only the ports with PCs passive. A passive port between routers never finds a neighbour."],
    ask: [["Does a passive port still share its network?", "Yes. The network is in OSPF, but the port sends and accepts no OSPF messages."], ["Each router has two neighbours. What if you see only one?", "One line has a fault: a port that is off, a wrong address, or a missing network line."]],
  },
  {
    slug: "ospf-router-id", title: "Routers with a clear name", topic: "routing", level: 2, minutes: 35,
    client: "The night shift at a data centre has to read OSPF output fast. The routers show up under random addresses, and after a restart the addresses even change. You give each router a fixed ID that anyone can recognise.",
    needs: ["R1 is 1.1.1.1 and R2 is 2.2.2.2", "Both have a loopback that is shared in OSPF"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 172.20.1.10/24 172.20.1.1", "PC2 172.20.2.10/24 172.20.2.1"],
    config: {
      R1: `
# Addresses
interface loopback 0
 ip address 172.20.255.1 255.255.255.255
interface G0/0
 ip address 172.20.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 172.20.0.1 255.255.255.252
 no shutdown
# OSPF with a fixed ID
router ospf 1
 router-id 1.1.1.1
 network 172.20.1.0 0.0.0.255 area 0
 network 172.20.0.0 0.0.0.3 area 0
 network 172.20.255.1 0.0.0.0 area 0`,
      R2: `
# Addresses
interface loopback 0
 ip address 172.20.255.2 255.255.255.255
interface G0/0
 ip address 172.20.2.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 172.20.0.2 255.255.255.252
 no shutdown
# OSPF with a fixed ID
router ospf 1
 router-id 2.2.2.2
 network 172.20.2.0 0.0.0.255 area 0
 network 172.20.0.0 0.0.0.3 area 0
 network 172.20.255.2 0.0.0.0 area 0`,
    },
    test: ["`show ip ospf neighbor` on R1 shows 2.2.2.2.", "PC1 pings 172.20.255.2."],
    hints: ["If OSPF was running already, the new ID waits until you type `clear ip ospf process`."],
    ask: [["Is 1.1.1.1 an address that you can ping?", "No. The ID only looks like an address. It is a name."], ["Two routers have the same ID by mistake. What happens?", "They never become neighbours, or routes come and go further away. The log mentions a duplicate router ID."]],
  },
  {
    slug: "ospf-cost", title: "Prefer the cheap line", topic: "routing", level: 3, minutes: 45,
    client: "An aid organisation has two lines between its offices: fibre, and a satellite link that is paid by the megabyte. To OSPF both look the same, so it uses both, and the bill was a shock. You make the satellite link look expensive.",
    needs: ["The satellite link on G0/2 has cost 100 on both sides", "Traffic uses the fibre on G0/1", "The satellite takes over when the fibre is cut"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/2 - R2 G0/2", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 10.60.1.10/24 10.60.1.1", "PC2 10.60.2.10/24 10.60.2.1"],
    config: {
      R1: `
# Addresses and cost
interface G0/0
 ip address 10.60.1.1 255.255.255.0
 no shutdown
interface G0/1
 description Fibre
 ip address 10.60.12.1 255.255.255.252
 no shutdown
interface G0/2
 description Satellite, paid by the megabyte
 ip address 10.60.21.1 255.255.255.252
 ip ospf cost 100
 no shutdown
# OSPF
router ospf 1
 network 10.60.0.0 0.0.255.255 area 0`,
      R2: `
# Addresses and cost
interface G0/0
 ip address 10.60.2.1 255.255.255.0
 no shutdown
interface G0/1
 description Fibre
 ip address 10.60.12.2 255.255.255.252
 no shutdown
interface G0/2
 description Satellite, paid by the megabyte
 ip address 10.60.21.2 255.255.255.252
 ip ospf cost 100
 no shutdown
# OSPF
router ospf 1
 network 10.60.0.0 0.0.255.255 area 0`,
    },
    test: ["`show ip route ospf` on R1 lists 10.60.2.0 by G0/1 only."],
    hints: ["One wide `network` line can cover all ports of a router."],
    ask: [["The cost is set on R1 only. What happens?", "Traffic from R1 takes the fibre, but R2 still uses both on the way back. Half the bill stays."], ["What sets the cost if you do not?", "The speed of the port. In the default setting, everything from 100 Mb upwards counts as 1."]],
  },
  {
    slug: "ospf-internet", title: "One exit for the whole company", topic: "routing", level: 3, minutes: 45,
    client: "A chain of gyms has one internet line, at the head office. All the other gyms go through it. Instead of adding a default route by hand at every gym, the head office router tells the others: \"everything else goes to me\".",
    needs: ["R1 has a default route to the provider, 203.0.113.1", "R1 shares it by OSPF", "R2 has no static route"],
    devices: "ISP1 2911, R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["ISP1 G0/1 - R1 G0/2", "R1 G0/1 - R2 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 10.70.1.10/24 10.70.1.1", "PC2 10.70.2.10/24 10.70.2.1"],
    config: {
      ISP1: `
# The provider, with a loopback as the internet
interface loopback 0
 ip address 8.8.8.8 255.255.255.255
interface G0/1
 ip address 203.0.113.1 255.255.255.252
 no shutdown
ip route 10.70.0.0 255.255.0.0 203.0.113.2`,
      R1: `
# Addresses
interface G0/0
 ip address 10.70.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.70.12.1 255.255.255.252
 no shutdown
interface G0/2
 ip address 203.0.113.2 255.255.255.252
 no shutdown
# The way out, shared with the others
ip route 0.0.0.0 0.0.0.0 203.0.113.1
router ospf 1
 network 10.70.0.0 0.0.255.255 area 0
 default-information originate`,
      R2: `
# Addresses
interface G0/0
 ip address 10.70.2.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.70.12.2 255.255.255.252
 no shutdown
# OSPF
router ospf 1
 network 10.70.0.0 0.0.255.255 area 0`,
    },
    test: ["PC2 pings 8.8.8.8.", "`show ip route` on R2 has a line with O*E2."],
    hints: ["R1 only shares the default route if it has one itself."],
    ask: [["Why is the line to the provider not in OSPF?", "The provider is another company. You do not want to swap routes with it, nor show it your network."], ["The line to the provider dies. What does R2 notice?", "R1 loses its default route and stops sharing it, so R2 loses it too."]],
  },
  {
    slug: "ospf-areas", title: "Split a growing network in areas", topic: "routing", level: 3, minutes: 50,
    client: "A railway has so many routers that one flapping line makes all of them recalculate. You split the network in areas. R2 stands on the border: one foot in the centre, area 0, and one in the new area 1.",
    needs: ["R1 and R2 share area 0", "R2 and R3 share area 1", "PC1 in area 0 reaches PC2 in area 1"],
    devices: "R1 2911, R2 2911, R3 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R2 G0/2 - R3 G0/1", "R1 G0/0 - PC1 F0", "R3 G0/0 - PC2 F0"],
    hosts: ["PC1 10.80.1.10/24 10.80.1.1", "PC2 10.81.3.10/24 10.81.3.1"],
    config: {
      R1: `
# Addresses
interface G0/0
 ip address 10.80.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.80.12.1 255.255.255.252
 no shutdown
# Area 0
router ospf 1
 router-id 1.1.1.1
 network 10.80.1.0 0.0.0.255 area 0
 network 10.80.12.0 0.0.0.3 area 0`,
      R2: `
# Addresses
interface G0/1
 ip address 10.80.12.2 255.255.255.252
 no shutdown
interface G0/2
 ip address 10.81.23.1 255.255.255.252
 no shutdown
# On the border of two areas
> R2 is the only bridge between the areas, so everything in area 1 is cut off from the rest.
router ospf 1
 router-id 2.2.2.2
 network 10.80.12.0 0.0.0.3 area 0
 network 10.81.23.0 0.0.0.3 area 1`,
      R3: `
# Addresses
interface G0/0
 ip address 10.81.3.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.81.23.2 255.255.255.252
 no shutdown
# Area 1
router ospf 1
 router-id 3.3.3.3
 network 10.81.3.0 0.0.0.255 area 1
 network 10.81.23.0 0.0.0.3 area 1`,
    },
    test: ["`show ip route` on R1 has a line with O IA for 10.81.3.0.", "PC1 pings 10.81.3.10."],
    hints: ["Both ends of one line must be in the same area. The border runs through a router, not through a cable."],
    ask: [["What does O IA mean?", "Inter area: the route comes from another area."], ["Can area 1 and area 2 be joined directly, without area 0?", "No. All areas have to touch area 0. Traffic between two others passes through it."]],
  },
  {
    slug: "eigrp-start", title: "Take over an EIGRP network", topic: "routing", level: 2, minutes: 40,
    client: "Your company takes over a cheese factory with an all-Cisco network that runs EIGRP. They need one more site before the season starts, and there is no time to change the protocol. You add R3 and set all of them up in the same way.",
    needs: ["EIGRP with number 100 on all three routers", "The networks in 10.90.0.0/16 are shared", "No automatic summary"],
    devices: "R1 2911, R2 2911, R3 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R2 G0/2 - R3 G0/1", "R1 G0/0 - PC1 F0", "R3 G0/0 - PC2 F0"],
    hosts: ["PC1 10.90.1.10/24 10.90.1.1", "PC2 10.90.3.10/24 10.90.3.1"],
    config: {
      R1: `
# Addresses
interface G0/0
 ip address 10.90.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.90.12.1 255.255.255.252
 no shutdown
# EIGRP
router eigrp 100
 network 10.90.0.0 0.0.255.255
 no auto-summary`,
      R2: `
# Addresses
interface G0/1
 ip address 10.90.12.2 255.255.255.252
 no shutdown
interface G0/2
 ip address 10.90.23.1 255.255.255.252
 no shutdown
# EIGRP
router eigrp 100
 network 10.90.0.0 0.0.255.255
 no auto-summary`,
      R3: `
# Addresses
interface G0/0
 ip address 10.90.3.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.90.23.2 255.255.255.252
 no shutdown
# EIGRP
router eigrp 100
 network 10.90.0.0 0.0.255.255
 no auto-summary`,
    },
    test: ["`show ip eigrp neighbors` on R2 lists two routers.", "PC1 pings 10.90.3.10."],
    hints: ["In EIGRP the number has to be the same on all routers. In OSPF it does not matter."],
    ask: [["EIGRP routes are marked with D. Why not E?", "E was taken by an older protocol. D stands for DUAL, the way EIGRP picks its paths."], ["Why do many companies prefer OSPF?", "It works with routers of every brand. EIGRP was Cisco's own for a long time."]],
  },
  {
    slug: "spare-gateway", title: "A gateway that can not die", topic: "routing", level: 3, minutes: 50,
    client: "A hospital ward has two routers, but all PCs point to the first. When it died last winter, somebody had to change the gateway on 80 PCs. You let the two routers share one address: if one falls, the other answers.",
    needs: ["The shared gateway is 10.100.1.1", "R1 leads with priority 110, and takes the lead back after a repair", "R2 is ready to take over"],
    devices: "R1 2911, R2 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R2 G0/0 - S1 G0/2", "R1 G0/1 - R2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 10.100.1.10/24 10.100.1.1", "PC2 10.100.1.11/24 10.100.1.1"],
    config: {
      R1: `
# The router that leads
interface G0/0
 ip address 10.100.1.2 255.255.255.0
 standby 1 ip 10.100.1.1
 standby 1 priority 110
 standby 1 preempt
 no shutdown
# Line between the routers
interface G0/1
 ip address 10.100.0.1 255.255.255.252
 no shutdown`,
      R2: `
# The router that waits
interface G0/0
 ip address 10.100.1.3 255.255.255.0
 standby 1 ip 10.100.1.1
 no shutdown
# Line between the routers
interface G0/1
 ip address 10.100.0.2 255.255.255.252
 no shutdown`,
    },
    test: ["`show standby brief` says Active on R1 and Standby on R2.", "Run `ping -t 10.100.1.1` on PC1 and turn R1 off. The pings return after some seconds. Turn it on again before you save."],
    hints: ["The PCs use the shared address, .1. No router has it as its own.", "The default priority is 100."],
    ask: [["Which MAC address does a PC see for the gateway?", "A virtual one that belongs to the group. So the PC notices nothing when the routers change places."], ["What is still a single point of failure here?", "The switch S1. When it dies, two routers are no help."]],
  },
  {
    slug: "two-gateways-two-vlans", title: "Both routers earn their keep", topic: "routing", level: 3, minutes: 60,
    client: "The hospital liked the shared gateway, but one router now sits idle and costs money. There are two VLANs. You let R1 lead for one and R2 for the other, each the backup of its partner.",
    needs: ["VLAN 10: gateway 10.101.10.1, R1 leads", "VLAN 20: gateway 10.101.20.1, R2 leads", "Priority 110 and preempt for each leader"],
    devices: "R1 2911, R2 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R2 G0/0 - S1 G0/2", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 10.101.10.10/24 10.101.10.1", "PC2 10.101.20.10/24 10.101.20.1"],
    config: {
      S1: `
# VLANs, ports and trunks
vlan 10
 name WARDS
vlan 20
 name OFFICE
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
interface range G0/1-2
 switchport mode trunk`,
      R1: `
# R1 leads for VLAN 10
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.101.10.2 255.255.255.0
 standby 10 ip 10.101.10.1
 standby 10 priority 110
 standby 10 preempt
interface G0/0.20
 encapsulation dot1q 20
 ip address 10.101.20.2 255.255.255.0
 standby 20 ip 10.101.20.1`,
      R2: `
# R2 leads for VLAN 20
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.101.10.3 255.255.255.0
 standby 10 ip 10.101.10.1
interface G0/0.20
 encapsulation dot1q 20
 ip address 10.101.20.3 255.255.255.0
 standby 20 ip 10.101.20.1
 standby 20 priority 110
 standby 20 preempt`,
    },
    test: ["`show standby brief` on R1: Active for 10 and Standby for 20.", "PC1 pings 10.101.20.10."],
    hints: ["Use the VLAN number as the group number. It is not required, but it is easier to read."],
    ask: [["R1 dies. What does R2 do?", "It leads for both VLANs until R1 is back. It has to be strong enough for the load of both."], ["R1 leads for VLAN 10, but S1 sends VLAN 10 the long way round to it. What is wrong?", "The root of spanning tree is elsewhere. The root and the leading router should be on the same side."]],
  },
  {
    slug: "ipv6-routes", title: "IPv6 between two offices", topic: "routing", level: 2, minutes: 40,
    client: "A game studio already runs IPv6 inside its two offices. Now the offices should reach each other by IPv6 too. There are only two sites, so static routes are enough.",
    needs: ["Office A is 2001:db8:a::/64, office B is 2001:db8:b::/64", "The line is 2001:db8:ff::/64", "Each router has a route to the other office"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: [],
    config: {
      R1: `
# IPv6 on, and addresses
ipv6 unicast-routing
interface G0/0
 ipv6 address 2001:db8:a::1/64
 no shutdown
interface G0/1
 ipv6 address 2001:db8:ff::1/64
 no shutdown
# The way to office B
ipv6 route 2001:db8:b::/64 2001:db8:ff::2`,
      R2: `
# IPv6 on, and addresses
ipv6 unicast-routing
interface G0/0
 ipv6 address 2001:db8:b::1/64
 no shutdown
interface G0/1
 ipv6 address 2001:db8:ff::2/64
 no shutdown
# The way to office A
ipv6 route 2001:db8:a::/64 2001:db8:ff::1`,
    },
    test: ["Set both PCs to Automatic under IPv6 Configuration.", "PC1 pings the address that PC2 shows, which begins with 2001:DB8:B."],
    hints: ["`show ipv6 interface brief` lists all addresses.", "The PCs' own IPv6 addresses are not marked. Test them with a ping."],
    ask: [["Why a /64 on a line with two ends?", "It is the standard size, and there is no lack of addresses. A /127 is also used."], ["Do the IPv4 routes help IPv6 traffic?", "No. The two have separate routing tables, so each needs its own routes."]],
  },
  {
    slug: "dual-stack", title: "Old and new side by side", topic: "routing", level: 3, minutes: 50,
    client: "A library moves to IPv6, but its old catalogue only speaks IPv4. Nobody wants a big switch-over day. Both run side by side: each router port gets one address of each kind, and there are routes for both.",
    needs: ["Every port has an IPv4 and an IPv6 address", "Both kinds of traffic get through between the two buildings"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 192.168.61.10/24 192.168.61.1", "PC2 192.168.62.10/24 192.168.62.1"],
    config: {
      R1: `
# Both kinds of address
ipv6 unicast-routing
interface G0/0
 ip address 192.168.61.1 255.255.255.0
 ipv6 address 2001:db8:61::1/64
 no shutdown
interface G0/1
 ip address 10.61.0.1 255.255.255.252
 ipv6 address 2001:db8:612::1/64
 no shutdown
# Both kinds of route
ip route 192.168.62.0 255.255.255.0 10.61.0.2
ipv6 route 2001:db8:62::/64 2001:db8:612::2`,
      R2: `
# Both kinds of address
ipv6 unicast-routing
interface G0/0
 ip address 192.168.62.1 255.255.255.0
 ipv6 address 2001:db8:62::1/64
 no shutdown
interface G0/1
 ip address 10.61.0.2 255.255.255.252
 ipv6 address 2001:db8:612::2/64
 no shutdown
# Both kinds of route
ip route 192.168.61.0 255.255.255.0 10.61.0.1
ipv6 route 2001:db8:61::/64 2001:db8:612::1`,
    },
    test: ["PC1 pings 192.168.62.10.", "Set both PCs to Automatic for IPv6, and ping the IPv6 address of PC2."],
    hints: ["Finish and test IPv4 first. Then add IPv6."],
    ask: [["A page has both kinds of address. Which one does a PC use?", "Most try IPv6 first and fall back to IPv4."], ["IPv4 works and IPv6 does not. Can the cable be bad?", "No, both use the same one. Look at the IPv6 addresses, the routes, and `ipv6 unicast-routing`."]],
  },
  {
    slug: "gre-tunnel", title: "A tunnel through the internet", topic: "routing", level: 3, minutes: 55,
    client: "A clothing brand has two shops, each with a cheap internet line. A private line costs too much. You build a tunnel: the two routers act as if a cable ran between them, although every packet travels over the internet. Encryption comes later.",
    needs: ["Tunnel 0 is 10.200.0.0/30", "The shops reach each other through the tunnel", "The provider knows nothing of the private networks"],
    devices: "R1 2911, ISP1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - ISP1 G0/0", "ISP1 G0/1 - R2 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 192.168.101.10/24 192.168.101.1", "PC2 192.168.102.10/24 192.168.102.1"],
    config: {
      ISP1: `
# The provider
interface G0/0
 ip address 203.0.113.1 255.255.255.252
 no shutdown
interface G0/1
 ip address 198.51.100.1 255.255.255.252
 no shutdown`,
      R1: `
# Addresses and the way out
interface G0/0
 ip address 192.168.101.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 203.0.113.2 255.255.255.252
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
# The tunnel
interface tunnel 0
 ip address 10.200.0.1 255.255.255.252
 tunnel source G0/1
 tunnel destination 198.51.100.2
# Private traffic goes in the tunnel
ip route 192.168.102.0 255.255.255.0 10.200.0.2`,
      R2: `
# Addresses and the way out
interface G0/0
 ip address 192.168.102.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 198.51.100.2 255.255.255.252
 no shutdown
ip route 0.0.0.0 0.0.0.0 198.51.100.1
# The tunnel
interface tunnel 0
 ip address 10.200.0.2 255.255.255.252
 tunnel source G0/1
 tunnel destination 203.0.113.2
# Private traffic goes in the tunnel
ip route 192.168.101.0 255.255.255.0 10.200.0.1`,
    },
    test: ["R1 pings 198.51.100.2 first, as the tunnel needs that.", "PC1: `tracert 192.168.102.10` shows 10.200.0.2 and no trace of the provider."],
    hints: ["The destination is the public address of the other router. The private route points to the far end of the tunnel."],
    ask: [["Is this tunnel a VPN?", "It is private in its addresses but not secret. The provider could read everything. IPsec adds the encryption."], ["The tunnel is up but nothing gets through. Where do you look?", "At the routes for the private networks on both sides, and whether the two routers reach each other's public address."]],
  },
  {
    slug: "designated-router", title: "Who speaks for the group", topic: "routing", level: 3, minutes: 45,
    client: "A stock exchange has three routers on one switch. OSPF picks one of them to speak for all, and by chance it took the weakest. You make the strongest, R1, the speaker, and make sure that R3 never becomes one.",
    needs: ["R1 has OSPF priority 200 and R2 has 100", "R3 has priority 0, so it never leads", "All three share area 0"],
    devices: "R1 2911, R2 2911, R3 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R2 G0/0 - S1 G0/2", "R3 G0/0 - S1 F0/1", "R1 G0/1 - PC1 F0", "R3 G0/1 - PC2 F0"],
    hosts: ["PC1 10.111.1.10/24 10.111.1.1", "PC2 10.111.3.10/24 10.111.3.1"],
    config: {
      R1: `
# The strong one
interface G0/0
 ip address 10.111.0.1 255.255.255.0
 ip ospf priority 200
 no shutdown
interface G0/1
 ip address 10.111.1.1 255.255.255.0
 no shutdown
router ospf 1
 router-id 1.1.1.1
 network 10.111.0.0 0.0.255.255 area 0`,
      R2: `
# The second one
interface G0/0
 ip address 10.111.0.2 255.255.255.0
 ip ospf priority 100
 no shutdown
router ospf 1
 router-id 2.2.2.2
 network 10.111.0.0 0.0.255.255 area 0`,
      R3: `
# The weak one
interface G0/0
 ip address 10.111.0.3 255.255.255.0
 ip ospf priority 0
 no shutdown
interface G0/1
 ip address 10.111.3.1 255.255.255.0
 no shutdown
router ospf 1
 router-id 3.3.3.3
 network 10.111.0.0 0.0.255.255 area 0`,
    },
    test: ["`show ip ospf neighbor` on R3: R1 is DR and R2 is BDR.", "PC1 pings 10.111.3.10."],
    hints: ["The election is not held again when a better router arrives. Type `clear ip ospf process` on all three, or restart them."],
    ask: [["What does the designated router do?", "It collects the news and passes it on. Without it, each router would have to talk to every other."], ["Is there one on a line between two routers?", "On an Ethernet line, yes, by default. It is not useful there, so people often switch it off."]],
  },
];
