import type { Job } from "../types.ts";

export const basics: Job[] = [
  {
    slug: "front-desk", title: "Two PCs at the front desk", topic: "basics", level: 1, minutes: 10,
    client: "Maya runs a small dental clinic. The front desk has two PCs that need to share a folder with the day's bookings, and there is one unused switch in the cupboard. There is no internet yet. She wants the two PCs talking before patients arrive at nine.",
    needs: ["Both PCs plugged in to one switch", "Fixed addresses in 192.168.10.0/24", "The two PCs can ping each other"],
    devices: "S1 2960, PC1 PC, PC2 PC",
    links: ["PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.10.11/24", "PC2 192.168.10.12/24"],
    test: ["On PC1, open the Command Prompt and type `ping 192.168.10.12`. Expect 4 replies."],
    hints: ["Use copper straight-through cables, or the lightning icon that picks one for you.", "The lights on the switch start orange. Wait about 30 seconds for green."],
    ask: [["Why is there no default gateway here?", "A gateway is only for reaching other networks. These two PCs are in the same one."], ["The switch has no address. How can it still work?", "It moves frames by MAC address. It only needs an IP address if you want to manage it from afar."]],
  },
  {
    slug: "name-the-switch", title: "The switch with no name", topic: "basics", level: 1, minutes: 15,
    client: "A print shop bought three identical switches, and all of them say \"Switch\" at the prompt. Last week somebody changed the wrong one and the shop lost an hour of work. You start with the switch in the print room: give it a name, a warning message and labels on the ports.",
    needs: ["The switch is called PRINT-SW1", "People who log in see a warning", "Ports F0/1 and F0/2 say what is connected"],
    devices: "PRINT-SW1 2960, PC1 PC, PRN1 Printer",
    links: ["PC1 F0 - PRINT-SW1 F0/1", "PRN1 F0 - PRINT-SW1 F0/2"],
    hosts: ["PC1 192.168.20.10/24", "PRN1 192.168.20.50/24"],
    config: { "PRINT-SW1": `
# Give it a name
hostname PRINT-SW1
no ip domain-lookup
# Add a warning
banner motd #Print shop staff only. Access is logged.#
# Label the ports
interface F0/1
 description Design PC
interface F0/2
 description Main printer` },
    test: ["On PC1: `ping 192.168.20.50`. The printer answers.", "On the switch: `show interfaces status` shows both labels."],
    hints: ["The name in the drawing and the hostname are two different things. Set both.", "The # marks where the banner starts and ends. It is not part of the text."],
    ask: [["What does `no ip domain-lookup` save you from?", "Without it, the device treats a typing error as a name and tries to look it up, which freezes the prompt."], ["Why should a banner never say \"Welcome\"?", "It can be read as an invitation. A warning makes it clear that access is private."]],
  },
  {
    slug: "first-gateway", title: "The first way out", topic: "basics", level: 1, minutes: 20,
    client: "A travel agency has two PCs on a switch. A new router has arrived, which will connect them to the internet next month. Your job today is to make the router the gateway for the office, so that the provider only has to plug in later.",
    needs: ["R1 has the first address of 192.168.30.0/24", "Both PCs use R1 as their gateway"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.30.11/24 192.168.30.1", "PC2 192.168.30.12/24 192.168.30.1"],
    config: { R1: `
# Name the router
hostname R1
# Make it the gateway
interface G0/0
 description Office LAN
 ip address 192.168.30.1 255.255.255.0
 no shutdown` },
    test: ["On PC1: `ping 192.168.30.1`. The router answers.", "On R1: `show ip interface brief` shows G0/0 as up and up."],
    hints: ["Router ports are off until you type `no shutdown`. Switch ports are on from the start."],
    ask: [["The PCs can ping each other even with the router off. Why?", "They are in the same network, so the switch is enough. The router is only for going somewhere else."], ["Does the gateway have to be .1?", "No, any free address works. Most people use the first or the last, so that it is easy to remember."]],
  },
  {
    slug: "shop-and-stock", title: "Shop floor and stock room", topic: "basics", level: 1, minutes: 25,
    client: "A bike shop has a sales area and a stock room, each with its own switch. The owner wants them in separate networks, so that a problem in one does not stop the other. The sales team still has to open the stock list that is on a PC in the stock room.",
    needs: ["Sales is 10.1.1.0/24 and stock is 10.1.2.0/24", "R1 joins the two", "A PC in sales can reach a PC in stock"],
    devices: "R1 2911, S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1"],
    hosts: ["PC1 10.1.1.10/24 10.1.1.1", "PC2 10.1.2.10/24 10.1.2.1"],
    config: { R1: `
# Gateway for sales
interface G0/0
 description Sales
 ip address 10.1.1.1 255.255.255.0
 no shutdown
# Gateway for stock
interface G0/1
 description Stock room
 ip address 10.1.2.1 255.255.255.0
 no shutdown` },
    test: ["On PC1: `ping 10.1.2.10`. The first try may lose one packet, and that is normal.", "On PC1: `tracert 10.1.2.10` shows two steps."],
    hints: ["Each network has its own gateway: the router port that is in the same network."],
    ask: [["Why did R1 need no routes?", "It knows every network that is plugged in to it. `show ip route` lists them with a C."], ["PC2 has no gateway set. PC1 pings it. What happens?", "The request arrives, but the reply has no way out of PC2's network. The ping fails although the fault is at the far end."]],
  },
  {
    slug: "price-list", title: "The price list on a server", topic: "basics", level: 1, minutes: 20,
    client: "A hardware store prints new price lists every week and throws the old ones away. The manager wants one web page inside the shop that both tills can open. You set up a small server with a fixed address and switch its web service on.",
    needs: ["SRV1 has a fixed address and a web page", "Both tills can open the page"],
    devices: "S1 2960, SRV1 Server, PC1 PC, PC2 PC",
    links: ["SRV1 F0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["SRV1 192.168.40.5/24", "PC1 192.168.40.11/24", "PC2 192.168.40.12/24"],
    services: { SRV1: ["http"] },
    test: ["On PC1, open the Web Browser and go to `http://192.168.40.5`. The page opens."],
    hints: ["The server's address is under Desktop, IP Configuration. The web page is under Services, HTTP."],
    ask: [["Why should a server have a fixed address?", "Everyone has to know where to find it. If it moved, every bookmark would break."], ["The ping works but the page does not open. Where do you look?", "At the web service. A ping only proves that the network is fine up to the server."]],
  },
  {
    slug: "two-floors", title: "One office, two floors", topic: "basics", level: 1, minutes: 20,
    client: "A law firm has grown on to a second floor. The first floor has a switch, and the new one has its own. A cable between the floors is already in the wall. Everyone should be in one network, so that the shared printer upstairs works for all.",
    needs: ["The two switches joined by their fast ports", "Everyone is in 172.16.5.0/24", "The PC downstairs reaches the printer upstairs"],
    devices: "S1 2960, S2 2960, PC1 PC, PC2 PC, PRN1 Printer",
    links: ["S1 G0/1 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1", "PRN1 F0 - S2 F0/10"],
    hosts: ["PC1 172.16.5.11/24", "PC2 172.16.5.12/24", "PRN1 172.16.5.200/24"],
    config: {
      S1: `
# Name it and label the uplink
hostname S1
interface G0/1
 description To floor 2`,
      S2: `
# Name it and label the uplink
hostname S2
interface G0/1
 description To floor 1
interface F0/10
 description Shared printer`,
    },
    test: ["On PC1: `ping 172.16.5.200`.", "On S1: `show mac address-table` lists the devices upstairs behind G0/1."],
    hints: ["Between two switches people used a crossover cable. New switches sort it out by themselves, but in Packet Tracer choose the crossover."],
    ask: [["Why use the G ports for the cable between the floors?", "All traffic between the floors goes over that one cable, so it gets the fastest port."], ["What if someone adds a second cable between the switches?", "It makes a loop. Spanning tree notices, and blocks one of the two until it is needed."]],
  },
  {
    slug: "clinic-quarters", title: "One network, four departments", topic: "basics", level: 2, minutes: 30,
    client: "A health centre was given one network, 192.168.50.0/24, and told to split it. Reception and the lab each need their own part with room for 60 devices, and two parts are kept for later. You cut the network into four equal pieces and set up the first two.",
    needs: ["Four networks of the same size, with a /26 mask", "Reception is the first piece, the lab the second", "R1 has the first address of each piece"],
    devices: "R1 2911, S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1"],
    hosts: ["PC1 192.168.50.10/26 192.168.50.1", "PC2 192.168.50.70/26 192.168.50.65"],
    config: { R1: `
# Reception: 192.168.50.0/26
interface G0/0
 description Reception
 ip address 192.168.50.1 255.255.255.192
 no shutdown
# Lab: 192.168.50.64/26
interface G0/1
 description Lab
 ip address 192.168.50.65 255.255.255.192
 no shutdown` },
    test: ["On PC1: `ping 192.168.50.70`."],
    hints: ["A /26 has 64 addresses, so the pieces start at 0, 64, 128 and 192.", "If R1 says that addresses overlap, one of the masks is still 255.255.255.0."],
    ask: [["How many devices fit in one piece?", "62. Of the 64 addresses, the first names the network and the last is the broadcast."], ["PC2 keeps the mask 255.255.255.0. What goes wrong?", "It thinks that reception is on its own cable, so it never asks the gateway. Pings to PC1 fail."]],
  },
  {
    slug: "two-routers", title: "A line between two buildings", topic: "basics", level: 2, minutes: 25,
    client: "A college rents a building across the road. Each side has its own router, and a leased line joins them. Before anyone sets up routing, the line itself has to work. The network team wants no addresses wasted on it.",
    needs: ["The line uses 10.255.0.0/30", "Both ends are on and labelled", "R1 can ping R2"],
    devices: "R1 2911, R2 2911",
    links: ["R1 G0/2 - R2 G0/2"],
    hosts: [],
    config: {
      R1: `
# Set up this end
hostname R1
interface G0/2
 description Line to building B
 ip address 10.255.0.1 255.255.255.252
 no shutdown`,
      R2: `
# Set up the far end
hostname R2
interface G0/2
 description Line to building A
 ip address 10.255.0.2 255.255.255.252
 no shutdown`,
    },
    test: ["On R1: `ping 10.255.0.2`. Expect !!!! or .!!!!"],
    hints: ["The mask for a /30 is 255.255.255.252.", "Join two routers with a crossover cable."],
    ask: [["Why a /30?", "It has two usable addresses, and a line has two ends. Nothing is wasted."], ["The port says \"up, line protocol is down\". What do you check?", "The far end: is it plugged in, and is it switched on with `no shutdown`?"]],
  },
  {
    slug: "manage-from-desk", title: "Manage the switch from your desk", topic: "basics", level: 2, minutes: 25,
    client: "The switch of an estate agent hangs above the ceiling, and each change means a ladder. The office manager asks if you can log in from the desk. This is an old site where Telnet is still allowed inside the office. A later activity does it safely with SSH.",
    needs: ["S1 has the address 192.168.60.2", "It can be reached from other networks too", "A password is asked for at login"],
    devices: "R1 2911, S1 2960, PC1 PC",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1"],
    hosts: ["PC1 192.168.60.10/24 192.168.60.1"],
    config: {
      R1: `
# Gateway for the office
interface G0/0
 ip address 192.168.60.1 255.255.255.0
 no shutdown`,
      S1: `
# Give the switch an address
hostname S1
interface vlan 1
 ip address 192.168.60.2 255.255.255.0
 no shutdown
ip default-gateway 192.168.60.1
# Protect admin mode
enable secret Ladder-Free-1
# Allow remote login
line vty 0 15
 password Desk-Login-1
 login`,
    },
    test: ["On PC1: `telnet 192.168.60.2`, then type the password and `enable`."],
    hints: ["The address of a switch goes on a VLAN interface, not on a port.", "VLAN 1 is off until you type `no shutdown`."],
    ask: [["What does the switch need its own gateway for?", "To answer someone who comes from another network. PCs behind it use their own gateway."], ["What is wrong with Telnet?", "It sends everything as plain text, the password too. Anyone on the path can read it."]],
  },
  {
    slug: "three-teams", title: "Three teams, one router", topic: "basics", level: 2, minutes: 30,
    client: "A design studio has three teams in three rooms: web, print and film. The film team moves huge files and slows everyone down. The studio wants each team in its own network, with one router in the middle.",
    needs: ["Web is 10.20.1.0/24, print is 10.20.2.0/24, film is 10.20.3.0/24", "Every team can reach the others"],
    devices: "R1 2911, S1 2960, S2 2960, S3 2960, PC1 PC, PC2 PC, PC3 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - S2 G0/1", "R1 G0/2 - S3 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1", "PC3 F0 - S3 F0/1"],
    hosts: ["PC1 10.20.1.10/24 10.20.1.1", "PC2 10.20.2.10/24 10.20.2.1", "PC3 10.20.3.10/24 10.20.3.1"],
    config: { R1: `
# Web team
interface G0/0
 description Web
 ip address 10.20.1.1 255.255.255.0
 no shutdown
# Print team
interface G0/1
 description Print
 ip address 10.20.2.1 255.255.255.0
 no shutdown
# Film team
interface G0/2
 description Film
 ip address 10.20.3.1 255.255.255.0
 no shutdown` },
    test: ["From PC1, ping 10.20.2.10 and 10.20.3.10."],
    hints: ["Do one team at a time and test it before the next."],
    ask: [["The film team copies files inside its own room. Does the web team notice?", "No. That traffic stays on the film switch and never reaches the router."], ["A fourth team arrives and the router has no port left. What then?", "Use VLANs: one cable to the router can carry many networks. The VLAN activities show how."]],
  },
  {
    slug: "right-size", title: "Cut the address plan to size", topic: "basics", level: 3, minutes: 40,
    client: "A hotel has 172.20.0.0/24 and three groups of very different size: 100 guest devices, 50 for staff and 10 door controllers. Four equal pieces would not fit the guests. You give each group a piece of the right size, the largest first.",
    needs: ["Guests get a /25, staff a /26 and doors a /28", "The pieces follow each other with no overlap", "R1 has the first address of each"],
    devices: "R1 2911, S1 2960, S2 2960, S3 2960, PC1 PC, PC2 PC, PC3 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - S2 G0/1", "R1 G0/2 - S3 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1", "PC3 F0 - S3 F0/1"],
    hosts: ["PC1 172.20.0.10/25 172.20.0.1", "PC2 172.20.0.140/26 172.20.0.129", "PC3 172.20.0.200/28 172.20.0.193"],
    config: { R1: `
# Guests: 172.20.0.0/25
interface G0/0
 description Guests
 ip address 172.20.0.1 255.255.255.128
 no shutdown
# Staff: 172.20.0.128/26
interface G0/1
 description Staff
 ip address 172.20.0.129 255.255.255.192
 no shutdown
# Doors: 172.20.0.192/28
interface G0/2
 description Doors
 ip address 172.20.0.193 255.255.255.240
 no shutdown` },
    test: ["From PC1, ping 172.20.0.140 and 172.20.0.200."],
    hints: ["Sizes: /25 is 128 addresses, /26 is 64 and /28 is 16.", "Starting with the largest keeps every piece on a clean boundary."],
    ask: [["Which addresses are still free?", "172.20.0.208 to 172.20.0.255, which is 48 addresses."], ["Why not start with the doors?", "A /25 can only start at 0 or 128. With the doors first, half of the space would be spoilt for the guests."]],
  },
  {
    slug: "fixed-speed", title: "The slow old cutter", topic: "basics", level: 2, minutes: 20,
    client: "A sign maker has a laser cutter with an old network card. It speaks 100 Mb full duplex and can not negotiate, so the switch guesses wrong and jobs stop halfway. The manual says to fix the speed and duplex on the switch port too.",
    needs: ["Port F0/5 is fixed at 100 and full", "The port says what it is for"],
    devices: "S1 2960, PC1 PC, PC2 PC",
    links: ["PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/5"],
    hosts: ["PC1 192.168.70.10/24", "PC2 192.168.70.20/24"],
    config: { S1: `
# Fix the port of the cutter
interface F0/5
 description Laser cutter, fixed speed
 speed 100
 duplex full` },
    test: ["On S1: `show interfaces F0/5` says Full-duplex, 100Mb/s.", "On PC1: `ping 192.168.70.20`."],
    hints: ["PC2 stands in for the cutter. In its Config tab, set FastEthernet0 to 100 Mbps and full duplex as well."],
    ask: [["What is a duplex mismatch?", "One side sends and listens at once, and the other side takes turns. They collide, and it gets worse the busier the link is."], ["Why does a ping not find it?", "Four small packets hardly ever collide. A large file shows it at once."]],
  },
  {
    slug: "first-ipv6", title: "The first IPv6 network", topic: "basics", level: 2, minutes: 25,
    client: "A software company tests its app for customers who only have IPv6. The test bench has no IPv6 network yet. You turn it on at the router, and the PCs should then set up their own addresses, with nobody typing anything.",
    needs: ["R1 routes IPv6", "The network is 2001:db8:10:1::/64", "The PCs get an address by themselves"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: [],
    config: { R1: `
# Turn on IPv6 routing
ipv6 unicast-routing
# Set up the port
interface G0/0
 ipv6 address 2001:db8:10:1::1/64
 no shutdown` },
    test: ["On PC1, under IPv6 Configuration, choose Automatic. An address with 2001:DB8:10:1 appears.", "On PC1: `ping 2001:db8:10:1::1`."],
    hints: ["Without `ipv6 unicast-routing` the PCs wait forever.", "The PCs' IPv6 addresses are not marked. Test them with a ping."],
    ask: [["Where does the second half of the PC's address come from?", "The PC makes it up itself, often from its MAC address."], ["What is an address that begins with FE80?", "A link-local address. Every IPv6 port has one, and it only works on its own cable."]],
  },
  {
    slug: "always-there", title: "An address that never goes down", topic: "basics", level: 2, minutes: 25,
    client: "A monitoring company watches the routers of its customers. When one port goes down, the whole router looks dead on the screen, even if it is still running. Your team lead wants every router to have an address that does not depend on any cable.",
    needs: ["R1 has a loopback with 10.99.0.1/32", "R1 has the LAN address 192.168.80.1", "The PC can ping both"],
    devices: "R1 2911, S1 2960, PC1 PC",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1"],
    hosts: ["PC1 192.168.80.10/24 192.168.80.1"],
    config: { R1: `
# Add the loopback
hostname R1
interface loopback 0
 description Management address
 ip address 10.99.0.1 255.255.255.255
# Set up the LAN
interface G0/0
 ip address 192.168.80.1 255.255.255.0
 no shutdown` },
    test: ["On PC1: `ping 10.99.0.1`."],
    hints: ["A loopback is on as soon as you make it. It needs no cable and no `no shutdown`."],
    ask: [["What does a /32 mask mean?", "One single address. A loopback has no neighbours, so it needs no more."], ["Why do routing protocols like loopbacks?", "They stay up as long as the router does, so the router keeps the same identity."]],
  },
  {
    slug: "pop-up-shop", title: "The pop-up shop", topic: "basics", level: 2, minutes: 35,
    client: "A fashion brand opens a shop for one month. It needs two tills, a printer and a small server in one network, and a back office laptop in another, so that visitors at the tills can not see it by accident. Everything has to be labelled, as another team takes it down again.",
    needs: ["Tills are in 10.30.1.0/24, the office in 10.30.2.0/24", "The server shows a web page", "Every used port on R1 has a label"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, PRN1 Printer, SRV1 Server, LAP1 Laptop",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2", "PRN1 F0 - S1 F0/3", "SRV1 F0 - S1 F0/4", "R1 G0/1 - LAP1 F0"],
    hosts: ["PC1 10.30.1.11/24 10.30.1.1", "PC2 10.30.1.12/24 10.30.1.1", "PRN1 10.30.1.50/24 10.30.1.1", "SRV1 10.30.1.5/24 10.30.1.1", "LAP1 10.30.2.10/24 10.30.2.1"],
    config: { R1: `
# Network of the tills
hostname R1
interface G0/0
 description Tills
 ip address 10.30.1.1 255.255.255.0
 no shutdown
# Network of the office
interface G0/1
 description Back office
 ip address 10.30.2.1 255.255.255.0
 no shutdown` },
    services: { SRV1: ["http"] },
    test: ["On LAP1, open `http://10.30.1.5` in the Web Browser.", "On PC1: `ping 10.30.1.50`."],
    hints: ["The laptop goes straight in to the router. Use a crossover cable for that."],
    ask: [["Can the tills still reach the office laptop?", "Yes. The router passes traffic both ways. To stop it you need an access list."], ["The printer has a gateway too. When does it use it?", "When it answers someone in the other network, such as the laptop."]],
  },
];
