import type { Job } from "../types.ts";

const access = (name: string, ports: string, vlans: [number, string][], trunk: string) => `
# VLANs
${vlans.map(([id, title]) => `vlan ${id}\n name ${title}`).join("\n")}
# Desks
${ports}
# Trunk
interface ${trunk}
 switchport mode trunk`;

export const tickets: Job[] = [
  {
    slug: "ticket-one-pc", title: "Ticket: one PC is offline", topic: "tickets", level: 1, minutes: 20,
    client: "\"Since we moved desks, the PC in the corner opens nothing. The others are fine.\" That is all that the caller at the estate agency can tell you. Two PCs share a switch and a router. A server plays the internet.",
    needs: ["Find what is wrong with PC2 and repair it", "PC1 and PC2 both reach 198.51.100.10", "Do not change what works"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, SRV1 Server",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - SRV1 F0", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.1.11/24 192.168.1.1", "PC2 192.168.1.12/24 192.168.1.1", "SRV1 198.51.100.10/24 198.51.100.1"],
    config: { R1: `
# The router
interface G0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 198.51.100.1 255.255.255.0
 no shutdown` },
    faults: [["PC2", "192.168.1.12/24 192.168.1.1", "192.168.1.12/24 192.168.1.254"]],
    test: ["PC2 pings 192.168.1.11, then 192.168.1.1, then 198.51.100.10. The first one that fails tells you where to look."],
    hints: ["Go outwards in steps: my own address, my neighbour, my gateway, the far side.", "Compare all settings of PC2 with those of PC1, line by line."],
    ask: [["PC2 reaches PC1 but not the internet. What does that rule out?", "The cable, the switch port and the address. What is left is the way out: the gateway."], ["Why is it a good sign that only one PC is affected?", "All that the PCs share must be fine. The fault is in what only this PC has."]],
  },
  {
    slug: "ticket-one-vlan", title: "Ticket: accounts can not work", topic: "tickets", level: 2, minutes: 30,
    client: "\"Accounts has been offline since last night. Sales is fine. Nobody changed anything.\" At night a colleague did tidy up the switches, as you find out later. There are two switches, a trunk between them, and a router.",
    needs: ["Accounts, VLAN 20, works again", "Sales, VLAN 10, keeps working", "There are two faults"],
    devices: "R1 2911, S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "S1 G0/2 - S2 G0/1", "PC1 F0 - S2 F0/1", "PC2 F0 - S2 F0/2"],
    hosts: ["PC1 10.1.10.11/24 10.1.10.1", "PC2 10.1.20.11/24 10.1.20.1"],
    config: {
      R1: `
# Gateways
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.1.10.1 255.255.255.0
interface G0/0.20
 encapsulation dot1q 20
 ip address 10.1.20.1 255.255.255.0`,
      S1: `
# VLANs and trunks
vlan 10
 name SALES
vlan 20
 name ACCOUNTS
interface G0/1
 switchport mode trunk
interface G0/2
 switchport mode trunk
 switchport trunk allowed vlan 10,20`,
      S2: access("S2", "interface F0/1\n switchport mode access\n switchport access vlan 10\ninterface F0/2\n switchport mode access\n switchport access vlan 20", [[10, "SALES"], [20, "ACCOUNTS"]], "G0/1"),
    },
    faults: [["S1", "allowed vlan 10,20", "allowed vlan 10"], ["S2", "switchport access vlan 20", "switchport access vlan 10"]],
    test: ["PC2 pings 10.1.20.1, and then 10.1.10.11."],
    hints: ["When one VLAN works and another does not, follow the broken VLAN along the path, step by step.", "Useful on both switches: `show vlan brief` and `show interfaces trunk`."],
    ask: [["You repaired one fault and it still does not work. Do you undo the repair?", "Not if the setting was plainly wrong. There can be more than one fault. Write down what you changed and go on."], ["\"Nobody changed anything.\" What do you do with that?", "Note it, and look at the log and the date of the last change. People often do not know, or do not say."]],
  },
  {
    slug: "ticket-no-dhcp", title: "Ticket: everybody has 169.254", topic: "tickets", level: 2, minutes: 30,
    client: "\"The network is down at the branch.\" You ask for the address of a PC, and it starts with 169.254. So the PCs are asking for an address and nobody answers. The DHCP server stands at the head office, behind the router.",
    needs: ["The branch, 10.2.2.0/24, gets addresses again", "The server and its pool are fine: leave them as they are"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, SRV1 Server",
    links: ["R1 G0/0 - SRV1 F0", "R1 G0/1 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["SRV1 10.2.1.10/24 10.2.1.1", "PC1 dhcp", "PC2 dhcp"],
    config: { R1: `
# Head office
interface G0/0
 ip address 10.2.1.1 255.255.255.0
 no shutdown
# Branch
interface G0/1
 ip address 10.2.2.1 255.255.255.0
 ip helper-address 10.2.1.10
 no shutdown` },
    services: { SRV1: ["dhcp 10.2.2.1 10.2.2.50"] },
    faults: [["R1", "ip helper-address 10.2.1.10", "ip helper-address 10.2.1.100"]],
    test: ["PC1 gets 10.2.2.50 or higher."],
    hints: ["Give PC1 the fixed address 10.2.2.200 for a moment. If it reaches the server, the path is fine and only DHCP is not.", "Before you type the right relay, remove the wrong one with `no`."],
    ask: [["Why is \"the network is down\" not a good description?", "It mixes many faults. The 169.254 address cut it down to one: DHCP."], ["You add the right relay but leave the wrong one. What happens?", "It works, since the router asks both. But the wrong one stays there to puzzle the next person."]],
  },
  {
    slug: "ticket-ospf", title: "Ticket: the depot is cut off", topic: "tickets", level: 3, minutes: 40,
    client: "\"We replaced the router at the depot, and now nobody reaches it.\" The line has a green light on both ends. The routers use OSPF. The new router was set up by someone in a hurry.",
    needs: ["R1 and R2 are OSPF neighbours again", "PC1 reaches PC2", "There are two faults, both on R2"],
    devices: "R1 2911, R2 2911, PC1 PC, PC2 PC",
    links: ["R1 G0/1 - R2 G0/1", "R1 G0/0 - PC1 F0", "R2 G0/0 - PC2 F0"],
    hosts: ["PC1 10.3.1.10/24 10.3.1.1", "PC2 10.3.2.10/24 10.3.2.1"],
    config: {
      R1: `
# Addresses and OSPF
interface G0/0
 ip address 10.3.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.3.0.1 255.255.255.252
 no shutdown
router ospf 1
 network 10.3.1.0 0.0.0.255 area 0
 network 10.3.0.0 0.0.0.3 area 0`,
      R2: `
# Addresses and OSPF
interface G0/0
 ip address 10.3.2.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.3.0.2 255.255.255.252
 no shutdown
router ospf 1
 no passive-interface G0/1
 network 10.3.2.0 0.0.0.255 area 0
 network 10.3.0.0 0.0.0.3 area 0`,
    },
    faults: [["R2", " no passive-interface G0/1", " passive-interface G0/1"], ["R2", "10.3.2.0 0.0.0.255 area 0", "10.3.2.0 0.0.0.255 area 1"]],
    test: ["`show ip ospf neighbor` on R1 lists R2.", "PC1 pings 10.3.2.10."],
    hints: ["R1 can ping 10.3.0.2, so the cable and the addresses are fine. What is left is OSPF itself.", "`show ip protocols` on R2 shows passive ports, networks and areas on one screen."],
    ask: [["Name four things that have to match before two routers become neighbours.", "The network and mask of the line, the area, the timers, and the password if there is one. And the port must not be passive."], ["Would a static route have been a good repair?", "It would hide the fault. The next change would then break things in a way that nobody understands."]],
  },
  {
    slug: "ticket-no-internet", title: "Ticket: inside works, internet does not", topic: "tickets", level: 3, minutes: 45,
    client: "\"We can print and open our own page, but no website.\" The company got a new provider yesterday, and its technician \"set up the router quickly\". You find three faults, and each one alone is enough to keep everybody offline.",
    needs: ["PC1 and PC2 reach 8.8.8.8", "There are three faults, all on R1"],
    devices: "R1 2911, ISP1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - ISP1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.4.11/24 192.168.4.1", "PC2 192.168.4.12/24 192.168.4.1"],
    config: {
      ISP1: `
# The provider: this side is right
interface loopback 0
 ip address 8.8.8.8 255.255.255.255
interface G0/1
 ip address 203.0.113.1 255.255.255.248
 no shutdown`,
      R1: `
# The router of the company
interface G0/0
 ip address 192.168.4.1 255.255.255.0
 ip nat inside
 no shutdown
interface G0/1
 ip address 203.0.113.2 255.255.255.248
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
access-list 1 permit 192.168.4.0 0.0.0.255
ip nat inside source list 1 interface G0/1 overload`,
    },
    faults: [["R1", "ip nat outside", "ip nat inside"], ["R1", "0.0.0.0 0.0.0.0 203.0.113.1", "0.0.0.0 0.0.0.0 203.0.113.6"], ["R1", "permit 192.168.4.0", "permit 192.168.40.0"]],
    test: ["First ping 8.8.8.8 from R1 itself, then from PC1."],
    hints: ["If R1 itself can not reach 8.8.8.8, repair that first. NAT comes after.", "Three things for NAT: which side is which, who may use it, and which address is used."],
    ask: [["Why test from R1 first?", "R1 has a public address and needs no NAT. So you test the route alone, without the rest."], ["`show ip nat translations` is empty although PC1 is pinging. What does it mean?", "NAT does not even try. Either inside and outside are wrong, or the list does not fit the PC."]],
  },
  {
    slug: "build-clinic", title: "Build: a clinic with three groups", topic: "tickets", level: 3, minutes: 75,
    client: "A clinic opens in four weeks. Doctors, reception and visitors each get their own network. All addresses are handed out. Visitors may use the internet but nothing inside. There is one router, one switch and one public address, and the provider is ready.",
    needs: ["VLAN 10 DOCTORS, 20 RECEPTION, 30 VISITORS", "R1 is the gateway and DHCP server for all", "Visitors can not reach 10.10.0.0/16", "Everybody reaches 8.8.8.8"],
    devices: "R1 2911, ISP1 2911, S1 2960, PC1 PC, PC2 PC, PC3 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - ISP1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/9", "PC3 F0 - S1 F0/17"],
    hosts: ["PC1 dhcp", "PC2 dhcp", "PC3 dhcp"],
    config: {
      ISP1: `
# The provider
interface loopback 0
 ip address 8.8.8.8 255.255.255.255
interface G0/1
 ip address 203.0.113.1 255.255.255.248
 no shutdown`,
      S1: `
# VLANs
vlan 10
 name DOCTORS
vlan 20
 name RECEPTION
vlan 30
 name VISITORS
# Ports
interface range F0/1-8
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
interface range F0/9-16
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
interface range F0/17-24
 switchport mode access
 switchport access vlan 30
 spanning-tree portfast
# Trunk to the router
interface G0/1
 switchport mode trunk`,
      R1: `
# The rule for visitors
ip access-list extended VISITORS-IN
 permit udp any any eq 67
 deny ip 10.10.30.0 0.0.0.255 10.10.0.0 0.0.255.255
 permit ip 10.10.30.0 0.0.0.255 any
# Gateways
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.10.10.1 255.255.255.0
 ip nat inside
interface G0/0.20
 encapsulation dot1q 20
 ip address 10.10.20.1 255.255.255.0
 ip nat inside
interface G0/0.30
 encapsulation dot1q 30
 ip address 10.10.30.1 255.255.255.0
 ip access-group VISITORS-IN in
 ip nat inside
# Outside
interface G0/1
 ip address 203.0.113.2 255.255.255.248
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
# Addresses
ip dhcp pool DOCTORS
 network 10.10.10.0 255.255.255.0
 default-router 10.10.10.1
 dns-server 8.8.8.8
ip dhcp pool RECEPTION
 network 10.10.20.0 255.255.255.0
 default-router 10.10.20.1
 dns-server 8.8.8.8
ip dhcp pool VISITORS
 network 10.10.30.0 255.255.255.0
 default-router 10.10.30.1
 dns-server 8.8.8.8
# Internet for everybody
access-list 1 permit 10.10.0.0 0.0.255.255
ip nat inside source list 1 interface G0/1 overload`,
    },
    test: ["All three PCs ping 8.8.8.8.", "PC3 can not ping the address of PC1. PC2 can."],
    hints: ["Test in layers: VLANs, gateways, DHCP, internet, and the rule for visitors last.", "The first line of the rule lets the DHCP request in, as it goes to the router itself."],
    ask: [["Why put the rule for visitors in last?", "When something fails before, you know that it is not the rule. A rule that is put in early hides other faults."], ["The clinic doubles in size. What is the first thing to run out?", "The single router and switch are the weak point. When one fails, all stops. Add a second switch first."]],
  },
  {
    slug: "build-two-offices", title: "Build: two offices with OSPF", topic: "tickets", level: 3, minutes: 75,
    client: "A software firm opens a second office. Both offices have a team and a guest VLAN. OSPF joins the offices, and the first office has the internet line for both. You get the plan and an empty room.",
    needs: ["VLAN 10 TEAM and 20 GUESTS in both offices", "OSPF area 0 between R1 and R2, with fixed router IDs", "R1 shares its default route with R2"],
    devices: "ISP1 2911, R1 2911, R2 2911, S1 2960, S2 2960, PC1 PC, PC2 PC, PC3 PC, PC4 PC",
    links: ["ISP1 G0/1 - R1 G0/2", "R1 G0/1 - R2 G0/1", "R1 G0/0 - S1 G0/1", "R2 G0/0 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2", "PC3 F0 - S2 F0/1", "PC4 F0 - S2 F0/2"],
    hosts: ["PC1 10.21.10.11/24 10.21.10.1", "PC2 10.21.20.11/24 10.21.20.1", "PC3 10.22.10.11/24 10.22.10.1", "PC4 10.22.20.11/24 10.22.20.1"],
    config: {
      ISP1: `
# The provider
interface loopback 0
 ip address 8.8.8.8 255.255.255.255
interface G0/1
 ip address 203.0.113.1 255.255.255.252
 no shutdown
ip route 10.21.0.0 255.255.0.0 203.0.113.2
ip route 10.22.0.0 255.255.0.0 203.0.113.2`,
      S1: access("S1", "interface F0/1\n switchport mode access\n switchport access vlan 10\ninterface F0/2\n switchport mode access\n switchport access vlan 20", [[10, "TEAM"], [20, "GUESTS"]], "G0/1"),
      S2: access("S2", "interface F0/1\n switchport mode access\n switchport access vlan 10\ninterface F0/2\n switchport mode access\n switchport access vlan 20", [[10, "TEAM"], [20, "GUESTS"]], "G0/1"),
      R1: `
# Gateways of office 1
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.21.10.1 255.255.255.0
interface G0/0.20
 encapsulation dot1q 20
 ip address 10.21.20.1 255.255.255.0
# Lines
interface G0/1
 ip address 10.21.0.1 255.255.255.252
 no shutdown
interface G0/2
 ip address 203.0.113.2 255.255.255.252
 no shutdown
# Routing
ip route 0.0.0.0 0.0.0.0 203.0.113.1
router ospf 1
 router-id 1.1.1.1
 network 10.21.0.0 0.0.255.255 area 0
 default-information originate`,
      R2: `
# Gateways of office 2
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.22.10.1 255.255.255.0
interface G0/0.20
 encapsulation dot1q 20
 ip address 10.22.20.1 255.255.255.0
# Line
interface G0/1
 ip address 10.21.0.2 255.255.255.252
 no shutdown
# Routing
router ospf 1
 router-id 2.2.2.2
 network 10.22.0.0 0.0.255.255 area 0
 network 10.21.0.0 0.0.0.3 area 0`,
    },
    test: ["PC1 pings 10.22.10.11.", "PC4 pings 8.8.8.8."],
    hints: ["Finish one office and test it. Then build the second, and join them last.", "In both offices the VLAN numbers are the same but the networks are not."],
    ask: [["Both offices use VLAN 10. Is it one VLAN?", "No. A router stands between them, so these are two VLANs that share a number. That keeps the settings alike."], ["What does this plan lack before you would hand it over?", "Access rules for guests, passwords and SSH, and NAT if the provider does not route your private networks."]],
  },
  {
    slug: "build-core", title: "Build: a floor with a spare for everything", topic: "tickets", level: 3, minutes: 90,
    client: "A call centre loses money for every minute offline. It wants two layer 3 switches at the core, and a switch for the desks that is joined to both. If one core switch dies, the agents should not even notice.",
    needs: ["MLS1 leads for VLAN 10, MLS2 for VLAN 20, with HSRP", "The root of spanning tree is on the same side as the gateway", "S1 is joined to both cores"],
    devices: "MLS1 3560, MLS2 3560, S1 2960, PC1 PC, PC2 PC",
    links: ["MLS1 G0/1 - MLS2 G0/1", "MLS1 G0/2 - S1 G0/1", "MLS2 G0/2 - S1 G0/2", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/13"],
    hosts: ["PC1 10.30.10.11/24 10.30.10.1", "PC2 10.30.20.11/24 10.30.20.1"],
    config: {
      MLS1: `
# VLANs and trunks
vlan 10
 name AGENTS
vlan 20
 name TRAINING
interface range G0/1-2
 switchport trunk encapsulation dot1q
 switchport mode trunk
# Root for VLAN 10
spanning-tree vlan 10 priority 4096
spanning-tree vlan 20 priority 8192
# Gateways: leads for VLAN 10
ip routing
interface vlan 10
 ip address 10.30.10.2 255.255.255.0
 standby 10 ip 10.30.10.1
 standby 10 priority 110
 standby 10 preempt
interface vlan 20
 ip address 10.30.20.2 255.255.255.0
 standby 20 ip 10.30.20.1`,
      MLS2: `
# VLANs and trunks
vlan 10
 name AGENTS
vlan 20
 name TRAINING
interface range G0/1-2
 switchport trunk encapsulation dot1q
 switchport mode trunk
# Root for VLAN 20
spanning-tree vlan 10 priority 8192
spanning-tree vlan 20 priority 4096
# Gateways: leads for VLAN 20
ip routing
interface vlan 10
 ip address 10.30.10.3 255.255.255.0
 standby 10 ip 10.30.10.1
interface vlan 20
 ip address 10.30.20.3 255.255.255.0
 standby 20 ip 10.30.20.1
 standby 20 priority 110
 standby 20 preempt`,
      S1: `
# VLANs, desks and two uplinks
vlan 10
 name AGENTS
vlan 20
 name TRAINING
interface range F0/1-12
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
interface range F0/13-24
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
interface range G0/1-2
 switchport mode trunk`,
    },
    test: ["`show standby brief`: MLS1 is Active for 10, and MLS2 for 20.", "Run `ping -t 10.30.20.11` on PC1 and delete the cable from MLS1 to S1. The pings return. Put it back before you save."],
    hints: ["Do it in this order: VLANs, trunks, spanning tree, addresses, HSRP."],
    ask: [["What happens when the root is on MLS2 and the gateway on MLS1?", "Traffic goes to MLS2 first and then across to MLS1. It works, but takes a detour over the link between the cores."], ["What is still without a spare?", "S1 and the single cable to each desk. That is normal: a broken desk switch affects 24 people and not everybody."]],
  },
  {
    slug: "build-secure-branch", title: "Build: a branch that passes the audit", topic: "tickets", level: 3, minutes: 90,
    client: "An insurance company opens a small branch, and the auditors come on the first day. They have a list: SSH only, no shared passwords, unused ports off, one device per port, devices managed from one PC, and all messages sent to a log server.",
    needs: ["VLAN 10 STAFF and VLAN 99 MGMT", "SSH only, and only from the management network 10.40.99.0/24", "Desk ports have port security, and unused ports are off", "R1 and S1 send their messages to 10.40.99.5"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, SRV1 Server",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/23", "SRV1 F0 - S1 F0/24"],
    hosts: ["PC1 10.40.10.11/24 10.40.10.1", "PC2 10.40.99.10/24 10.40.99.1", "SRV1 10.40.99.5/24 10.40.99.1"],
    config: {
      R1: `
# Gateways
hostname R1
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.40.10.1 255.255.255.0
interface G0/0.99
 encapsulation dot1q 99
 ip address 10.40.99.1 255.255.255.0
# Passwords, user and keys
enable secret Audit-Ready-1
service password-encryption
ip domain-name branch.local
username auditor privilege 15 secret Check-List-2
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
# Login only from management
access-list 9 permit 10.40.99.0 0.0.0.255
line vty 0 4
 access-class 9 in
 login local
 transport input ssh
# Log
service timestamps log datetime msec
logging host 10.40.99.5
banner motd #Authorised staff only. All access is logged.#`,
      S1: `
# VLANs and trunk
hostname S1
vlan 10
 name STAFF
vlan 99
 name MGMT
interface G0/1
 switchport mode trunk
# Desk ports
interface range F0/1-8
 switchport mode access
 switchport access vlan 10
 switchport port-security maximum 1
 switchport port-security violation shutdown
 switchport port-security mac-address sticky
 switchport port-security
 spanning-tree portfast
 spanning-tree bpduguard enable
# Management ports
interface range F0/23-24
 switchport mode access
 switchport access vlan 99
# Everything else is off
interface range F0/9-22
 shutdown
# Management address
interface vlan 99
 ip address 10.40.99.2 255.255.255.0
 no shutdown
ip default-gateway 10.40.99.1
# Passwords, user and keys
enable secret Audit-Ready-1
service password-encryption
ip domain-name branch.local
username auditor privilege 15 secret Check-List-2
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
# Login only from management
access-list 9 permit 10.40.99.0 0.0.0.255
line vty 0 15
 access-class 9 in
 login local
 transport input ssh
# Log
service timestamps log datetime msec
logging host 10.40.99.5`,
    },
    test: ["PC2: `ssh -l auditor 10.40.99.1` works.", "PC1: the same command is refused.", "On SRV1, under Services, SYSLOG, messages arrive."],
    hints: ["Set up the network first and test it. Then add one protection at a time.", "Keep the console open while you change the login lines."],
    ask: [["The auditor asks for proof that unused ports are off. What do you show?", "The output of `show interfaces status`. The unused ports say disabled."], ["Which item on the list helps most after an attack?", "The log on another machine. It shows what happened, even when the attacker wiped the router."]],
  },
  {
    slug: "build-school", title: "Build: the school network", topic: "tickets", level: 3, minutes: 120,
    client: "The last job. A school has two buildings. Building A has a layer 3 switch, the servers and the internet line. Building B has a router of its own. Teachers and pupils are apart, pupils can not reach teachers, and every PC gets its address and its DNS server without help. The page `timetable.school.local` has to open everywhere.",
    needs: ["Building A: VLAN 10 TEACHERS, 20 PUPILS, 30 SERVERS on MLS1", "Building B: 10.50.40.0/24 behind R2", "OSPF joins MLS1, R1 and R2", "SRV1 gives DNS and the page, and hands out addresses", "Pupils can not reach teachers", "Everybody reaches 8.8.8.8 behind one public address"],
    devices: "ISP1 2911, R1 2911, R2 2911, MLS1 3560, S2 2960, SRV1 Server, PC1 PC, PC2 PC, PC3 PC",
    links: ["ISP1 G0/1 - R1 G0/2", "R1 G0/0 - MLS1 G0/1", "R1 G0/1 - R2 G0/1", "R2 G0/0 - S2 G0/1", "SRV1 F0 - MLS1 F0/24", "PC1 F0 - MLS1 F0/1", "PC2 F0 - MLS1 F0/9", "PC3 F0 - S2 F0/1"],
    hosts: ["SRV1 10.50.30.5/24 10.50.30.1", "PC1 dhcp", "PC2 dhcp", "PC3 dhcp"],
    config: {
      ISP1: `
# The provider
interface loopback 0
 ip address 8.8.8.8 255.255.255.255
interface G0/1
 ip address 203.0.113.1 255.255.255.248
 no shutdown`,
      MLS1: `
# VLANs and ports
vlan 10
 name TEACHERS
vlan 20
 name PUPILS
vlan 30
 name SERVERS
interface range F0/1-8
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
interface range F0/9-16
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
interface F0/24
 switchport mode access
 switchport access vlan 30
# The rule for pupils
ip access-list extended PUPILS-IN
 deny ip 10.50.20.0 0.0.0.255 10.50.10.0 0.0.0.255
 permit ip any any
# Gateways, with the relay to the server
ip routing
interface vlan 10
 ip address 10.50.10.1 255.255.255.0
 ip helper-address 10.50.30.5
interface vlan 20
 ip address 10.50.20.1 255.255.255.0
 ip helper-address 10.50.30.5
 ip access-group PUPILS-IN in
interface vlan 30
 ip address 10.50.30.1 255.255.255.0
# Link to R1 and routing
interface G0/1
 no switchport
 ip address 10.50.0.2 255.255.255.252
router ospf 1
 router-id 3.3.3.3
 network 10.50.0.0 0.0.255.255 area 0`,
      R1: `
# Inside
interface G0/0
 ip address 10.50.0.1 255.255.255.252
 ip nat inside
 no shutdown
interface G0/1
 ip address 10.50.0.5 255.255.255.252
 ip nat inside
 no shutdown
# Outside
interface G0/2
 ip address 203.0.113.2 255.255.255.248
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
# Routing
router ospf 1
 router-id 1.1.1.1
 network 10.50.0.0 0.0.255.255 area 0
 default-information originate
# Internet for everybody
access-list 1 permit 10.50.0.0 0.0.255.255
ip nat inside source list 1 interface G0/2 overload`,
      R2: `
# Building B, with the relay to the server
interface G0/0
 ip address 10.50.40.1 255.255.255.0
 ip helper-address 10.50.30.5
 no shutdown
interface G0/1
 ip address 10.50.0.6 255.255.255.252
 no shutdown
# Routing
router ospf 1
 router-id 2.2.2.2
 network 10.50.0.0 0.0.255.255 area 0`,
    },
    services: { SRV1: ["dhcp 10.50.10.1 10.50.10.50", "dhcp 10.50.20.1 10.50.20.50", "dhcp 10.50.40.1 10.50.40.50", "dns timetable.school.local 10.50.30.5", "http"] },
    test: ["All PCs get an address and open `http://timetable.school.local`.", "PC2 can not ping PC1. PC3 can.", "All PCs ping 8.8.8.8."],
    hints: ["Build it in this order: building A, the servers, R1 and the internet, R2, and the rule for pupils last.", "Put 10.50.30.5 as the DNS server in every pool."],
    ask: [["PC3 gets no address, but the PCs in building A do. Where do you start?", "Give PC3 a fixed address and ping 10.50.30.5. If that works, look at the relay on R2 and the pool. If not, look at OSPF."], ["You have an hour with the head teacher. What do you hand over?", "A drawing, the address plan, the passwords in a sealed envelope, a list of who to call, and what you would improve next."]],
  },
];
