import type { Job } from "../types.ts";

export const vlans: Job[] = [
  {
    slug: "first-vlans", title: "Sales and accounts on one switch", topic: "vlans", level: 1, minutes: 20,
    client: "A furniture company has one switch for everyone. The accountant noticed that a sales laptop could see the payroll PC. There is no money for a second switch. You split the one they have in to two networks that can not see each other.",
    needs: ["VLAN 10 is SALES, on F0/1 to F0/10", "VLAN 20 is ACCOUNTS, on F0/11 to F0/20", "The two can not reach each other"],
    devices: "S1 2960, PC1 PC, PC2 PC, PC3 PC, PC4 PC",
    links: ["PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2", "PC3 F0 - S1 F0/11", "PC4 F0 - S1 F0/12"],
    hosts: ["PC1 192.168.10.11/24", "PC2 192.168.10.12/24", "PC3 192.168.20.11/24", "PC4 192.168.20.12/24"],
    config: { S1: `
# Make the VLANs
vlan 10
 name SALES
vlan 20
 name ACCOUNTS
# Ports for sales
interface range F0/1-10
 switchport mode access
 switchport access vlan 10
# Ports for accounts
interface range F0/11-20
 switchport mode access
 switchport access vlan 20` },
    test: ["PC1 can ping 192.168.10.12.", "PC1 can not ping 192.168.20.11. Here a failed ping is the right result."],
    hints: ["`show vlan brief` lists the ports in each VLAN."],
    ask: [["Give PC3 the address 192.168.10.50. Can PC1 reach it now?", "No. The address fits, but the switch never passes a frame from one VLAN to another."], ["In which VLAN are F0/21 to F0/24?", "In VLAN 1, where every port starts."]],
  },
  {
    slug: "vlans-two-floors", title: "The same teams on two floors", topic: "vlans", level: 2, minutes: 30,
    client: "An insurance office has sales and accounts on both floors, with a switch on each. Someone suggested one cable per team between the floors. You do it with one cable that carries both VLANs: a trunk.",
    needs: ["VLAN 10 and 20 exist on both switches", "One trunk on G0/1", "Each team reaches its own people on the other floor"],
    devices: "S1 2960, S2 2960, PC1 PC, PC2 PC, PC3 PC, PC4 PC",
    links: ["S1 G0/1 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/11", "PC3 F0 - S2 F0/1", "PC4 F0 - S2 F0/11"],
    hosts: ["PC1 192.168.10.11/24", "PC2 192.168.20.11/24", "PC3 192.168.10.12/24", "PC4 192.168.20.12/24"],
    config: {
      S1: `
# Make the VLANs
vlan 10
 name SALES
vlan 20
 name ACCOUNTS
# Desk ports
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/11
 switchport mode access
 switchport access vlan 20
# Trunk to floor 2
interface G0/1
 switchport mode trunk`,
      S2: `
# Make the same VLANs
vlan 10
 name SALES
vlan 20
 name ACCOUNTS
# Desk ports
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/11
 switchport mode access
 switchport access vlan 20
# Trunk to floor 1
interface G0/1
 switchport mode trunk`,
    },
    test: ["PC1 pings 192.168.10.12, and PC2 pings 192.168.20.12.", "`show interfaces trunk` lists G0/1 with VLANs 1, 10 and 20."],
    hints: ["Make the VLANs on both switches. A switch drops traffic for a VLAN that it does not know."],
    ask: [["How does S2 know which VLAN a frame belongs to?", "S1 adds a tag with the VLAN number before it sends the frame over the trunk. S2 reads it and takes it off."], ["What travels without a tag?", "The native VLAN, which is VLAN 1 unless you change it."]],
  },
  {
    slug: "native-vlan", title: "Tidy up the trunk", topic: "vlans", level: 2, minutes: 30,
    client: "A security check at a bank branch found that the trunk between two switches uses VLAN 1 for untagged traffic, as it came out of the box. The report asks for an unused VLAN as the native one, and for no trunk negotiation.",
    needs: ["VLAN 99 is NATIVE and holds no devices", "Both ends of the trunk use 99 as native", "The ports do not negotiate"],
    devices: "S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["S1 G0/1 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1"],
    hosts: ["PC1 192.168.10.11/24", "PC2 192.168.10.12/24"],
    config: {
      S1: `
# VLANs
vlan 10
 name OFFICE
vlan 99
 name NATIVE
interface F0/1
 switchport mode access
 switchport access vlan 10
# A safer trunk
interface G0/1
 switchport mode trunk
 switchport trunk native vlan 99
 switchport nonegotiate`,
      S2: `
# VLANs
vlan 10
 name OFFICE
vlan 99
 name NATIVE
interface F0/1
 switchport mode access
 switchport access vlan 10
# A safer trunk
interface G0/1
 switchport mode trunk
 switchport trunk native vlan 99
 switchport nonegotiate`,
    },
    test: ["PC1 pings 192.168.10.12.", "`show interfaces trunk` shows native VLAN 99 on both switches."],
    hints: ["After you change the first end, warnings about a mismatch appear until you change the second. That is expected."],
    ask: [["What is a VLAN hopping attack?", "An attacker in the native VLAN sends a frame with two tags. The first switch takes one off and the next delivers it to another VLAN. An empty native VLAN stops it."], ["Does `nonegotiate` turn the trunk off?", "No. It is a trunk because of `mode trunk`. It just stops asking the other side about it."]],
  },
  {
    slug: "only-what-is-needed", title: "Only the VLANs that belong there", topic: "vlans", level: 2, minutes: 30,
    client: "A hospital has a camera VLAN that must not leave the main building. The switch in the annex carries it anyway, since a trunk carries every VLAN unless told otherwise. You list the two VLANs that the annex needs, and no more.",
    needs: ["The trunk carries VLANs 10 and 20 only", "The camera VLAN 30 stays on S1"],
    devices: "S1 2960, S2 2960, PC1 PC, PC2 PC, PC3 PC, PC4 PC, PC5 PC",
    links: ["S1 G0/1 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2", "PC3 F0 - S1 F0/3", "PC4 F0 - S2 F0/1", "PC5 F0 - S2 F0/2"],
    hosts: ["PC1 10.1.10.11/24", "PC2 10.1.20.11/24", "PC3 10.1.30.11/24", "PC4 10.1.10.12/24", "PC5 10.1.20.12/24"],
    config: {
      S1: `
# VLANs
vlan 10
 name NURSES
vlan 20
 name DOCTORS
vlan 30
 name CAMERAS
# Ports
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
interface F0/3
 switchport mode access
 switchport access vlan 30
# Trunk with a list
interface G0/1
 switchport mode trunk
 switchport trunk allowed vlan 10,20`,
      S2: `
# VLANs
vlan 10
 name NURSES
vlan 20
 name DOCTORS
# Ports
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
# Trunk with a list
interface G0/1
 switchport mode trunk
 switchport trunk allowed vlan 10,20`,
    },
    test: ["PC1 pings 10.1.10.12, and PC2 pings 10.1.20.12.", "`show interfaces trunk` lists 10 and 20 as allowed."],
    hints: ["To add a VLAN later, type `switchport trunk allowed vlan add 40`. Without the word `add` you replace the whole list."],
    ask: [["You type `allowed vlan 40` and forget `add`. What happens?", "The list is now 40 only. VLANs 10 and 20 are cut off, and so are you if you came in over one of them."], ["What else is gained by a short list?", "Broadcasts of VLAN 30 no longer fill the line to the annex."]],
  },
  {
    slug: "router-on-a-stick", title: "One cable, two gateways", topic: "vlans", level: 2, minutes: 35,
    client: "The furniture company is happy with its two VLANs, but sales now needs to send invoices to accounts. The router has one free port. One cable will do: you cut the port in to two virtual ones, each the gateway of a VLAN.",
    needs: ["R1 is the gateway for VLAN 10 and VLAN 20 over one cable", "Sales can reach accounts"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/11"],
    hosts: ["PC1 192.168.10.11/24 192.168.10.1", "PC2 192.168.20.11/24 192.168.20.1"],
    config: {
      S1: `
# VLANs and desks
vlan 10
 name SALES
vlan 20
 name ACCOUNTS
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/11
 switchport mode access
 switchport access vlan 20
# Trunk to the router
interface G0/1
 switchport mode trunk`,
      R1: `
# Turn the port on
interface G0/0
 no shutdown
# Gateway for sales
interface G0/0.10
 encapsulation dot1q 10
 ip address 192.168.10.1 255.255.255.0
# Gateway for accounts
interface G0/0.20
 encapsulation dot1q 20
 ip address 192.168.20.1 255.255.255.0`,
    },
    test: ["PC1 pings 192.168.20.11.", "`tracert 192.168.20.11` on PC1 shows the router in between."],
    hints: ["Set `encapsulation` before the address, or the router refuses the address.", "The port itself needs `no shutdown`, but no address."],
    ask: [["Does the sub-interface have to have the same number as the VLAN?", "No. The number after `dot1q` is what counts. The same number just keeps you sane."], ["What is the weak point of this design?", "All traffic between VLANs goes up and down the same cable. A layer 3 switch avoids that."]],
  },
  {
    slug: "stick-three-vlans", title: "Three departments and a server", topic: "vlans", level: 2, minutes: 40,
    client: "A small factory has an office, a workshop and one server that both use. The server should be in its own VLAN, so that access can be limited later. The router again has one cable to the switch.",
    needs: ["VLAN 10 OFFICE, 20 WORKSHOP and 30 SERVERS", "R1 is the gateway for all three", "Both teams open the page on the server"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, SRV1 Server",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2", "SRV1 F0 - S1 F0/24"],
    hosts: ["PC1 10.2.10.11/24 10.2.10.1", "PC2 10.2.20.11/24 10.2.20.1", "SRV1 10.2.30.5/24 10.2.30.1"],
    config: {
      S1: `
# VLANs
vlan 10
 name OFFICE
vlan 20
 name WORKSHOP
vlan 30
 name SERVERS
# Ports
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
interface F0/24
 switchport mode access
 switchport access vlan 30
# Trunk to the router
interface G0/1
 switchport mode trunk`,
      R1: `
# Three gateways on one port
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.2.10.1 255.255.255.0
interface G0/0.20
 encapsulation dot1q 20
 ip address 10.2.20.1 255.255.255.0
interface G0/0.30
 encapsulation dot1q 30
 ip address 10.2.30.1 255.255.255.0`,
    },
    services: { SRV1: ["http"] },
    test: ["On PC1 and PC2, open `http://10.2.30.5` in the Web Browser."],
    hints: ["One PC works and the other does not? Compare the VLAN and the gateway of the two."],
    ask: [["The page opens for the office but not for the workshop. Which parts can you rule out?", "The server, its VLAN and the trunk, as the office uses them too. The fault is in VLAN 20: the port, the sub-interface or the PC."], ["Why put the server in a VLAN of its own?", "Traffic to it then passes the router, and there you can decide who gets in."]],
  },
  {
    slug: "layer3-switch", title: "A switch that can route", topic: "vlans", level: 2, minutes: 35,
    client: "An architect's office moves large drawings between two VLANs, and the single cable to the router is always full. They bought a layer 3 switch. It can route between VLANs by itself, at full speed, with no router at all.",
    needs: ["MLS1 is the gateway for VLAN 10 and VLAN 20", "PCs in both VLANs reach each other"],
    devices: "MLS1 3560, PC1 PC, PC2 PC",
    links: ["PC1 F0 - MLS1 F0/1", "PC2 F0 - MLS1 F0/2"],
    hosts: ["PC1 10.3.10.11/24 10.3.10.1", "PC2 10.3.20.11/24 10.3.20.1"],
    config: { MLS1: `
# VLANs and ports
vlan 10
 name DRAWING
vlan 20
 name ARCHIVE
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
# Turn routing on
ip routing
# Gateways
interface vlan 10
 ip address 10.3.10.1 255.255.255.0
interface vlan 20
 ip address 10.3.20.1 255.255.255.0` },
    test: ["PC1 pings 10.3.20.11.", "`show ip route` on MLS1 lists both networks with a C."],
    hints: ["In Packet Tracer pick the 3560-24PS.", "A VLAN interface only comes up when the VLAN exists and a device in it is on."],
    ask: [["Everything is set but `ip routing` is missing. What still works?", "Each PC can ping its own gateway and devices in its own VLAN. Nothing crosses over."], ["What can a router do that this switch can not?", "NAT, for one. For the internet you still need a router or a firewall."]],
  },
  {
    slug: "layer3-core", title: "A core with two access switches", topic: "vlans", level: 3, minutes: 45,
    client: "A radio station spreads over two floors, with a switch on each, and a new layer 3 switch in the basement. News and music each have a VLAN, and both have people on both floors. The basement switch should be the gateway for all.",
    needs: ["Trunks from MLS1 to both switches", "VLAN 10 NEWS and 20 MUSIC everywhere", "MLS1 routes between them"],
    devices: "MLS1 3560, S1 2960, S2 2960, PC1 PC, PC2 PC, PC3 PC, PC4 PC",
    links: ["MLS1 G0/1 - S1 G0/1", "MLS1 G0/2 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2", "PC3 F0 - S2 F0/1", "PC4 F0 - S2 F0/2"],
    hosts: ["PC1 10.4.10.11/24 10.4.10.1", "PC2 10.4.20.11/24 10.4.20.1", "PC3 10.4.10.12/24 10.4.10.1", "PC4 10.4.20.12/24 10.4.20.1"],
    config: {
      MLS1: `
# VLANs
vlan 10
 name NEWS
vlan 20
 name MUSIC
# Trunks
interface range G0/1-2
 switchport trunk encapsulation dot1q
 switchport mode trunk
# Gateways
ip routing
interface vlan 10
 ip address 10.4.10.1 255.255.255.0
interface vlan 20
 ip address 10.4.20.1 255.255.255.0`,
      S1: `
# VLANs, desks and trunk
vlan 10
 name NEWS
vlan 20
 name MUSIC
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
interface G0/1
 switchport mode trunk`,
      S2: `
# VLANs, desks and trunk
vlan 10
 name NEWS
vlan 20
 name MUSIC
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
interface G0/1
 switchport mode trunk`,
    },
    test: ["PC1 pings 10.4.10.12 on the other floor.", "PC1 pings 10.4.20.12, which is another floor and another VLAN."],
    hints: ["MLS1 refuses `mode trunk` until you set the encapsulation. The 2960 does not have that command, as it knows only one kind."],
    ask: [["PC1 talks to PC3 in the same VLAN. Does MLS1 route it?", "No, it only switches it. Routing is for traffic from one VLAN to another."], ["What happens when MLS1 breaks?", "Everything between floors and between VLANs stops. Important sites have two core switches, with HSRP for the gateway."]],
  },
  {
    slug: "voice-vlan", title: "Phones that sound clear", topic: "vlans", level: 2, minutes: 30,
    client: "A taxi company's desk phones crackle each time somebody downloads a file. Phone and PC share one socket. You put the phones in a VLAN of their own on the same ports, so that calls can go first.",
    needs: ["PCs are in VLAN 10 DATA, phones in VLAN 150 VOICE", "Both on the same ports, F0/1 to F0/12"],
    devices: "S1 2960, PC1 PC, PC2 PC",
    links: ["PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.10.11/24", "PC2 192.168.10.12/24"],
    config: { S1: `
# VLANs
vlan 10
 name DATA
vlan 150
 name VOICE
# Desk ports with both
interface range F0/1-12
 switchport mode access
 switchport access vlan 10
 switchport voice vlan 150
 spanning-tree portfast` },
    test: ["`show interfaces F0/1 switchport` shows access VLAN 10 and voice VLAN 150."],
    hints: ["You do not need a phone to pass. To see it work, put an IP Phone 7960 between the PC and the switch, and plug in its power adapter."],
    ask: [["How does the phone know its VLAN?", "The switch tells it by CDP. The phone then tags its own traffic, and passes on that of the PC without a tag."], ["Is this port a trunk?", "It carries two VLANs, but it is still an access port. It accepts only the voice VLAN with a tag."]],
  },
  {
    slug: "management-vlan", title: "A private lane for the administrators", topic: "vlans", level: 3, minutes: 40,
    client: "At a car dealer, anyone in the showroom can open the login page of the switches, as they sit in the same network as the customers. The switches should have addresses in a VLAN of their own, with one PC for the administrator.",
    needs: ["VLAN 99 is MGMT, in 10.5.99.0/24", "S1 is .2 and S2 is .3, with R1 as gateway", "No address on VLAN 1"],
    devices: "R1 2911, S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "S1 G0/2 - S2 G0/1", "PC1 F0 - S2 F0/1", "PC2 F0 - S1 F0/24"],
    hosts: ["PC1 10.5.10.11/24 10.5.10.1", "PC2 10.5.99.10/24 10.5.99.1"],
    config: {
      R1: `
# Gateways
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.5.10.1 255.255.255.0
interface G0/0.99
 encapsulation dot1q 99
 ip address 10.5.99.1 255.255.255.0`,
      S1: `
# VLANs, trunks and the admin port
vlan 10
 name SHOWROOM
vlan 99
 name MGMT
interface range G0/1-2
 switchport mode trunk
interface F0/24
 switchport mode access
 switchport access vlan 99
# Management address
interface vlan 99
 ip address 10.5.99.2 255.255.255.0
 no shutdown
ip default-gateway 10.5.99.1`,
      S2: `
# VLANs, trunk and desks
vlan 10
 name SHOWROOM
vlan 99
 name MGMT
interface G0/1
 switchport mode trunk
interface F0/1
 switchport mode access
 switchport access vlan 10
# Management address
interface vlan 99
 ip address 10.5.99.3 255.255.255.0
 no shutdown
ip default-gateway 10.5.99.1`,
    },
    test: ["PC2 pings 10.5.99.2 and 10.5.99.3."],
    hints: ["VLAN 99 has to exist on S2 too, although no desk there uses it."],
    ask: [["Can the showroom still reach the switches now?", "Yes, through the router. The addresses are separate, but an access list has to do the blocking."], ["You move your management to VLAN 99 from afar. What is the danger?", "If you change the address before the trunk carries VLAN 99, you lock yourself out. Do it with the console in reach."]],
  },
  {
    slug: "guest-network", title: "Internet for guests, and nothing else", topic: "vlans", level: 3, minutes: 45,
    client: "A co-working space offers guests a network socket. Guests should reach the internet but never the PCs of the members. The internet is played here by a server on the other side of the router.",
    needs: ["VLAN 10 MEMBERS and VLAN 50 GUESTS", "Guests can not reach 10.6.10.0/24", "Guests can reach everything else"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, SRV1 Server",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - SRV1 F0", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/20"],
    hosts: ["PC1 10.6.10.11/24 10.6.10.1", "PC2 10.6.50.11/24 10.6.50.1", "SRV1 203.0.113.10/24 203.0.113.1"],
    config: {
      S1: `
# VLANs, ports and trunk
vlan 10
 name MEMBERS
vlan 50
 name GUESTS
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/20
 switchport mode access
 switchport access vlan 50
interface G0/1
 switchport mode trunk`,
      R1: `
# The rule for guests
ip access-list extended GUESTS-IN
 deny ip 10.6.50.0 0.0.0.255 10.6.10.0 0.0.0.255
 permit ip 10.6.50.0 0.0.0.255 any
# Gateways, with the rule on the guest side
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.6.10.1 255.255.255.0
interface G0/0.50
 encapsulation dot1q 50
 ip address 10.6.50.1 255.255.255.0
 ip access-group GUESTS-IN in
# The outside
interface G0/1
 ip address 203.0.113.1 255.255.255.0
 no shutdown`,
    },
    test: ["PC2 pings 203.0.113.10: it works.", "PC2 pings 10.6.10.11: it is refused, and that is right."],
    hints: ["The refusal has to come before the permission. The router stops at the first line that fits."],
    ask: [["Why put the list on the guest port, going in?", "Bad traffic is stopped at once, before the router spends any work on it."], ["PC1 pings a guest. Does it work?", "No. The request arrives, but the answer comes from a guest to a member, and the first line refuses that."]],
  },
  {
    slug: "team-moves", title: "The team that moved", topic: "vlans", level: 1, minutes: 25,
    client: "At a publisher the marketing team swapped rooms with support on Friday. On Monday nobody can print. Their PCs are now on ports that still belong to the other team. The cables stay as they are: you change the ports.",
    needs: ["F0/1 to F0/8 are now SUPPORT, VLAN 40", "F0/9 to F0/16 are now MARKETING, VLAN 30", "Each printer works for its own team"],
    devices: "S1 2960, PC1 PC, PRN1 Printer, PC2 PC, PRN2 Printer",
    links: ["PC1 F0 - S1 F0/1", "PRN1 F0 - S1 F0/8", "PC2 F0 - S1 F0/9", "PRN2 F0 - S1 F0/16"],
    hosts: ["PC1 192.168.40.11/24", "PRN1 192.168.40.50/24", "PC2 192.168.30.11/24", "PRN2 192.168.30.50/24"],
    config: { S1: `
# The two teams
vlan 30
 name MARKETING
vlan 40
 name SUPPORT
# Support is now on the first eight ports
interface range F0/1-8
 description Support
 switchport mode access
 switchport access vlan 40
# Marketing is now on the next eight
interface range F0/9-16
 description Marketing
 switchport mode access
 switchport access vlan 30` },
    test: ["PC1 pings 192.168.40.50, and PC2 pings 192.168.30.50."],
    hints: ["A port has one access VLAN. A new `switchport access vlan` replaces the old one."],
    ask: [["Why is changing the port better than moving cables?", "It takes a minute, can be done from afar, and the labels on the wall stay right."], ["What else has to be updated after such a move?", "The labels of the ports and the drawing of the network. Otherwise the next person looks in the wrong place."]],
  },
  {
    slug: "vlan-bundle", title: "Trunk over a double link", topic: "vlans", level: 3, minutes: 40,
    client: "A film studio has two VLANs on two switches, and the single trunk is full each evening. A second cable is in place. The bundle has to carry both VLANs, with a clean native VLAN, and survive the loss of a cable.",
    needs: ["LACP bundle 1 on G0/1 and G0/2", "It carries VLANs 10, 20 and 99 only, with 99 as native", "Both teams reach their people on the other switch"],
    devices: "S1 2960, S2 2960, PC1 PC, PC2 PC, PC3 PC, PC4 PC",
    links: ["S1 G0/1 - S2 G0/1", "S1 G0/2 - S2 G0/2", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2", "PC3 F0 - S2 F0/1", "PC4 F0 - S2 F0/2"],
    hosts: ["PC1 10.7.10.11/24", "PC2 10.7.20.11/24", "PC3 10.7.10.12/24", "PC4 10.7.20.12/24"],
    config: Object.fromEntries(["S1", "S2"].map((name) => [name, `
# VLANs and desks
vlan 10
 name EDITING
vlan 20
 name SOUND
vlan 99
 name NATIVE
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
# Bundle the uplinks
interface range G0/1-2
 channel-group 1 mode active
# Trunk settings on the bundle
interface port-channel 1
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,99`])),
    test: ["PC1 pings 10.7.10.12, and PC2 pings 10.7.20.12.", "Delete one of the two cables and ping again: it still works. Put it back before you save."],
    hints: ["Set the bundle up first and the trunk after. The settings of the bundle are copied to its ports."],
    ask: [["The two ends allow different VLANs. What do users see?", "A VLAN that is missing at one end is cut off between the switches, while the others work. It looks like a fault of one team only."], ["Why is a bundle better than two separate trunks?", "With two trunks spanning tree blocks one. In a bundle both carry traffic, and recovery is faster."]],
  },
  {
    slug: "routed-uplink", title: "From the core to the router", topic: "vlans", level: 3, minutes: 45,
    client: "A logistics firm routes between VLANs on its layer 3 switch and now needs the internet as well. The router stands next to it. You turn one switch port in to a router port, and tell each device about the networks behind the other. A server plays the internet.",
    needs: ["The link MLS1 to R1 is 10.8.0.0/30, on a routed port", "MLS1 sends unknown traffic to R1", "R1 knows the way back to both VLANs"],
    devices: "MLS1 3560, R1 2911, PC1 PC, PC2 PC, SRV1 Server",
    links: ["MLS1 G0/1 - R1 G0/0", "R1 G0/1 - SRV1 F0", "PC1 F0 - MLS1 F0/1", "PC2 F0 - MLS1 F0/2"],
    hosts: ["PC1 10.8.10.11/24 10.8.10.1", "PC2 10.8.20.11/24 10.8.20.1", "SRV1 198.51.100.10/24 198.51.100.1"],
    config: {
      MLS1: `
# VLANs and gateways
vlan 10
 name PLANNING
vlan 20
 name DRIVERS
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
interface vlan 10
 ip address 10.8.10.1 255.255.255.0
interface vlan 20
 ip address 10.8.20.1 255.255.255.0
# A router port to R1
ip routing
interface G0/1
 no switchport
 ip address 10.8.0.2 255.255.255.252
ip route 0.0.0.0 0.0.0.0 10.8.0.1`,
      R1: `
# Both sides of the router
interface G0/0
 ip address 10.8.0.1 255.255.255.252
 no shutdown
interface G0/1
 ip address 198.51.100.1 255.255.255.0
 no shutdown
# The way back to the VLANs
ip route 10.8.10.0 255.255.255.0 10.8.0.2
ip route 10.8.20.0 255.255.255.0 10.8.0.2`,
    },
    test: ["PC1 and PC2 ping 198.51.100.10."],
    hints: ["`no switchport` makes the port take an address.", "If MLS1 can ping the server but PC1 can not, the way back is missing on R1."],
    ask: [["Why not simply make this link a trunk?", "It would work, but then VLANs and spanning tree reach the router. A routed link keeps faults on their own side."], ["Could R1 use one route instead of two?", "Yes. `ip route 10.8.0.0 255.255.0.0 10.8.0.2` covers both. The checker wants the two here."]],
  },
  {
    slug: "three-switch-chain", title: "The switch in the middle", topic: "vlans", level: 2, minutes: 35,
    client: "A camp site has a reception, a restaurant and a pool house, each with a switch, one after the other. The cash VLAN is used at both ends but not in the restaurant. The last engineer left it out on the middle switch \"as nobody there needs it\", and the pool till has been offline ever since.",
    needs: ["VLAN 70 CASH works from S1 to S3", "S2 knows VLAN 70, although it has no till", "All links between switches are trunks"],
    devices: "S1 2960, S2 2960, S3 2960, PC1 PC, PC2 PC, PC3 PC",
    links: ["S1 G0/1 - S2 G0/1", "S2 G0/2 - S3 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1", "PC3 F0 - S3 F0/1"],
    hosts: ["PC1 192.168.70.11/24", "PC2 192.168.71.11/24", "PC3 192.168.70.12/24"],
    config: {
      S1: `
# Reception
vlan 70
 name CASH
interface F0/1
 switchport mode access
 switchport access vlan 70
interface G0/1
 switchport mode trunk`,
      S2: `
# Restaurant: it passes VLAN 70 on
> S2 has no till, but without VLAN 70 the pool house is offline.
vlan 70
 name CASH
vlan 71
 name KITCHEN
interface F0/1
 switchport mode access
 switchport access vlan 71
interface range G0/1-2
 switchport mode trunk`,
      S3: `
# Pool house
vlan 70
 name CASH
interface F0/1
 switchport mode access
 switchport access vlan 70
interface G0/1
 switchport mode trunk`,
    },
    test: ["PC1 pings 192.168.70.12, right through S2."],
    hints: ["On S2, `show interfaces trunk` has a list \"allowed and active\". A VLAN that does not exist is not in it."],
    ask: [["Why does the middle switch have to know a VLAN that nobody uses there?", "It has to pass the frames on. A switch drops tagged frames for a VLAN that it does not have."], ["How would you find this fault from S1?", "Everything looks right on S1. You have to follow the path and look at each switch in turn."]],
  },
];
