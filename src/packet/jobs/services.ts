import type { Job } from "../types.ts";

const isp = (net: string) => `
# The provider, with a loopback as the internet
interface loopback 0
 ip address 8.8.8.8 255.255.255.255
interface G0/1
 ip address ${net}.1 255.255.255.248
 no shutdown`;

export const services: Job[] = [
  {
    slug: "first-dhcp", title: "Addresses that hand themselves out", topic: "services", level: 1, minutes: 25,
    client: "A café has PCs at its tables. The owner types in addresses by hand, and twice gave two PCs the same one. The router can do that job. The first ten addresses are for the printer and other things that never move.",
    needs: ["R1 hands out addresses in 192.168.1.0/24", "192.168.1.1 to 192.168.1.10 are never handed out", "Clients get a gateway and a DNS server"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, PRN1 Printer",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2", "PRN1 F0 - S1 F0/3"],
    hosts: ["PC1 dhcp", "PC2 dhcp", "PRN1 192.168.1.5/24 192.168.1.1"],
    config: { R1: `
# The gateway
interface G0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
# Keep the first ten back
ip dhcp excluded-address 192.168.1.1 192.168.1.10
# The pool
ip dhcp pool CAFE
 network 192.168.1.0 255.255.255.0
 default-router 192.168.1.1
 dns-server 8.8.8.8` },
    test: ["Set PC1 to DHCP: it gets 192.168.1.11 or higher.", "`show ip dhcp binding` on R1 lists both PCs."],
    hints: ["Keep the ten addresses back before you make the pool, or one may already be gone."],
    ask: [["A PC shows 169.254.10.20. What does that tell you?", "It asked for an address and nobody answered. The PC then made one up, which leads nowhere."], ["Why does the printer keep a fixed address?", "All PCs have it in their settings. If it moved, nobody could print."]],
  },
  {
    slug: "two-pools", title: "One router, two pools", topic: "services", level: 2, minutes: 30,
    client: "A driving school has a classroom and an office, each on its own port of the router. Both want automatic addresses. The router has to know which pool belongs to which room.",
    needs: ["The classroom gets 10.1.1.0/24, the office gets 10.1.2.0/24", "The first 20 of each network are kept back"],
    devices: "R1 2911, S1 2960, S2 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - S2 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1"],
    hosts: ["PC1 dhcp", "PC2 dhcp"],
    config: { R1: `
# Gateways
interface G0/0
 ip address 10.1.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.1.2.1 255.255.255.0
 no shutdown
# Kept back
ip dhcp excluded-address 10.1.1.1 10.1.1.20
ip dhcp excluded-address 10.1.2.1 10.1.2.20
# Classroom
ip dhcp pool CLASSROOM
 network 10.1.1.0 255.255.255.0
 default-router 10.1.1.1
 dns-server 8.8.8.8
# Office
ip dhcp pool OFFICE
 network 10.1.2.0 255.255.255.0
 default-router 10.1.2.1
 dns-server 8.8.8.8` },
    test: ["PC1 gets 10.1.1.21 and PC2 gets 10.1.2.21.", "PC1 pings the address of PC2."],
    hints: ["Each pool needs its own gateway. Copying the first pool and forgetting to change it is a classic mistake."],
    ask: [["How does R1 know which pool to use?", "It looks at the port where the request came in, and takes the pool with the same network."], ["The office pool has the gateway of the classroom. What do users see?", "They get an address and reach each other, but nothing outside. It looks like an internet fault."]],
  },
  {
    slug: "dhcp-far-away", title: "The DHCP server in another building", topic: "services", level: 2, minutes: 35,
    client: "A town keeps all its servers in the town hall. The fire station across the road has only a router and a switch, and its PCs should get their addresses from the server in the town hall. But a request for an address does not cross a router by itself.",
    needs: ["SRV1 has a pool for 172.16.2.0/24, starting at .50", "R1 passes the requests on"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, SRV1 Server",
    links: ["R1 G0/0 - SRV1 F0", "R1 G0/1 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["SRV1 172.16.1.10/24 172.16.1.1", "PC1 dhcp", "PC2 dhcp"],
    config: { R1: `
# Town hall
interface G0/0
 ip address 172.16.1.1 255.255.255.0
 no shutdown
# Fire station, with the relay
interface G0/1
 ip address 172.16.2.1 255.255.255.0
 ip helper-address 172.16.1.10
 no shutdown` },
    services: { SRV1: ["dhcp 172.16.2.1 172.16.2.50"] },
    test: ["PC1 gets 172.16.2.50 or higher."],
    hints: ["The relay goes on the port where the PCs are, not where the server is.", "On the server, add a new pool for 172.16.2.0. The pool with the name serverPool is for the server's own network."],
    ask: [["Why does the request not cross the router?", "It is a broadcast, as the PC knows nobody yet. Routers do not pass broadcasts on."], ["How does the server know which network the PC is in?", "The router writes the address of its own port, 172.16.2.1, in the request."]],
  },
  {
    slug: "dhcp-per-vlan", title: "A pool for every VLAN", topic: "services", level: 2, minutes: 45,
    client: "A youth hostel has a VLAN for staff and one for guests, over one cable to the router. People come and go every day, so all of them should get addresses by themselves, each from the right network.",
    needs: ["VLAN 10 STAFF: 192.168.10.0/24, VLAN 20 GUESTS: 192.168.20.0/24", "R1 is the gateway and the DHCP server for both"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/11"],
    hosts: ["PC1 dhcp", "PC2 dhcp"],
    config: {
      S1: `
# VLANs, ports and trunk
vlan 10
 name STAFF
vlan 20
 name GUESTS
interface range F0/1-10
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
interface range F0/11-24
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
interface G0/1
 switchport mode trunk`,
      R1: `
# Gateways
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 192.168.10.1 255.255.255.0
interface G0/0.20
 encapsulation dot1q 20
 ip address 192.168.20.1 255.255.255.0
# Kept back
ip dhcp excluded-address 192.168.10.1 192.168.10.9
ip dhcp excluded-address 192.168.20.1 192.168.20.9
# Pools
ip dhcp pool STAFF
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 8.8.8.8
ip dhcp pool GUESTS
 network 192.168.20.0 255.255.255.0
 default-router 192.168.20.1
 dns-server 8.8.8.8`,
    },
    test: ["PC1 gets 192.168.10.10, and PC2 gets 192.168.20.10."],
    hints: ["If only one VLAN gets addresses, first test with a fixed address if its gateway answers. Then look at the pool."],
    ask: [["A guest gets an address from the staff network. Where is the mistake?", "On the switch. The port is in VLAN 10, so the router can not know that this is a guest."], ["Should guests have a shorter lease than staff?", "Yes. Guests leave after a day, and a short lease gives their address back soon."]],
  },
  {
    slug: "names-not-numbers", title: "Names instead of numbers", topic: "services", level: 1, minutes: 25,
    client: "A kindergarten has a page with the lunch menu on a server. Nobody can remember 10.5.1.10. The staff should type `menu.kita.local`. You set up a DNS server that knows the name.",
    needs: ["DNS1 knows that menu.kita.local is 10.5.1.10", "Both PCs ask DNS1", "The page opens by name"],
    devices: "S1 2960, DNS1 Server, WEB1 Server, PC1 PC, PC2 PC",
    links: ["DNS1 F0 - S1 F0/23", "WEB1 F0 - S1 F0/24", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["DNS1 10.5.1.5/24", "WEB1 10.5.1.10/24", "PC1 10.5.1.21/24 - 10.5.1.5", "PC2 10.5.1.22/24 - 10.5.1.5"],
    services: { DNS1: ["dns menu.kita.local 10.5.1.10"], WEB1: ["http"] },
    test: ["PC1 opens `http://menu.kita.local` in the Web Browser.", "PC1: `nslookup menu.kita.local` answers with 10.5.1.10."],
    hints: ["The DNS service is off at first. Turn it on as well as adding the record.", "Every PC has to know the address of the DNS server."],
    ask: [["The page opens by address but not by name. What do you check?", "The DNS server in the PC's settings, then whether the service is on, then the record."], ["What is an A record?", "A line that ties a name to an IPv4 address. For IPv6 it is called AAAA."]],
  },
  {
    slug: "small-intranet", title: "An intranet for the workshop", topic: "services", level: 2, minutes: 45,
    client: "A carpentry has an office and a workshop, each in its own network. One server does it all: addresses, names and a page with the work orders. In both rooms people should plug in a PC, open `orders.wood.local`, and be done.",
    needs: ["SRV1 hands out addresses for both rooms", "It gives itself as the DNS server", "The page opens by name in both rooms"],
    devices: "R1 2911, S1 2960, S2 2960, SRV1 Server, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - S2 G0/1", "SRV1 F0 - S1 F0/24", "PC1 F0 - S1 F0/1", "PC2 F0 - S2 F0/1"],
    hosts: ["SRV1 10.6.1.5/24 10.6.1.1", "PC1 dhcp", "PC2 dhcp"],
    config: { R1: `
# Office
interface G0/0
 ip address 10.6.1.1 255.255.255.0
 no shutdown
# Workshop, with the relay to the server
interface G0/1
 ip address 10.6.2.1 255.255.255.0
 ip helper-address 10.6.1.5
 no shutdown` },
    services: { SRV1: ["dhcp 10.6.1.1 10.6.1.100", "dhcp 10.6.2.1 10.6.2.100", "dns orders.wood.local 10.6.1.5", "http"] },
    test: ["Set PC2 to DHCP. It gets 10.6.2.100 and the DNS server 10.6.1.5.", "PC2 opens `http://orders.wood.local`."],
    hints: ["Change serverPool so that it starts at 10.6.1.100, and add a second pool for the workshop.", "Fill in the DNS server in both pools."],
    ask: [["SRV1 is switched off for the night. What works in the morning?", "PCs that still have a lease reach each other. New ones get no address, and no name can be opened."], ["Would you put all three services on one server?", "For ten people, yes. For a larger site, a second DNS and DHCP server is worth its price."]],
  },
  {
    slug: "share-one-address", title: "One public address for everybody", topic: "services", level: 2, minutes: 40,
    client: "A hairdresser has one public address from the provider and six devices with private ones. The provider throws private addresses away. The router has to let everyone share the one address.",
    needs: ["192.168.7.0/24 goes out behind the address of G0/1", "R1 has a default route", "The provider has no route to the inside"],
    devices: "R1 2911, ISP1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - ISP1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.7.11/24 192.168.7.1", "PC2 192.168.7.12/24 192.168.7.1"],
    config: {
      ISP1: isp("203.0.113"),
      R1: `
# Inside and outside
interface G0/0
 ip address 192.168.7.1 255.255.255.0
 ip nat inside
 no shutdown
interface G0/1
 ip address 203.0.113.2 255.255.255.248
 ip nat outside
 no shutdown
# The way out
ip route 0.0.0.0 0.0.0.0 203.0.113.1
# Who may share the address
access-list 1 permit 192.168.7.0 0.0.0.255
# Share it
ip nat inside source list 1 interface G0/1 overload`,
    },
    test: ["PC1 and PC2 ping 8.8.8.8.", "`show ip nat translations` on R1 lists both behind 203.0.113.2."],
    hints: ["First test from R1 itself: `ping 8.8.8.8`. If that fails, NAT is not the problem.", "Do not add a route on the ISP to make it work. That hides the fault."],
    ask: [["How does R1 know which PC an answer belongs to?", "By the port number. It gives each talk its own number and keeps a table."], ["You forget the word `overload`. What happens?", "The first PC gets the only address. The others wait until it is free again."]],
  },
  {
    slug: "public-website", title: "Your own server on the internet", topic: "services", level: 2, minutes: 45,
    client: "A pottery hosts its shop page on a server in the back room. The provider gave it a few public addresses. One of them, 203.0.113.3, should always lead to the server. A PC at the provider plays the customer.",
    needs: ["203.0.113.3 always leads to 192.168.9.10", "The page opens from outside by the public address"],
    devices: "R1 2911, ISP1 2911, SRV1 Server, NET1 PC",
    links: ["R1 G0/0 - SRV1 F0", "R1 G0/1 - ISP1 G0/1", "ISP1 G0/0 - NET1 F0"],
    hosts: ["SRV1 192.168.9.10/24 192.168.9.1", "NET1 198.51.100.20/24 198.51.100.1"],
    config: {
      ISP1: `
# The provider, with a customer behind it
interface G0/0
 ip address 198.51.100.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 203.0.113.1 255.255.255.248
 no shutdown`,
      R1: `
# Inside and outside
interface G0/0
 ip address 192.168.9.1 255.255.255.0
 ip nat inside
 no shutdown
interface G0/1
 ip address 203.0.113.2 255.255.255.248
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
# The fixed address of the server
ip nat inside source static 192.168.9.10 203.0.113.3`,
    },
    services: { SRV1: ["http"] },
    test: ["NET1 opens `http://203.0.113.3`."],
    hints: ["In the command the inside address comes first and the public one second."],
    ask: [["Which services of the server can the internet now reach?", "All of them, not just the page. Either open single ports or add an access list."], ["Does the server know its public address?", "No. It only sees its private one. The router swaps them on the way."]],
  },
  {
    slug: "open-one-port", title: "One address, one open door", topic: "services", level: 3, minutes: 50,
    client: "A radio club has only one public address. Its members need the internet, and its web page should be open to all. Nothing else on the server may be reached. You share the address and open just port 80.",
    needs: ["The PCs share the address of G0/1", "Port 80 on 203.0.113.2 leads to 192.168.6.10", "No other port is open"],
    devices: "R1 2911, ISP1 2911, S1 2960, SRV1 Server, PC1 PC, NET1 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - ISP1 G0/1", "ISP1 G0/0 - NET1 F0", "SRV1 F0 - S1 F0/24", "PC1 F0 - S1 F0/1"],
    hosts: ["SRV1 192.168.6.10/24 192.168.6.1", "PC1 192.168.6.20/24 192.168.6.1", "NET1 198.51.100.30/24 198.51.100.1"],
    config: {
      ISP1: `
# The provider
interface G0/0
 ip address 198.51.100.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 203.0.113.1 255.255.255.248
 no shutdown`,
      R1: `
# Inside and outside
interface G0/0
 ip address 192.168.6.1 255.255.255.0
 ip nat inside
 no shutdown
interface G0/1
 ip address 203.0.113.2 255.255.255.248
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
# Share the address
access-list 1 permit 192.168.6.0 0.0.0.255
ip nat inside source list 1 interface G0/1 overload
# Open port 80
ip nat inside source static tcp 192.168.6.10 80 203.0.113.2 80`,
    },
    services: { SRV1: ["http"] },
    test: ["NET1 opens `http://203.0.113.2`.", "PC1 pings 198.51.100.30."],
    hints: ["The port appears twice: once for the server, and once for the public address."],
    ask: [["A second web server is added. Can it use port 80 as well?", "Not on the same public address. Give it another port, such as 8080, or put a reverse proxy in front."], ["PC1 opens `http://203.0.113.2` and it fails, though NET1 can. Is it broken?", "No. From inside, the packet does not cross from inside to outside as NAT expects. Inside, use the private address."]],
  },
  {
    slug: "nat-pool", title: "A handful of public addresses", topic: "services", level: 3, minutes: 45,
    client: "A game café has so many players online that one public address is not enough. The provider gave it four more, 203.0.113.3 to 203.0.113.6. You spread everyone over the four.",
    needs: ["The pool PLAYERS has 203.0.113.3 to 203.0.113.6", "192.168.0.0/23 may use it", "The addresses are shared"],
    devices: "R1 2911, ISP1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - ISP1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.0.11/23 192.168.0.1", "PC2 192.168.1.11/23 192.168.0.1"],
    config: {
      ISP1: isp("203.0.113"),
      R1: `
# Inside and outside
interface G0/0
 ip address 192.168.0.1 255.255.254.0
 ip nat inside
 no shutdown
interface G0/1
 ip address 203.0.113.2 255.255.255.248
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
# The pool and who may use it
ip nat pool PLAYERS 203.0.113.3 203.0.113.6 netmask 255.255.255.248
access-list 1 permit 192.168.0.0 0.0.1.255
# Put them together
ip nat inside source list 1 pool PLAYERS overload`,
    },
    test: ["PC1 and PC2 ping 8.8.8.8.", "`show ip nat translations` shows addresses from the pool."],
    hints: ["A /23 is two /24 networks in one. The mask is 255.255.254.0, and the wildcard is 0.0.1.255."],
    ask: [["PC2 has 192.168.1.11 and the gateway 192.168.0.1. Is that right?", "Yes. In a /23, both are in the same network."], ["How many players can share one address?", "In theory about 65,000 talks at once. In practice one player uses many talks, so plan for a few hundred people."]],
  },
  {
    slug: "same-time", title: "The same time everywhere", topic: "services", level: 2, minutes: 30,
    client: "A bank had a short outage. Each device had another idea of the time, so nobody could say what happened first. All devices should take the time from one server and write it in their logs.",
    needs: ["R1 and S1 take their time from 10.7.1.5", "Log messages have date and time"],
    devices: "R1 2911, S1 2960, SRV1 Server, PC1 PC",
    links: ["R1 G0/0 - S1 G0/1", "SRV1 F0 - S1 F0/24", "PC1 F0 - S1 F0/1"],
    hosts: ["SRV1 10.7.1.5/24 10.7.1.1", "PC1 10.7.1.20/24 10.7.1.1"],
    config: {
      R1: `
# Address
interface G0/0
 ip address 10.7.1.1 255.255.255.0
 no shutdown
# Time
ntp server 10.7.1.5
service timestamps log datetime msec`,
      S1: `
# Address of the switch
interface vlan 1
 ip address 10.7.1.2 255.255.255.0
 no shutdown
# Time
ntp server 10.7.1.5
service timestamps log datetime msec`,
    },
    test: ["`show ntp status` says that the clock is synchronized. This can take a few minutes.", "`show clock` shows the same time on both."],
    hints: ["On SRV1, look under Services, NTP: it has to be On.", "The switch needs an address of its own to ask for the time."],
    ask: [["Why does the exact time matter for security?", "Certificates are valid from one moment to another, and logs from several devices only fit together if their clocks agree."], ["What is a stratum?", "How far a clock is from the source. An atomic clock is 0, the server that reads it is 1, and so on."]],
  },
  {
    slug: "central-log", title: "A log that survives a restart", topic: "services", level: 2, minutes: 30,
    client: "The router of a cold store restarts at night, and by morning its log is empty. The manager wants to know why. You send all messages to a server, where they stay even if the router dies.",
    needs: ["R1 and S1 send their messages to 10.8.1.5", "Messages of all levels are sent", "They have a time"],
    devices: "R1 2911, S1 2960, SRV1 Server",
    links: ["R1 G0/0 - S1 G0/1", "SRV1 F0 - S1 F0/24"],
    hosts: ["SRV1 10.8.1.5/24 10.8.1.1"],
    config: {
      R1: `
# Address
interface G0/0
 ip address 10.8.1.1 255.255.255.0
 no shutdown
# Send the log away
service timestamps log datetime msec
logging host 10.8.1.5
logging trap debugging`,
      S1: `
# Address
interface vlan 1
 ip address 10.8.1.2 255.255.255.0
 no shutdown
# Send the log away
service timestamps log datetime msec
logging host 10.8.1.5
logging trap debugging`,
    },
    test: ["Switch a spare port of S1 off and on. On SRV1, under Services, SYSLOG, the messages appear."],
    hints: ["Debugging is the lowest level, so it includes all the others."],
    ask: [["Which is more serious, level 2 or level 6?", "Level 2. Zero is the worst: the device can not be used. Seven is only for finding faults."], ["Why should an attacker's first aim be the log?", "To remove the traces. If the messages have already left for another machine, that no longer helps."]],
  },
  {
    slug: "watch-the-network", title: "Give the monitoring a key", topic: "services", level: 2, minutes: 30,
    client: "A brewery buys monitoring software that shows load and faults on a screen. It has to read values from the router and the switch by SNMP. It should be able to read but never change anything.",
    needs: ["The community `Brew-Watch` may only read", "It works on R1 and S1"],
    devices: "R1 2911, S1 2960, PC1 PC",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1"],
    hosts: ["PC1 10.9.1.20/24 10.9.1.1"],
    config: {
      R1: `
# Address
hostname R1
interface G0/0
 ip address 10.9.1.1 255.255.255.0
 no shutdown
# Read only
snmp-server community Brew-Watch ro`,
      S1: `
# Address
hostname S1
interface vlan 1
 ip address 10.9.1.2 255.255.255.0
 no shutdown
# Read only
snmp-server community Brew-Watch ro`,
    },
    test: ["On PC1 open the MIB Browser, set the address 10.9.1.1 and the community, and read sysName."],
    hints: ["Under Advanced in the MIB Browser you set the community and the version."],
    ask: [["What could someone do with an `rw` community?", "Change the settings of the device, without ever logging in."], ["Why is SNMP version 3 better?", "Versions 1 and 2c send the community as plain text. Version 3 has users and encryption."]],
  },
  {
    slug: "address-from-provider", title: "The provider decides your address", topic: "services", level: 2, minutes: 40,
    client: "A tattoo studio has a cheap internet line. The provider gives no fixed address: the router has to ask for one, just as a PC does. The studio behind it should not notice any of this.",
    needs: ["G0/1 of R1 gets its address by DHCP from ISP1", "The studio, 192.168.4.0/24, shares it", "PCs in the studio get their address from R1"],
    devices: "R1 2911, ISP1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - ISP1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 dhcp", "PC2 dhcp"],
    config: {
      ISP1: `
# The provider, with its own DHCP pool
interface loopback 0
 ip address 8.8.8.8 255.255.255.255
interface G0/1
 ip address 203.0.113.1 255.255.255.248
 no shutdown
ip dhcp excluded-address 203.0.113.1
ip dhcp pool CUSTOMERS
 network 203.0.113.0 255.255.255.248
 default-router 203.0.113.1`,
      R1: `
# Inside, and outside with an address from the provider
interface G0/0
 ip address 192.168.4.1 255.255.255.0
 ip nat inside
 no shutdown
interface G0/1
 ip address dhcp
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
# Addresses for the studio
ip dhcp excluded-address 192.168.4.1 192.168.4.9
ip dhcp pool STUDIO
 network 192.168.4.0 255.255.255.0
 default-router 192.168.4.1
 dns-server 8.8.8.8
# Share the address
access-list 1 permit 192.168.4.0 0.0.0.255
ip nat inside source list 1 interface G0/1 overload`,
    },
    test: ["`show ip interface brief` on R1 shows 203.0.113.2 with the method DHCP.", "PC1 pings 8.8.8.8."],
    hints: ["The NAT line names the port and not an address, so it keeps working when the address changes."],
    ask: [["R1 is a DHCP client and a server at once. Is that a problem?", "No. Each port has its own role. Every home router works like this."], ["What gets harder with an address that changes?", "Being found from outside. A web page or a tunnel needs a fixed address or a service that follows the change."]],
  },
  {
    slug: "whole-small-office", title: "A small office from start to finish", topic: "services", level: 3, minutes: 60,
    client: "A veterinary practice moves in to an empty building. It needs internet for ten people, automatic addresses, and a page with the duty roster that opens by name. You do all of it in one day, with one router, one switch and one server.",
    needs: ["PCs get address, gateway and DNS from R1", "`roster.vet.local` opens the page on SRV1", "Everybody reaches 8.8.8.8 behind one public address"],
    devices: "R1 2911, ISP1 2911, S1 2960, SRV1 Server, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - ISP1 G0/1", "SRV1 F0 - S1 F0/24", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["SRV1 192.168.88.5/24 192.168.88.1 192.168.88.5", "PC1 dhcp", "PC2 dhcp"],
    config: {
      ISP1: isp("203.0.113"),
      R1: `
# Inside and outside
hostname R1
interface G0/0
 ip address 192.168.88.1 255.255.255.0
 ip nat inside
 no shutdown
interface G0/1
 ip address 203.0.113.2 255.255.255.248
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1
# Addresses for the PCs
ip dhcp excluded-address 192.168.88.1 192.168.88.20
ip dhcp pool PRACTICE
 network 192.168.88.0 255.255.255.0
 default-router 192.168.88.1
 dns-server 192.168.88.5
# Internet for everybody
access-list 1 permit 192.168.88.0 0.0.0.255
ip nat inside source list 1 interface G0/1 overload`,
    },
    services: { SRV1: ["dns roster.vet.local 192.168.88.5", "http"] },
    test: ["PC1 opens `http://roster.vet.local`.", "PC1 pings 8.8.8.8."],
    hints: ["Build in this order and test each step: cables, addresses, DHCP, DNS, page, internet."],
    ask: [["PC1 opens the roster but can not ping 8.8.8.8. What can you rule out?", "The PC, the switch, DHCP and DNS. The fault is on R1 or beyond: the default route or NAT."], ["What would you write down for the owner?", "The address plan, what is on each port, where the passwords are kept, and whom to call."]],
  },
];
