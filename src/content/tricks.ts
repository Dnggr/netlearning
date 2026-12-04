// Tips and tricks for the lessons of modules 1 to 10, keyed by "module/lesson".
// Newer modules keep theirs next to the lesson itself.
export const tricks: Record<string, string[]> = {
  "how-networks-work/what-is-a-network": [
    "Picture every network as three things: **devices**, the **links** between them, and the **rules** they agree on. Any question in this course is about one of the three.",
    "When a term is new, ask \"which device does this, and what would break without it?\" Definitions stick once they have a job attached.",
    "Find your own home network's parts today: the router, how your phone connects, what the cable from the wall plugs into.",
  ],
  "how-networks-work/devices": [
    "One line each: a **hub** repeats to everyone, a **switch** delivers by MAC address inside one network, a **router** forwards by IP address between networks.",
    "Switch starts with S, like **same** network. Router starts with R, like **remote** networks.",
    "A home \"router\" is really a router, a switch, a Wi-Fi access point and a firewall in one box. Interviewers like it when you know that.",
  ],
  "how-networks-work/cables": [
    "T568B colour order, said as a rhythm: **white-orange, orange, white-green, blue, white-blue, green, white-brown, brown**.",
    "Copper tops out at **100 metres**. Further than that, or between buildings, means fibre.",
    "Link light off? Swap the cable before anything else. It is the cheapest test in networking and it finds the fault surprisingly often.",
  ],
  "how-networks-work/topologies": [
    "For any drawing, ask: \"if this cable or box dies, who is cut off?\" That question is the whole subject of topologies.",
    "Almost every real office network is a **star** at the edge and a **partial mesh** in the middle.",
    "More links mean more resilience and more cost. A full mesh of n devices needs n times n minus 1, divided by 2, links.",
  ],
  "how-networks-work/lan-wan": [
    "A **LAN** is one you own, in one place. A **WAN** joins places and usually runs over lines you rent.",
    "The internet is not a cloud. It is thousands of separate networks that have agreed to pass traffic to each other.",
    "Run tracert to a website and count the hops. The first is your router, the next few are your provider, the rest are other networks.",
  ],
  "the-layers/why-layers": [
    "OSI from the bottom up: **Please Do Not Throw Sausage Pizza Away**. Physical, Data link, Network, Transport, Session, Presentation, Application.",
    "In daily work four matter most: layer 1 cables, layer 2 switches and MAC, layer 3 routers and IP, layer 4 TCP and UDP ports.",
    "When colleagues say \"a layer 2 problem\" they mean switching or VLANs, and \"layer 3\" means addressing or routing. Learn to talk that way.",
  ],
  "the-layers/encapsulation": [
    "The unit at each layer has a name: **segment** at transport, **packet** at network, **frame** at data link, **bits** on the wire.",
    "Think of envelopes inside envelopes. Each device opens only as many as it needs to do its job.",
    "The IP addresses on a packet stay the same from end to end. The MAC addresses on the frame change at every router.",
  ],
  "the-layers/who-reads-what": [
    "The layer a device works at is the deepest header it reads: switch reads MAC, so layer 2. Router reads IP, so layer 3.",
    "A firewall reads ports, so it works up to layer 4, and modern ones look inside the application as well.",
    "If asked \"which device separates broadcast domains?\", the answer is the one that works at layer 3: a router.",
  ],
  "the-layers/thinking-in-layers": [
    "Troubleshoot from the bottom up: cable, then switch and VLAN, then address and gateway, then port, then application.",
    "A successful ping proves layers 1 to 3 at once. If ping works, stop checking cables.",
    "When two people argue about whether a fault is \"the network\", ask which layer the evidence points at. It turns an argument into a test.",
  ],
  "addressing/binary": [
    "Write the place values across the top of a page: **128 64 32 16 8 4 2 1**. Every conversion is just ticking the columns that add up.",
    "All eight bits on is 255. A single 1 on the left is 128. You will see those two numbers constantly.",
    "To convert to binary, subtract the biggest place value that fits and repeat. 200 is 128, then 64, then 8.",
  ],
  "addressing/ipv4": [
    "Private ranges to know on sight: **10.x.x.x**, **172.16 to 172.31.x.x**, **192.168.x.x**.",
    "Two addresses you will see when things break: **127.0.0.1** is the machine itself, and **169.254.x.x** means DHCP did not answer.",
    "No octet can be above 255. An address like 192.168.1.300 is a typo, and spotting those quickly is a real skill.",
  ],
  "addressing/subnetting": [
    "The block size is **256 minus the mask octet**. /26 is 192, so blocks of 64: 0, 64, 128, 192.",
    "Usable hosts are the block size minus 2: one address is the network, one is the broadcast.",
    "Module 11 has an endless trainer for this. Ten minutes a day there is the fastest way to get quick.",
  ],
  "addressing/mac-and-ip": [
    "A **MAC address** is who you are on the local link. An **IP address** is where you are in the wider network.",
    "A PC makes one decision for every packet: is the destination in my subnet? If yes, send direct. If no, send to the **default gateway**.",
    "Local works but nothing else does: check the gateway setting first. It is the classic symptom.",
  ],
  "addressing/ipv6": [
    "Two shortening rules: drop leading zeros in each group, and replace **one** run of all-zero groups with a double colon.",
    "Addresses beginning **fe80** are link-local: every IPv6 interface has one, and it only works on its own link.",
    "IPv6 has no broadcast and usually no NAT. The standard subnet size is **/64**, whatever the number of devices.",
  ],
  "switching-and-routing/mac-tables": [
    "A switch **learns from the source** address and **forwards by the destination** address. Say that sentence in interviews.",
    "Unknown destination or broadcast: the switch floods it out of every port except the one it came in on.",
    "show mac address-table tells you which port a device is really plugged into. It beats following cables through a ceiling.",
  ],
  "switching-and-routing/arp": [
    "ARP answers one question: \"I know the IP address, what is the MAC address?\" It only works inside one network.",
    "For a destination in another network, the PC does ARP for its **gateway**, not for the destination.",
    "arp -a shows the table on a PC. Two IP addresses with the same MAC address, or one IP that keeps changing MAC, means trouble.",
  ],
  "switching-and-routing/vlans": [
    "One VLAN is one subnet is one broadcast domain. Keep those three lined up and VLANs stay simple.",
    "**Access port**: one VLAN, for an end device. **Trunk**: many VLANs with tags, between switches and to routers.",
    "VLANs separate. To let two VLANs talk you need a router or a layer 3 switch, on purpose.",
  ],
  "switching-and-routing/routing-tables": [
    "Among matching routes, the **longest prefix wins**: a /24 beats a /16, which beats the default route.",
    "The default route, 0.0.0.0/0, matches everything and is used only when nothing more specific does.",
    "Routing must work in **both directions**. When a ping fails, check the route back as well as the route there.",
  ],
  "switching-and-routing/nat": [
    "NAT exists because private addresses cannot travel on the internet. The router lends its public address and remembers who borrowed it.",
    "It tells connections apart by **port number**, which is why thousands of devices can share one address.",
    "Search \"what is my IP\" on your phone over Wi-Fi, then compare with the address in the phone's settings. The difference is NAT at work.",
  ],
  "services/dhcp": [
    "**DORA**: Discover, Offer, Request, Acknowledge.",
    "A **169.254** address means the Discover got no answer. Look at the DHCP server, its pool and the path to it.",
    "ipconfig /release and ipconfig /renew on Windows make the PC ask again, which is the quickest DHCP test there is.",
  ],
  "services/dns": [
    "Ping an address, then ping a name. If only the name fails, the problem is DNS.",
    "Record types: **A** for IPv4, **AAAA** for IPv6, **CNAME** for an alias, **MX** for mail.",
    "nslookup name 8.8.8.8 asks a specific DNS server. If that works and plain nslookup fails, your own DNS server is the fault.",
  ],
  "services/tcp-and-udp": [
    "TCP is a phone call: connect, confirm, hang up. UDP is a shout across the room: fast, and nobody checks whether it was heard.",
    "The handshake is **SYN, SYN-ACK, ACK**. You will be asked for it in interviews.",
    "Must arrive complete: TCP. Must arrive now: UDP.",
  ],
  "services/ports": [
    "Learn these eight first: **22** SSH, **23** Telnet, **25** SMTP, **53** DNS, **67 and 68** DHCP, **80** HTTP, **443** HTTPS, **3389** Remote Desktop.",
    "The server listens on the well-known port. The client uses a random high port, which is how replies find the right program.",
    "\"Ping works but the app does not\" almost always means a port is blocked or nothing is listening on it.",
  ],
  "troubleshooting/the-method": [
    "Ask two questions before touching anything: **what changed**, and **who else is affected**?",
    "Ping in this order: yourself, your gateway, an internet address, a name. The first one that fails is where to look.",
    "Change one thing, test, and write it down. If you change three things at once you learn nothing.",
  ],
  "troubleshooting/the-tools": [
    "**ipconfig /all** shows more: the DHCP server, the DNS servers and the MAC address.",
    "ping -t on Windows pings until you stop it. Leave it running while you reseat a cable and watch the replies come back.",
    "In tracert, a row of stars in the middle followed by more hops is harmless. Stars from one point to the end show where it stops.",
  ],
  "troubleshooting/ticket-connected-no-internet": [
    "\"Connected but nothing loads\" is DNS until proven otherwise. Test with ping 8.8.8.8.",
    "A quick proof for the user: open a site by IP address, or set the DNS server to 1.1.1.1 for a moment.",
    "If many people report it at once, fix the DNS server, not each PC.",
  ],
  "troubleshooting/ticket-nothing-works": [
    "Run ipconfig first, always. A 169.254 address explains every other failure in one line.",
    "One PC with 169.254: its cable or port. Everyone with 169.254: the DHCP server or its pool.",
    "A full DHCP pool looks exactly like a dead DHCP server from the PC's side. Check the pool before restarting anything.",
  ],
  "troubleshooting/ticket-only-me": [
    "\"Only me\" means the fault is on that PC or its port. Do not start with the router.",
    "Compare the broken PC's ipconfig with a working neighbour's, line by line. The difference is the fault.",
    "Hand-typed settings are the usual suspect. Switching the PC back to automatic often fixes it at once.",
  ],
  "network-design/three-layers": [
    "**Access** connects, **distribution** controls, **core** carries. Three verbs for three layers.",
    "To place a switch in a diagram, look at what plugs into it: PCs mean access, only switches mean distribution or core.",
    "Nothing but switches, servers and the firewall should ever connect to the core.",
  ],
  "network-design/right-size": [
    "One building: **collapsed core**. Several buildings: a distribution pair in each. One small office: a single router and firewall.",
    "The rule behind every size: no single cable or box above the access layer may be able to stop everyone.",
    "When asked \"why not three layers?\", answer with numbers: users, floors and cost.",
  ],
  "network-design/firewall-placement": [
    "Outside to inside: provider, firewall, core. Nothing reaches a switch without crossing the firewall.",
    "Public servers go in a **DMZ**. The rule that matters most is that the DMZ cannot start connections to the inside.",
    "Write rules as allow by name, then deny everything else. That is least privilege in one line.",
  ],
  "network-design/planning": [
    "Requirements before equipment, always. Users, places, applications, uptime, budget, growth.",
    "Make the VLAN number show in the subnet, and use .1 for every gateway. Patterns save hours later.",
    "Size for three years, with about a quarter of the ports and addresses spare.",
  ],
  "network-design/standards": [
    "**802.3** is Ethernet, **802.11** is Wi-Fi, **802.1Q** is VLAN tagging and now spanning tree too, **802.1X** is port login. Spanning tree was 802.1D and 802.1w, and link bundling was 802.3ad: the old names still come up in exams.",
    "Dot 3 is wired, dot 11 is wireless. Everything starting 802.1 is about how switches behave.",
    "Cat 5e and Cat 6 for 1 Gbps, **Cat 6A** for 10 Gbps over the full 100 metres. Cat 6 manages 10 Gbps only for about the first 37 metres.",
  ],
  "network-design/defending-your-design": [
    "Answer in four beats: **requirement, decision, reason, trade-off**.",
    "Bring numbers. \"300 users on four floors\" persuades where \"a medium-sized network\" does not.",
    "Name your own weak points before the panel finds them, with the reason you accepted each one.",
  ],
  "configuring-devices/cli-basics": [
    "Read the prompt before every command: **>** user, **#** privileged, **(config)#** global, **(config-if)#** one interface.",
    "Type **?** anywhere to see what is allowed next, and press Tab to finish a word.",
    "Save with **copy running-config startup-config**, or the old shortcut **wr**. Unsaved work is lost at the next restart.",
  ],
  "configuring-devices/switch-vlans": [
    "Two steps every time: create the VLAN, then assign ports to it. Then prove it with **show vlan brief**.",
    "**interface range fa0/1 - 12** configures many ports at once.",
    "Give every VLAN a name. \"VLAN 20\" tells the next engineer nothing, and \"IT\" tells them everything.",
  ],
  "configuring-devices/trunks-and-inter-vlan": [
    "The sub-interface number, the dot1q number and the VLAN number should all match: Gi0/0.20, encapsulation dot1q 20, VLAN 20.",
    "Both ends of a trunk must agree. Check each side with show interfaces trunk.",
    "Inter-VLAN not working? Check in order: PC gateway, trunk allowed list, sub-interface address, no shutdown on the physical port.",
  ],
  "configuring-devices/router-setup": [
    "Router ports start **shut down**. Address, then **no shutdown**, every time.",
    "**show ip interface brief** after every change. up/up is the only good answer.",
    "A default route is ip route 0.0.0.0 0.0.0.0 followed by the next hop. Eight zeros and an address.",
  ],
  "configuring-devices/servers-and-dhcp": [
    "Type the **excluded addresses first**, before the pool, so that DHCP never hands out a server's address.",
    "A pool needs three things to be useful: network, default-router and dns-server.",
    "DHCP server in another VLAN? Put **ip helper-address** on the clients' gateway interface.",
  ],
  "configuring-devices/securing-devices": [
    "**enable secret**, never enable password. **transport input ssh**, never Telnet.",
    "SSH needs four things: a hostname, a domain name, RSA keys and a local user.",
    "Shut every unused port. It takes one interface range command and closes every empty wall socket.",
  ],
  "cause-effect-solution/the-chain": [
    "Users describe **effects**. Your job is to name the **cause** and show the evidence for it.",
    "A fix you cannot explain is not a fix. If a restart cured it, write down what you saw before restarting.",
    "Ask: why did it start then, and why these people? A real cause answers both.",
  ],
  "cause-effect-solution/switching-faults": [
    "Scope first: one port, one VLAN across a link, or everybody. Each points at a different place.",
    "One VLAN failing across a link means the trunk. Everything flashing and crawling means a loop.",
    "Rising error counters on a port that is up point at the cable or a duplex mismatch.",
  ],
  "cause-effect-solution/routing-faults": [
    "A ping needs a route there **and** a route back. Test from the far end too.",
    "Ping works and the application fails: look at ports, access lists and the service. Stop looking at routes.",
    "Traceroute shows the last router that answered. The fault is at that router or the next one.",
  ],
  "cause-effect-solution/fix-and-prevent": [
    "Save the configuration before you change it, so that there is always a way back.",
    "Ask **why** until you reach something you can change for good. That is the root cause.",
    "Four lines for every fault: effect, cause, solution, prevention. Future you will be grateful.",
  ],
  "ccna-track/the-exam": [
    "Download Cisco's official exam topics and use them as your checklist. If it is listed, it can be asked. Check which version it covers: 2.0 applies from 3 February 2027.",
    "Expect to move forwards only, with no way back to an earlier question. Answer, move on and watch the clock.",
    "Routing and switching together are nearly half the marks. Spend your study time in the same proportion.",
  ],
  "ccna-track/spanning-tree": [
    "Root bridge: **lowest priority wins, and lowest MAC address breaks a tie**.",
    "Priorities go in steps of 4096. Setting 4096 on your core makes it the root for certain.",
    "On every port that leads to a PC: **PortFast** and **BPDU guard**.",
  ],
  "ccna-track/etherchannel": [
    "LACP is **active and passive**. PAgP is **desirable and auto**. One side must start the conversation.",
    "Every port in the bundle must match in speed, duplex, mode and VLANs, or the bundle will not form.",
    "Verify with **show etherchannel summary**. The flag you want beside the port-channel is SU.",
  ],
  "ccna-track/ospf": [
    "Cost is **100 divided by the speed in Mbps**: 10 Mbps is 10, 100 Mbps is 1.",
    "A wildcard mask is the subnet mask subtracted from 255.255.255.255: 255.255.255.0 becomes 0.0.0.255.",
    "No neighbour? Check that both sides agree on area, subnet and timers, and that their router IDs differ.",
    "Administrative distance to memorise: connected **0**, static **1**, OSPF **110**, RIP **120**.",
  ],
  "ccna-track/acls": [
    "Three rules: **top down, first match wins, hidden deny at the end**.",
    "**Standard** ACLs go near the destination. **Extended** ACLs go near the source.",
    "Specific lines first, general lines last. A broad permit at the top makes everything below it useless.",
  ],
  "ccna-track/security": [
    "Match attack to defence: unknown device, **port security**. False DHCP server, **DHCP snooping**. False ARP replies, **dynamic ARP inspection**.",
    "**AAA**: authentication is who you are, authorisation is what you may do, accounting is what you did.",
    "Wireless order from worst to best: WEP, WPA, WPA2, **WPA3**.",
  ],
  "ccna-track/wireless-and-automation": [
    "On 2.4 GHz only channels **1, 6 and 11** do not overlap.",
    "REST verbs follow **CRUD**: Create is POST, Read is GET, Update is PUT or PATCH, Delete is DELETE.",
    "Data plane forwards, control plane decides, management plane configures.",
  ],
  "ccna-track/study-plan": [
    "One main resource, finished from start to end, beats five that are half done.",
    "Lab every topic on the day you learn it. Reading without typing fades within a week.",
    "Book the exam when you pass timed practice exams above 85%, more than once. A date makes the study real.",
  ],
};
