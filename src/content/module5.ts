import type { Module } from "./types";

export const module5: Module = {
  slug: "services",
  title: "Services",
  summary: "DHCP, DNS, the TCP handshake and port numbers.",
  lessons: [
    {
      slug: "dhcp",
      title: "DHCP: getting an address",
      body: [
        "When you join a Wi-Fi network you do not type in an IP address. **DHCP**, the Dynamic Host Configuration Protocol, hands one out automatically, together with the subnet mask, the default gateway and the DNS server.",
        "The exchange has four messages. A common way to remember them is DORA: Discover, Offer, Request, Acknowledge.",
        { visual: "dhcp" },
        "The address is only on loan. The loan is called a **lease**, and the device renews it while it stays connected. When a device leaves, its address eventually returns to the pool for someone else.",
        "Devices that others need to find, such as printers and servers, should keep the same address. You either type it in by hand (a **static address**) or tell the DHCP server to always give that device the same one (a **reservation**).",
        {
          real: "A small café router may hand out only 50 addresses with leases of a day. On a busy day the pool runs out, and new customers connect to the Wi-Fi but get no address. Shortening the lease time fixes it.",
        },
      ],
      check: {
        q: "Why is the first DHCP message, Discover, sent as a broadcast?",
        options: [
          "Broadcasts are faster",
          "The new device has no address yet and does not know where the server is",
          "To tell the other devices to disconnect",
          "Because DHCP servers ignore direct messages",
        ],
        answer: 1,
        why: "With no address of its own and no idea who the server is, the only thing the device can do is ask everyone.",
      },
    },
    {
      slug: "dns",
      title: "DNS: names to addresses",
      body: [
        "People remember names. Networks use numbers. **DNS**, the Domain Name System, is the phone book that turns a name such as www.example.com into an IP address.",
        "No single server knows every name. The work is shared: your PC asks a **resolver**, and the resolver works its way down from the top of the name system, reading the name from right to left.",
        { visual: "dns" },
        "That looks like a lot of steps, but answers are **cached** at every level, so most lookups finish in a few thousandths of a second.",
        "A name can hold several kinds of record. An **A record** holds an IPv4 address and an **AAAA record** an IPv6 address. An **MX record** says which server takes email for the domain.",
        {
          real: "\"The internet is down\" very often means DNS is down. If a site opens by IP address but not by name, the connection is fine and only the phone book is missing.",
        },
      ],
      check: {
        q: "You can ping 8.8.8.8, but pinging example.com says the host could not be found. What is failing?",
        options: ["The cable", "The default gateway", "DNS", "The web server"],
        answer: 2,
        why: "Reaching an address proves the connection works. Failing to turn a name into an address is a DNS problem.",
      },
    },
    {
      slug: "tcp-and-udp",
      title: "TCP and UDP",
      body: [
        "IP gets a packet to the right computer, but it makes no promises. Packets can be lost, repeated or arrive out of order. The transport layer deals with that, and it offers two choices.",
        "**TCP** is the careful one. Before sending data it sets up a connection with three messages, then numbers every piece and has the receiver confirm it.",
        { visual: "tcp-handshake" },
        "If a confirmation does not arrive, TCP sends the piece again. Web pages, email and file downloads use TCP, because a missing piece would ruin the result.",
        "**UDP** is the quick one. It has no handshake, no confirmations and no resending. It just sends. Voice calls, video calls, games and DNS lookups use UDP, because a late packet is worse than a lost one.",
        {
          real: "On a bad connection a download gets slower but the file arrives perfect: that is TCP resending. A video call on the same connection stutters and loses words: that is UDP carrying on without the lost packets.",
        },
      ],
      check: {
        q: "What is the correct order of the TCP three-way handshake?",
        options: ["SYN, ACK, FIN", "SYN, SYN-ACK, ACK", "ACK, SYN, SYN-ACK", "Discover, Offer, Request"],
        answer: 1,
        why: "The client sends SYN, the server answers SYN-ACK, and the client finishes with ACK.",
      },
    },
    {
      slug: "ports",
      title: "Ports",
      body: [
        "One computer runs many network programs at once: a browser, a mail app, a game. The IP address gets data to the computer. The **port number** gets it to the right program.",
        "Think of the IP address as the address of a building and the port as the room number. Ports run from 0 to 65535.",
        "Servers listen on **well-known ports** so that clients know where to knock: a web server on 443, a DNS server on 53. The client picks a random high port for its own side, so the reply can find its way back.",
        "You do not need to know many. Learn the ones in this game and you will recognise most of what you see in a firewall rule.",
        { visual: "port-match" },
        "A **firewall** is mostly a list of rules about ports: allow 443 in to the web server, block everything else. Opening a port means letting the outside world reach whichever program is listening on it.",
        {
          real: "\"The website works in the office but not from home\" is often a firewall that allows the port from inside the office network only.",
        },
      ],
      check: {
        q: "Which port does a web server use for HTTPS?",
        options: ["22", "53", "80", "443"],
        answer: 3,
        why: "HTTPS uses TCP port 443. Port 80 is plain HTTP, 53 is DNS and 22 is SSH.",
      },
    },
  ],
  quiz: [
    {
      q: "Which settings does a DHCP server normally hand out?",
      options: [
        "Only an IP address",
        "An IP address, subnet mask, default gateway and DNS server",
        "A MAC address",
        "The Wi-Fi password",
      ],
      answer: 1,
      why: "DHCP delivers everything a device needs to use the network. The MAC address is built into the network card.",
    },
    {
      q: "What is the order of the four DHCP messages?",
      options: [
        "Offer, Discover, Acknowledge, Request",
        "Discover, Offer, Request, Acknowledge",
        "Request, Offer, Discover, Acknowledge",
        "Discover, Request, Offer, Acknowledge",
      ],
      answer: 1,
      why: "DORA: the client discovers, the server offers, the client requests, the server acknowledges.",
    },
    {
      q: "What is a DHCP lease?",
      options: [
        "The password for the DHCP server",
        "The period for which a device may use its address",
        "A list of blocked devices",
        "A cable type",
      ],
      answer: 1,
      why: "Addresses are lent for a set time and renewed while the device stays connected.",
    },
    {
      q: "What does DNS do?",
      options: [
        "Gives devices their IP addresses",
        "Turns names into IP addresses",
        "Encrypts web pages",
        "Finds the MAC address for an IP address",
      ],
      answer: 1,
      why: "DNS is the lookup from a name to an address. Handing out addresses is DHCP, and IP to MAC is ARP.",
    },
    {
      q: "Which DNS record holds an IPv4 address?",
      options: ["A", "AAAA", "MX", "CNAME"],
      answer: 0,
      why: "An A record maps a name to an IPv4 address. AAAA is for IPv6 and MX is for mail servers.",
    },
    {
      q: "Which is a good reason to use UDP instead of TCP?",
      options: [
        "The data must arrive complete, such as a file",
        "Speed matters more than getting every packet, such as a voice call",
        "The data is secret",
        "The server is far away",
      ],
      answer: 1,
      why: "UDP skips the handshake and resending. For live sound and video, waiting for a resent packet would be worse than losing it.",
    },
    {
      q: "A TCP sender gets no acknowledgement for a piece of data. What does it do?",
      options: ["Closes the connection at once", "Sends that piece again", "Carries on and ignores it", "Switches to UDP"],
      answer: 1,
      why: "Resending unacknowledged data is how TCP guarantees that everything arrives.",
    },
    {
      q: "Which ports belong to DNS and SSH?",
      options: ["53 and 22", "80 and 443", "25 and 110", "67 and 68"],
      answer: 0,
      why: "DNS listens on 53 and SSH on 22. 80 and 443 are web, and 67 and 68 are DHCP.",
    },
  ],
  tips: [
    "DORA: Discover, Offer, Request, Acknowledge.",
    "Give printers and servers a fixed address, by hand or with a DHCP reservation, so that people can always find them.",
    "A quick DNS test: ping an address, then ping a name. If only the name fails, it is DNS.",
    "TCP is for when everything must arrive: web, email, files. UDP is for when it must arrive now: calls, games, DNS.",
    "Ports to know: 22 SSH, 25 SMTP, 53 DNS, 67 and 68 DHCP, 80 HTTP, 443 HTTPS, 3389 Remote Desktop.",
    "An open port is only a risk if something is listening on it. Close what you do not use.",
  ],
};
