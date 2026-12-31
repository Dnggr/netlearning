import type { Job } from "../types.ts";

export const switching: Job[] = [
  {
    slug: "lock-the-switch", title: "Lock the switch", topic: "switching", level: 1, minutes: 20,
    client: "A cleaner at an accountant's office found a blue cable on the switch, plugged in a laptop out of curiosity, and was in. No password was asked for. The owner was not amused. You put passwords on the console and on admin mode, and make sure that they can not be read in the settings.",
    needs: ["Admin mode has a password", "The console asks for a password and logs off after 5 minutes", "No password can be read in plain text"],
    devices: "S1 2960, PC1 PC",
    links: ["PC1 F0 - S1 F0/1"],
    hosts: ["PC1 192.168.11.10/24"],
    config: { S1: `
# Protect admin mode
hostname S1
enable secret Ledger-Lock-9
# Protect the console
line console 0
 password Blue-Cable-7
 login
 exec-timeout 5 0
# Hide the passwords
service password-encryption` },
    test: ["Leave the switch with `exit` until you see \"Press RETURN\". It should now ask for a password twice: once to get in, and once for `enable`."],
    hints: ["`password` alone does nothing. The line also needs `login`."],
    ask: [["Why `enable secret` and not `enable password`?", "The secret is stored as a strong hash. The other one is plain text, or a weak code that is easy to undo."], ["Can you check that the right password was set by reading the settings?", "No, and that is the point. This checker can not either: it only sees that there is one."]],
  },
  {
    slug: "ssh-switch", title: "Remote login, done safely", topic: "switching", level: 2, minutes: 30,
    client: "An auditor watched the traffic at a pharmacy for ten minutes and wrote the admin password of the switch on a sticky note. It had been sent by Telnet. The pharmacy wants remote login with SSH only, and a named user instead of a shared password.",
    needs: ["SSH version 2 only, no Telnet", "The user is `netadmin`", "S1 can be managed at 192.168.12.2"],
    devices: "S1 2960, PC1 PC",
    links: ["PC1 F0 - S1 F0/1"],
    hosts: ["PC1 192.168.12.10/24"],
    config: { S1: `
# Name, domain and address
hostname S1
ip domain-name pharmacy.local
interface vlan 1
 ip address 192.168.12.2 255.255.255.0
 no shutdown
# Make the keys
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
# Add a user
username netadmin privilege 15 secret Pill-Box-42
# Allow SSH only
line vty 0 15
 login local
 transport input ssh` },
    test: ["On PC1: `ssh -l netadmin 192.168.12.2` works.", "On PC1: `telnet 192.168.12.2` is refused."],
    hints: ["The keys need a host name and a domain name first.", "If the long key command is refused, type `crypto key generate rsa` and answer 2048."],
    ask: [["What are the three things that SSH needs before it starts?", "A host name, a domain name and a pair of keys. For the login itself it also needs a user."], ["Why a user name for each person?", "The log then shows who did what, and when someone leaves you remove one account instead of changing a password that everybody knows."]],
  },
  {
    slug: "spare-sockets", title: "The spare sockets in the lobby", topic: "switching", level: 1, minutes: 20,
    client: "A hotel has network sockets in the lobby that nobody uses. A guest plugged in a laptop and saw the booking system. Two sockets are really needed. All the others should be dead until somebody asks for them.",
    needs: ["F0/1 and F0/2 stay in use, as access ports", "F0/3 to F0/24 are off and in a VLAN that leads nowhere"],
    devices: "S1 2960, PC1 PC, PC2 PC",
    links: ["PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.13.11/24", "PC2 192.168.13.12/24"],
    config: { S1: `
# Make a dead end
vlan 999
 name UNUSED
# The two ports in use
interface range F0/1-2
 switchport mode access
# Shut the rest
interface range F0/3-24
 description Not in use
 switchport mode access
 switchport access vlan 999
 shutdown` },
    test: ["PC1 can ping 192.168.13.12.", "Move PC2 to F0/8: the light stays red. Move it back before you save."],
    hints: ["`interface range F0/3-24` changes 22 ports at once."],
    ask: [["The ports are off. Why also move them to VLAN 999?", "If somebody turns one on by mistake, it still leads nowhere. Two locks are better than one."], ["How does a new user get a working port?", "They ask, and you set the right VLAN and type `no shutdown`. So you always know what is connected."]],
  },
  {
    slug: "one-till-per-port", title: "One till per port", topic: "switching", level: 2, minutes: 25,
    client: "A supermarket has tills that handle card payments. The card company demands that nothing else can use those ports. The switch should learn the till that is there now, keep it, and shut the port when anything else is plugged in.",
    needs: ["F0/1 and F0/2 accept one device each", "The device is remembered", "A stranger shuts the port"],
    devices: "S1 2960, PC1 PC, PC2 PC",
    links: ["PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.14.11/24", "PC2 192.168.14.12/24"],
    config: { S1: `
# Guard the ports of the tills
interface range F0/1-2
 switchport mode access
 switchport port-security maximum 1
 switchport port-security violation shutdown
 switchport port-security mac-address sticky
 switchport port-security` },
    test: ["Ping from PC1 to PC2, so that the switch learns both.", "`show port-security interface F0/1` says Enabled and Secure-up."],
    hints: ["Port security only works on an access port.", "The last line, with nothing after it, is the one that turns it on."],
    ask: [["A till breaks and is replaced. Why does the new one not work?", "Its MAC address is different, so the port shuts. Remove the old address, then type `shutdown` and `no shutdown`."], ["Can someone get round this?", "Yes, by copying the MAC address of the till. It stops accidents and curious people, not a skilled attacker."]],
  },
  {
    slug: "phone-and-pc", title: "A phone and a PC on one socket", topic: "switching", level: 2, minutes: 25,
    client: "A call centre has one socket per desk. The phone is plugged in to the wall and the PC in to the phone, so the switch sees two devices. Last month one stray laptop shut a port and an agent sat idle for an hour. The manager wants the stranger blocked but the desk kept alive.",
    needs: ["Two devices are allowed on F0/1 to F0/10", "A third is blocked, and the port stays on"],
    devices: "S1 2960, PC1 PC, PC2 PC",
    links: ["PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.15.11/24", "PC2 192.168.15.12/24"],
    config: { S1: `
# Two devices per desk
interface range F0/1-10
 switchport mode access
 switchport port-security maximum 2
 switchport port-security violation restrict
 switchport port-security mac-address sticky
 switchport port-security` },
    test: ["`show port-security` lists ten ports with a maximum of 2 and the action Restrict."],
    hints: ["There are three reactions: protect, restrict and shutdown. Only restrict drops the traffic, counts it and keeps the port on."],
    ask: [["What is the difference between protect and restrict?", "Both drop the stranger's traffic. Restrict also counts it and writes to the log, so you find out."], ["When is shutdown the better choice?", "Where a stranger is a serious matter, as with card payments. There a dead port is better than a quiet warning."]],
  },
  {
    slug: "slow-mornings", title: "Slow mornings", topic: "switching", level: 1, minutes: 15,
    client: "At a school, new PCs start in ten seconds but have no network for another half a minute. Pupils see \"no internet\" and call for help. The switch is checking for loops before it lets each port work. On ports with one PC, that wait is not needed.",
    needs: ["F0/1 to F0/20 pass traffic at once", "The cable to the other switch keeps its loop check"],
    devices: "S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["S1 G0/1 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1"],
    hosts: ["PC1 192.168.16.11/24", "PC2 192.168.16.12/24"],
    config: {
      S1: `
# Fast start for the PCs
interface range F0/1-20
 switchport mode access
 spanning-tree portfast`,
      S2: `
# Fast start for the PCs
interface range F0/1-20
 switchport mode access
 spanning-tree portfast`,
    },
    test: ["Unplug PC1 and plug it in again. The light turns green at once."],
    hints: ["The warning that appears is there to stop you from using it between switches. You leave G0/1 alone, so that is fine."],
    ask: [["Why never use this on a cable between switches?", "The port would pass traffic before the loop check. If there is a loop, the network can melt down in seconds."], ["Why does the wait hurt DHCP?", "The PC asks for an address while the port is still silent. It gives up and takes a 169.254 address."]],
  },
  {
    slug: "switch-under-desk", title: "The switch under the desk", topic: "switching", level: 2, minutes: 25,
    client: "An employee at a newspaper needed more sockets, so they brought a switch from home. Both ends of one cable ended up in it, and the whole floor went down on deadline day. The editor wants ports that shut by themselves when a switch appears behind them.",
    needs: ["F0/1 to F0/24 start fast", "They shut when they hear another switch", "The uplink G0/1 is left alone"],
    devices: "S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["S1 G0/1 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1"],
    hosts: ["PC1 192.168.17.11/24", "PC2 192.168.17.12/24"],
    config: { S1: `
# Guard the desk ports
interface range F0/1-24
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
# Label the uplink
interface G0/1
 description Uplink to S2, no guard here` },
    test: ["Join F0/20 of S1 to a spare switch: the port turns red. Remove the spare switch before you save."],
    hints: ["Switches announce themselves with messages called BPDUs. A PC never sends them."],
    ask: [["How do you bring a port back after this?", "Remove the switch, then type `shutdown` and `no shutdown` on the port."], ["What would happen with the guard on G0/1?", "S2 sends BPDUs, so the uplink would shut, and everyone behind S2 would be offline."]],
  },
  {
    slug: "who-is-root", title: "Choose the boss of the switches", topic: "switching", level: 2, minutes: 30,
    client: "A publisher has three switches in a triangle. The oldest one, in a broom cupboard, was chosen as the centre of the network by chance, so all traffic goes through it. You make the new switch S1 the centre, with S2 to take over if it fails.",
    needs: ["S1 is the root for VLAN 1", "S2 is next in line", "The triangle stays, as a spare path"],
    devices: "S1 2960, S2 2960, S3 2960, PC1 PC, PC2 PC",
    links: ["S1 G0/1 - S2 G0/1", "S1 G0/2 - S3 G0/1", "S2 G0/2 - S3 G0/2", "PC1 F0 - S2 F0/1", "PC2 F0 - S3 F0/1"],
    hosts: ["PC1 192.168.18.11/24", "PC2 192.168.18.12/24"],
    config: {
      S1: `
# First choice
spanning-tree vlan 1 priority 4096`,
      S2: `
# Second choice
spanning-tree vlan 1 priority 8192`,
    },
    test: ["On S1: `show spanning-tree` says \"This bridge is the root\".", "One light in the triangle is orange. That is the spare path."],
    hints: ["The lowest number wins. The number has to be a multiple of 4096.", "`spanning-tree vlan 1 root primary` also works in real life, but type the numbers here so that the result is always the same."],
    ask: [["What decides when all priorities are the same?", "The lowest MAC address, which is often the oldest switch. That is why nobody should leave it to chance."], ["What happens to the orange port when a cable breaks?", "It starts to pass traffic. With the old spanning tree that takes up to 50 seconds."]],
  },
  {
    slug: "quick-recovery", title: "Back in a blink", topic: "switching", level: 2, minutes: 25,
    client: "A stock trading desk lost its network for 40 seconds when someone pulled a cable, although there was a spare one. In that time a trade went wrong. The spare path has to take over in about a second.",
    needs: ["All three switches use rapid spanning tree", "S1 is the root"],
    devices: "S1 2960, S2 2960, S3 2960, PC1 PC, PC2 PC",
    links: ["S1 G0/1 - S2 G0/1", "S1 G0/2 - S3 G0/1", "S2 G0/2 - S3 G0/2", "PC1 F0 - S2 F0/1", "PC2 F0 - S3 F0/1"],
    hosts: ["PC1 192.168.19.11/24", "PC2 192.168.19.12/24"],
    config: {
      S1: `
# Rapid spanning tree, and the root
spanning-tree mode rapid-pvst
spanning-tree vlan 1 priority 4096`,
      S2: `
# Rapid spanning tree
spanning-tree mode rapid-pvst`,
      S3: `
# Rapid spanning tree
spanning-tree mode rapid-pvst`,
    },
    test: ["Run `ping -t 192.168.19.12` on PC1 and delete a cable that is in use. At most a packet or two is lost. Put the cable back before you save."],
    hints: ["Change all the switches. One old switch slows its neighbours down."],
    ask: [["Why is the old spanning tree so slow?", "It waits on timers to be sure that there is no loop. The rapid one asks its neighbour and gets an answer."], ["Do rapid and old switches work together?", "Yes, but the link to the old switch works at the old speed."]],
  },
  {
    slug: "two-cables-one-link", title: "Two cables that act as one", topic: "switching", level: 2, minutes: 30,
    client: "A video company moves large files between two switches. They bought a second cable to double the speed, but nothing changed: spanning tree blocks it. You join both cables in to one link with LACP, so that both are used.",
    needs: ["G0/1 and G0/2 form one bundle on both switches", "LACP is active on both sides", "The bundle is a trunk"],
    devices: "S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["S1 G0/1 - S2 G0/1", "S1 G0/2 - S2 G0/2", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1"],
    hosts: ["PC1 192.168.21.11/24", "PC2 192.168.21.12/24"],
    config: {
      S1: `
# Bundle the two ports
interface range G0/1-2
 channel-group 1 mode active
# Set up the bundle
interface port-channel 1
 switchport mode trunk`,
      S2: `
# Bundle the two ports
interface range G0/1-2
 channel-group 1 mode active
# Set up the bundle
interface port-channel 1
 switchport mode trunk`,
    },
    test: ["`show etherchannel summary` says Po1(SU), with a P next to both ports."],
    hints: ["Both ports must have the same settings before you bundle them.", "Set the trunk on the bundle and not on the single ports."],
    ask: [["One of the cables breaks. What do users notice?", "Nothing, apart from less speed. The bundle keeps going with the other cable."], ["Is one single copy now twice as fast?", "No. Each conversation stays on one cable. Two copies by different PCs can use one cable each."]],
  },
  {
    slug: "pagp-bundle", title: "A bundle for the older switches", topic: "switching", level: 2, minutes: 25,
    client: "A museum has two Cisco switches that were set up with PAgP, Cisco's own bundle protocol. The museum's rules say to stay with it until the switches are replaced. One end was wiped by accident, and you have to set up both again, the same way.",
    needs: ["F0/23 and F0/24 form bundle 2 with PAgP", "One side asks, and the other side waits"],
    devices: "S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["S1 F0/23 - S2 F0/23", "S1 F0/24 - S2 F0/24", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1"],
    hosts: ["PC1 192.168.22.11/24", "PC2 192.168.22.12/24"],
    config: {
      S1: `
# The side that asks
interface range F0/23-24
 channel-group 2 mode desirable
interface port-channel 2
 switchport mode trunk`,
      S2: `
# The side that waits
interface range F0/23-24
 channel-group 2 mode auto
interface port-channel 2
 switchport mode trunk`,
    },
    test: ["`show etherchannel summary` shows PAgP and Po2(SU)."],
    hints: ["PAgP uses the words desirable and auto. LACP uses active and passive."],
    ask: [["What happens with `auto` on both sides?", "Both wait for the other to ask, so no bundle is made."], ["What happens with `active` on one side and `desirable` on the other?", "They speak different protocols, so no bundle is made either."]],
  },
  {
    slug: "rogue-dhcp", title: "The home router in the meeting room", topic: "switching", level: 3, minutes: 35,
    client: "Someone at a consulting firm plugged a home router in to a meeting room socket for better Wi-Fi. It began to hand out addresses, and half the office went offline. You tell the switch which port the real DHCP server is on, so that answers from anywhere else are thrown away.",
    needs: ["DHCP snooping watches VLAN 1", "Only G0/1, where the router is, may answer", "The PCs get their address from R1"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 dhcp", "PC2 dhcp"],
    config: {
      R1: `
# The real DHCP server
interface G0/0
 ip address 192.168.23.1 255.255.255.0
 no shutdown
ip dhcp excluded-address 192.168.23.1 192.168.23.20
ip dhcp pool OFFICE
 network 192.168.23.0 255.255.255.0
 default-router 192.168.23.1`,
      S1: `
# Trust only the port of the router
interface G0/1
 ip dhcp snooping trust
# Limit the desk ports
interface range F0/1-24
 ip dhcp snooping limit rate 10
# Turn snooping on
no ip dhcp snooping information option
ip dhcp snooping vlan 1
ip dhcp snooping`,
    },
    test: ["Set PC1 to DHCP. It gets 192.168.23.21 or higher.", "`show ip dhcp snooping binding` lists both PCs."],
    hints: ["Set the trusted port first. Otherwise you cut off the real server when you turn snooping on.", "The option line is needed because the router refuses requests with the extra option in them."],
    ask: [["What does a rogue DHCP server do to its victims?", "It can name itself as the gateway or the DNS server. All their traffic then passes through it."], ["Why limit the number of requests?", "One laptop could ask for every address in the pool, and leave nothing for the others."]],
  },
  {
    slug: "kiosk", title: "The public information screen", topic: "switching", level: 3, minutes: 35,
    client: "A town hall puts an information screen in the entrance, day and night, with the network socket in reach of everyone. The safety officer wants every lock that the switch has on that one port. The staff port next to it stays normal.",
    needs: ["F0/10 accepts only the screen, and shuts for anything else", "It never becomes a trunk", "It shuts when a switch appears"],
    devices: "S1 2960, PC1 PC, PC2 PC",
    links: ["PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/10"],
    hosts: ["PC1 192.168.24.11/24", "PC2 192.168.24.99/24"],
    config: { S1: `
# Every lock on one port
interface F0/10
 description Public screen, entrance
 switchport mode access
 switchport nonegotiate
 switchport port-security maximum 1
 switchport port-security violation shutdown
 switchport port-security mac-address sticky
 switchport port-security
 spanning-tree portfast
 spanning-tree bpduguard enable
 no cdp enable
# The staff port
interface F0/1
 description Staff
 switchport mode access` },
    test: ["`show port-security interface F0/10` says Secure-up.", "`show cdp interface F0/10` shows nothing."],
    hints: ["PC2 stands in for the screen."],
    ask: [["What does CDP give away?", "The name, model and software version of the switch. That tells an attacker which holes to look for."], ["What is still missing here?", "The screen is in the same network as the staff. It should have a VLAN of its own, which is what the next group of activities is about."]],
  },
  {
    slug: "label-everything", title: "Take over a mystery switch", topic: "switching", level: 1, minutes: 25,
    client: "Your company takes over the network of a garden centre. The old administrator left no notes. Your first visit is not about improving anything. It is about leaving the switch with a name, an address, labels and correct log times, so that the next visit takes ten minutes and not two hours.",
    needs: ["The name is GARDEN-SW1 and the address 192.168.25.2", "All four used ports have labels", "Log messages have a time"],
    devices: "GARDEN-SW1 2960, R1 2911, PC1 PC, PC2 PC, PRN1 Printer",
    links: ["R1 G0/0 - GARDEN-SW1 G0/1", "PC1 F0 - GARDEN-SW1 F0/1", "PC2 F0 - GARDEN-SW1 F0/2", "PRN1 F0 - GARDEN-SW1 F0/3"],
    hosts: ["PC1 192.168.25.11/24 192.168.25.1", "PC2 192.168.25.12/24 192.168.25.1", "PRN1 192.168.25.50/24 192.168.25.1"],
    config: {
      R1: `
# Gateway
interface G0/0
 ip address 192.168.25.1 255.255.255.0
 no shutdown`,
      "GARDEN-SW1": `
# Name and address
hostname GARDEN-SW1
service timestamps log datetime msec
interface vlan 1
 ip address 192.168.25.2 255.255.255.0
 no shutdown
ip default-gateway 192.168.25.1
# Labels
interface G0/1
 description Router R1
interface F0/1
 description Checkout
interface F0/2
 description Office
interface F0/3
 description Label printer`,
    },
    test: ["From PC1: `ping 192.168.25.2`.", "`show mac address-table` tells you which device is behind which port."],
    hints: ["In real life you find out what is on a port with `show mac address-table` and `show cdp neighbors`, and not by pulling cables."],
    ask: [["Why change so little on the first visit?", "You do not know yet what depends on what. Write it down first and improve it later."], ["Which command shows the neighbouring Cisco devices?", "`show cdp neighbors`. With `detail` at the end it also shows their addresses."]],
  },
  {
    slug: "two-roots", title: "Share the load between two switches", topic: "switching", level: 3, minutes: 40,
    client: "A university library has two strong switches, S1 and S2, and S3 with the reading room behind it. For every VLAN the traffic goes through S1, while S2 does nothing. You make S1 the centre for staff and S2 the centre for students, each the backup of the other.",
    needs: ["VLAN 10 STAFF and VLAN 20 STUDENTS on all three", "S1 is root for 10, S2 is root for 20", "All links between the switches are trunks"],
    devices: "S1 2960, S2 2960, S3 2960, PC1 PC, PC2 PC, PC3 PC, PC4 PC",
    links: ["S1 G0/1 - S2 G0/1", "S1 G0/2 - S3 G0/1", "S2 G0/2 - S3 G0/2", "PC1 F0 - S3 F0/1", "PC2 F0 - S3 F0/2", "PC3 F0 - S1 F0/1", "PC4 F0 - S2 F0/1"],
    hosts: ["PC1 10.10.10.11/24", "PC2 10.10.20.11/24", "PC3 10.10.10.12/24", "PC4 10.10.20.12/24"],
    config: {
      S1: `
# VLANs and trunks
vlan 10
 name STAFF
vlan 20
 name STUDENTS
interface range G0/1-2
 switchport mode trunk
interface F0/1
 switchport mode access
 switchport access vlan 10
# Root for staff
spanning-tree vlan 10 priority 4096
spanning-tree vlan 20 priority 8192`,
      S2: `
# VLANs and trunks
vlan 10
 name STAFF
vlan 20
 name STUDENTS
interface range G0/1-2
 switchport mode trunk
interface F0/1
 switchport mode access
 switchport access vlan 20
# Root for students
spanning-tree vlan 20 priority 4096
spanning-tree vlan 10 priority 8192`,
      S3: `
# VLANs, trunks and desks
vlan 10
 name STAFF
vlan 20
 name STUDENTS
interface range G0/1-2
 switchport mode trunk
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20`,
    },
    test: ["On S3, `show spanning-tree vlan 10` and `vlan 20` block a different port.", "PC1 pings 10.10.10.12, and PC2 pings 10.10.20.12."],
    hints: ["Each VLAN has its own spanning tree, so each can have its own root."],
    ask: [["What is gained by two roots?", "Both uplinks of S3 carry traffic: one for staff, the other for students. With one root, one uplink would be idle."], ["S1 fails. What happens to staff?", "S2 has the next lowest priority for VLAN 10, so it takes over."]],
  },
];
