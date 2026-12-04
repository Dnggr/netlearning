"use client";
import { SortGame } from "./SortGame";

export const LayerSort = () => (
  <SortGame
    prompt="Which layer does it belong to?"
    choices={["Application", "Transport", "Network", "Data link", "Physical"]}
    items={[
      { name: "An IP address", answer: 2, why: "IP addresses identify devices across networks, which is the network layer's job." },
      { name: "A network cable", answer: 4, why: "Cables carry the raw signal. That is the physical layer." },
      { name: "HTTP, the language of web pages", answer: 0, why: "HTTP is spoken by apps (browsers and web servers), so it is an application layer protocol." },
      { name: "A MAC address", answer: 3, why: "MAC addresses identify devices on one local link, which is the data link layer." },
      { name: "TCP", answer: 1, why: "TCP delivers data reliably between programs. That is the transport layer." },
      { name: "A router", answer: 2, why: "Routers forward by IP address, so they are network layer devices." },
      { name: "A switch", answer: 3, why: "Switches forward by MAC address, so they are data link layer devices." },
      { name: "Wi-Fi radio waves", answer: 4, why: "The radio signal itself is physical. The rules for sharing the air sit one layer up." },
      { name: "DNS, which turns names into addresses", answer: 0, why: "DNS is a service that programs ask for answers, so it is an application layer protocol." },
      { name: "A port number, like 443", answer: 1, why: "Ports tell the transport layer which program the data belongs to." },
    ]}
  />
);

export const PortMatch = () => (
  <SortGame
    prompt="Which port does it use?"
    choices={["22", "25", "53", "67 and 68", "80", "443", "3389"]}
    items={[
      { name: "HTTPS, secure web pages", answer: 5, why: "HTTPS uses TCP port 443. Almost all web traffic today goes here." },
      { name: "DNS, name lookups", answer: 2, why: "DNS uses port 53, mostly over UDP because the questions and answers are small." },
      { name: "SSH, a secure remote command line", answer: 0, why: "SSH uses TCP port 22. It replaced Telnet (port 23), which sent everything unencrypted." },
      { name: "HTTP, plain web pages", answer: 4, why: "HTTP uses TCP port 80. Most sites now redirect it to HTTPS on 443." },
      { name: "DHCP, handing out addresses", answer: 3, why: "DHCP uses UDP: the server listens on 67 and the client on 68." },
      { name: "SMTP, sending email between servers", answer: 1, why: "SMTP uses TCP port 25 between mail servers." },
      { name: "Remote Desktop to a Windows PC", answer: 6, why: "Remote Desktop (RDP) uses port 3389. It should never be open to the whole internet." },
    ]}
  />
);

export const StandardsMatch = () => (
  <SortGame
    prompt="Which standard covers it?"
    choices={["IEEE 802.3", "IEEE 802.11", "IEEE 802.1Q", "IEEE 802.1D", "IEEE 802.3at", "TIA-568", "RFC 1918"]}
    items={[
      { name: "Ethernet over a cable", answer: 0, why: "IEEE 802.3 defines wired Ethernet: its speeds, frame format and cable types." },
      { name: "Wi-Fi", answer: 1, why: "IEEE 802.11 is the family of wireless LAN standards. Wi-Fi 6 is 802.11ax." },
      { name: "The VLAN tag on a trunk", answer: 2, why: "IEEE 802.1Q adds a tag to each frame that says which VLAN it belongs to." },
      { name: "Blocking loops between switches", answer: 3, why: "IEEE 802.1D is the Spanning Tree Protocol. Its faster successor is 802.1w." },
      { name: "Powering a camera through its network cable", answer: 4, why: "Power over Ethernet: 802.3af gives about 15 watts per port, 802.3at about 30." },
      { name: "The colour order of wires in a plug, and the 100 metre limit", answer: 5, why: "TIA-568 is the structured cabling standard. T568A and T568B come from it." },
      { name: "Which addresses are private", answer: 6, why: "RFC 1918 sets aside 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 for private use." },
    ]}
  />
);

export const FaultSwitching = () => (
  <SortGame
    prompt="What is the most likely cause?"
    choices={["Port in the wrong VLAN", "Trunk does not allow the VLAN", "Port shut by port security", "Duplex mismatch", "A switching loop", "No gateway for the VLAN"]}
    items={[
      { name: "A Sales PC gets an address from the IT range.", answer: 0, why: "The address comes from whichever VLAN the port is in. Check show vlan brief and move the port." },
      { name: "VLAN 20 works on switch 1, but VLAN 20 users on switch 2 are cut off. Other VLANs are fine.", answer: 1, why: "Only one VLAN fails across the link between the switches, so look at the trunk's allowed list with show interfaces trunk." },
      { name: "A port died the moment someone plugged in their own laptop. It shows err-disabled.", answer: 2, why: "Port security saw an unknown MAC address and shut the port. Remove the device, then shut and no shut the port." },
      { name: "The link is up but painfully slow, and its error counters climb.", answer: 3, why: "One end is at half duplex and the other at full, so they collide constantly. Set both ends to auto." },
      { name: "After someone joined two wall sockets with a cable, the whole network crawls and every light flashes.", answer: 4, why: "Broadcasts are circling without end. Unplug the cable, and make sure spanning tree is running." },
      { name: "PCs in VLAN 30 reach each other, but nothing in any other VLAN.", answer: 5, why: "Inside the VLAN everything works, so switching is fine. The VLAN has no router interface to leave through." },
    ]}
  />
);

export const FaultRouting = () => (
  <SortGame
    prompt="What is the most likely cause?"
    choices={["Missing return route", "Wrong gateway on the PC", "An ACL blocks it", "NAT is not configured", "Interface is shut down", "DNS is unreachable"]}
    items={[
      { name: "Traceroute shows the packet arriving at the far network, but no reply ever comes back.", answer: 0, why: "The way there works and the way back does not. The far router needs a route to your network." },
      { name: "One PC reaches its neighbours and nothing else. Every other PC is fine.", answer: 1, why: "Only one PC, and only traffic leaving the network: compare its gateway setting with a PC that works." },
      { name: "You can ping the server, but its web page will not open. Other servers are fine.", answer: 2, why: "Ping proves the route. One port being refused points at a rule: check show access-lists." },
      { name: "The router can ping 8.8.8.8. The PCs behind it can ping the router but not 8.8.8.8.", answer: 3, why: "The router's own public address works, but the PCs' private addresses are going out untranslated." },
      { name: "show ip interface brief lists the port as administratively down.", answer: 4, why: "Administratively down means a person or the default switched it off. Type no shutdown." },
      { name: "Pages open when you type an IP address, but not when you type a name.", answer: 5, why: "The connection is fine. Only the lookup from name to address fails." },
    ]}
  />
);

export const SecurityMatch = () => (
  <SortGame
    prompt="Which defence fits best?"
    choices={["Port security", "DHCP snooping", "WPA3", "SSH", "User training", "An ACL or firewall rule"]}
    items={[
      { name: "A visitor plugs their own device into a wall socket.", answer: 0, why: "Port security limits which and how many MAC addresses may use a port, and shuts it if another appears." },
      { name: "Someone runs their own DHCP server and hands out a false gateway.", answer: 1, why: "DHCP snooping lets DHCP answers in only from the ports you mark as trusted." },
      { name: "Someone in the car park records your Wi-Fi traffic.", answer: 2, why: "WPA3 encrypts wireless traffic and resists password guessing better than WPA2." },
      { name: "An administrator's password is read off the network while they log in to a switch.", answer: 3, why: "Telnet sends everything as readable text. SSH encrypts the whole session." },
      { name: "An email that looks like it is from IT asks staff to confirm their password.", answer: 4, why: "Phishing targets people, so no device setting stops it. Training and a habit of checking do." },
      { name: "Guests on the Wi-Fi can open the finance file server.", answer: 5, why: "Separate VLANs are a start, but a rule on the router or firewall is what stops traffic between them." },
    ]}
  />
);

export const FilterMatch = () => (
  <SortGame
    prompt="Which display filter shows it?"
    choices={["ip.addr == 10.0.0.5", "dns", "tcp.port == 443", "tcp.flags.reset == 1", "tcp.analysis.retransmission", "arp"]}
    items={[
      { name: "Everything to or from one server", answer: 0, why: "ip.addr matches the address as source or destination. Use ip.src or ip.dst for one direction only." },
      { name: "Only name lookups", answer: 1, why: "Typing a protocol name by itself shows only that protocol." },
      { name: "Only HTTPS traffic", answer: 2, why: "tcp.port matches the port on either side of the connection." },
      { name: "Connections that were refused or aborted", answer: 3, why: "A reset flag is the fast no. This filter finds every one in a large capture at once." },
      { name: "Signs of packet loss", answer: 4, why: "The tool marks packets it recognises as resent. A screen full of them means loss on the path." },
      { name: "Who is asking for whose MAC address", answer: 5, why: "ARP requests and replies. Useful for finding duplicate addresses and missing gateways." },
    ]}
  />
);

export const LinuxMatch = () => (
  <SortGame
    prompt="Which Linux command does the job?"
    choices={["ip addr", "ip route", "ss -tlnp", "dig", "systemctl status", "journalctl -u", "curl -I"]}
    items={[
      { name: "See this machine's IP addresses", answer: 0, why: "ip addr lists every interface with its addresses. It replaces the older ifconfig." },
      { name: "See the default gateway", answer: 1, why: "ip route prints the routing table. The line starting with default is the gateway." },
      { name: "See which ports programs are listening on", answer: 2, why: "ss lists sockets: t for TCP, l for listening, n for numbers, p for the program name." },
      { name: "Ask a DNS server for a name", answer: 3, why: "dig shows the answer, which server gave it and how long it took. dig @1.1.1.1 asks a specific server." },
      { name: "Find out whether a service is running", answer: 4, why: "systemctl status shows whether a service is active, since when, and its last few log lines." },
      { name: "Read the log of one service", answer: 5, why: "journalctl -u nginx shows everything that service has logged. Add -f to follow it live." },
      { name: "Test whether a web server answers", answer: 6, why: "curl -I fetches only the response headers. A 200 means the web server works, whatever the browser says." },
    ]}
  />
);

export const CloudMatch = () => (
  <SortGame
    prompt="Which cloud part does the job?"
    choices={["Security group", "Route table", "Internet gateway", "NAT gateway", "Load balancer", "VPN gateway"]}
    items={[
      { name: "Allow only port 443 in to the web servers", answer: 0, why: "A security group is a stateful firewall around an instance. Allow the request in and the reply is let out automatically." },
      { name: "Decide where a subnet sends traffic for other networks", answer: 1, why: "Each subnet is tied to a route table. It is the same idea as a router's routing table." },
      { name: "Make a subnet reachable from the internet", answer: 2, why: "A subnet is public only when its route table sends 0.0.0.0/0 to an internet gateway." },
      { name: "Let private servers download updates without being reachable", answer: 3, why: "A NAT gateway lets connections out from private subnets and lets only the replies back in." },
      { name: "Spread visitors over four servers and skip a broken one", answer: 4, why: "A load balancer shares connections out and runs health checks, so a failed server stops receiving traffic." },
      { name: "Join the office network to the cloud network privately", answer: 5, why: "A site-to-site VPN builds an encrypted tunnel between the office router and the cloud network." },
    ]}
  />
);

export const ToolMatch = () => (
  <SortGame
    prompt="Which tool fits best?"
    choices={["Python with Netmiko", "Ansible", "Terraform", "Git", "A REST API"]}
    items={[
      { name: "Log in to 200 switches and collect one show command", answer: 0, why: "A short script that loops over devices and sends commands over SSH is exactly what Netmiko is for." },
      { name: "Make sure the same VLANs and settings exist on every switch, and keep them that way", answer: 1, why: "Ansible describes the state you want and changes only what differs. It needs no software on the devices." },
      { name: "Build a cloud network with subnets, gateways and firewalls from a file", answer: 2, why: "Terraform creates and changes infrastructure from a description, and can show you the plan before it acts." },
      { name: "Keep every version of your configurations and see who changed what", answer: 3, why: "Git records every change with an author, a date and a message, and lets you go back." },
      { name: "Let a monitoring program read interface counters from a controller", answer: 4, why: "A REST API lets programs ask for data with GET and receive it as JSON." },
    ]}
  />
);
