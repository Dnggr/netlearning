import type { Module } from "./types";

export const module4: Module = {
  slug: "switching-and-routing",
  title: "Switching and routing",
  summary: "ARP, MAC tables, VLANs, routing tables and NAT.",
  lessons: [
    {
      slug: "mac-tables",
      title: "How a switch learns",
      body: [
        "In module 1 you saw that a switch sends each frame only to the port that needs it. Nobody configures that. The switch works it out by watching traffic.",
        "Every frame carries the MAC address of its sender. When a frame arrives, the switch notes: this address lives on this port. That list is its **MAC table**.",
        "Then it looks up the destination. If the address is in the table, the frame goes out of that one port. If not, the switch **floods** it out of every other port and waits to learn from the reply.",
        { visual: "mac-learning" },
        "After a few frames the table is complete and flooding stops. Entries are forgotten after a few minutes without traffic, so the table follows devices as they move.",
        {
          real: "When you move a PC to a different wall socket it keeps working without anyone touching the switch. The first frame it sends updates the table.",
        },
      ],
      check: {
        q: "A switch receives a frame for a MAC address that is not in its table. What does it do?",
        options: [
          "Drops the frame",
          "Sends it back to the sender",
          "Sends it out of every port except the one it came in on",
          "Sends it to the router",
        ],
        answer: 2,
        why: "This is flooding. The real owner will answer, and from that answer the switch learns its port.",
      },
    },
    {
      slug: "arp",
      title: "ARP: finding the MAC address",
      body: [
        "Your PC knows the IP address it wants to reach. But a frame needs a MAC address as its destination. **ARP**, the Address Resolution Protocol, connects the two.",
        "It is a simple question shouted to everyone on the local network: who has this IP address? Tell me your MAC.",
        { visual: "arp" },
        "The answer is kept in the PC's **ARP table** for a few minutes. On Windows, Linux and macOS you can see it with the command arp -a.",
        "ARP only works inside one network, because broadcasts do not cross routers. For a destination in another network, your PC uses ARP to find the MAC address of its default gateway instead.",
        {
          real: "Two devices set to the same IP address both answer ARP, and other devices keep switching between them. The symptom is a connection that works, drops and comes back at random. Windows warns about it as an IP address conflict.",
        },
      ],
      check: {
        q: "Your PC wants to send to a server in a different network. Whose MAC address does it ask for with ARP?",
        options: ["The server's", "Its default gateway's", "The switch's", "Nobody's, ARP is not needed"],
        answer: 1,
        why: "ARP broadcasts stay inside the local network, so the PC cannot ask the server. It asks for the gateway's MAC and sends the frame there.",
      },
    },
    {
      slug: "vlans",
      title: "VLANs",
      body: [
        "Everything connected to a switch is in one **broadcast domain**: a broadcast from one device reaches all the others. In a big office that means a lot of noise, and it means the guest laptop can see the accounts server.",
        "A **VLAN**, a virtual LAN, splits one physical switch into several separate networks. You assign each port to a VLAN, and the switch keeps their traffic apart as if they were on different switches.",
        { visual: "vlan" },
        "Devices in different VLANs cannot talk to each other through the switch at all. To connect them you need a router, which also gives you a place to decide what is allowed through.",
        "When a VLAN has to span several switches, the cable between the switches is set up as a **trunk**. A trunk carries all the VLANs at once and marks each frame with a tag that says which VLAN it belongs to.",
        {
          real: "A café's guest Wi-Fi and its payment terminals often share the same equipment. They are kept in separate VLANs so that a customer's laptop can never reach the card readers.",
        },
      ],
      check: {
        q: "Two PCs are on the same switch but in different VLANs. How can they communicate?",
        options: [
          "Directly, because they share a switch",
          "Through a router",
          "With a crossover cable to the switch",
          "They cannot, ever",
        ],
        answer: 1,
        why: "Different VLANs are different networks. Moving traffic between networks is a router's job.",
      },
    },
    {
      slug: "routing-tables",
      title: "Routing tables",
      body: [
        "A router's job is to take a packet, read the destination IP address, and decide which way to send it. It decides by looking in its **routing table**.",
        "Each row says: for this network, send the packet this way. A router knows the networks on its own ports automatically. It learns about others from **static routes** that someone types in, or from other routers through a routing protocol.",
        "Often more than one row matches. Then the most specific row wins, the one with the longest mask. Try different destinations.",
        { visual: "route-lookup" },
        "The row 0.0.0.0/0 matches every address. It is the **default route**, used when nothing better matches. Your home router has one pointing at your provider, which is how it reaches the whole internet with a tiny table.",
        "If no row matches at all, the router drops the packet and reports that the destination is unreachable.",
        {
          tip: "You have already done this by hand. The Two routers challenge in the lab is solved by adding one static route on each router.",
        },
      ],
      check: {
        q: "A packet for 10.1.5.9 matches both 10.0.0.0/8 and 10.1.5.0/24. Which route does the router use?",
        options: ["10.0.0.0/8, because it is first", "10.1.5.0/24, because it is the most specific", "Both, half each", "The default route"],
        answer: 1,
        why: "The longest matching mask always wins. A /24 describes the destination more exactly than a /8.",
      },
    },
    {
      slug: "nat",
      title: "NAT",
      body: [
        "Your home devices use private addresses like 192.168.1.10. Those are not allowed on the internet, and millions of other homes use the very same ones. Yet you can browse. The reason is **NAT**, network address translation.",
        "Your router has one public address from your provider. When a packet leaves, the router replaces the private source address with its own public one, and remembers the swap so it can undo it for the reply.",
        { visual: "nat" },
        "The router tells conversations apart by port number, so thousands of connections from many devices can share one public address.",
        "A side effect is that nobody on the internet can start a connection to a device behind NAT, because the router has no table entry for it. To run a game server or a camera you can reach from outside, you add a **port forward**: a permanent entry that says traffic arriving on this port goes to that inside device.",
        {
          real: "Search for \"what is my IP\" on your phone, on Wi-Fi, and compare it with the address in the phone's Wi-Fi settings. They differ. The first is your router's public address and the second is your phone's private one.",
        },
      ],
      check: {
        q: "A web server on the internet gets a request from your laptop at home. Which source address does the server see?",
        options: ["Your laptop's private address", "Your laptop's MAC address", "Your router's public address", "The address of your provider's DNS server"],
        answer: 2,
        why: "The router replaced the private source address with its own public address on the way out.",
      },
    },
  ],
  quiz: [
    {
      q: "How does a switch fill its MAC table?",
      options: [
        "An administrator types in every address",
        "It reads the source MAC address of every frame that arrives",
        "It asks the router",
        "It reads the destination IP address of every packet",
      ],
      answer: 1,
      why: "The source address of an incoming frame tells the switch which device is on that port.",
    },
    {
      q: "What does ARP find?",
      options: [
        "The IP address that belongs to a website's name",
        "The MAC address that belongs to an IP address",
        "The best route to a network",
        "A free IP address for a new device",
      ],
      answer: 1,
      why: "ARP turns an IP address on the local network into the MAC address needed to build the frame.",
    },
    {
      q: "An ARP request is sent as a…",
      options: ["Broadcast to the whole local network", "Message to the router, which passes it on", "Message to the DNS server", "Message across the internet"],
      answer: 0,
      why: "The sender does not know who owns the address, so it asks everyone on the local network.",
    },
    {
      q: "What is the main thing a VLAN does?",
      options: [
        "Makes the switch faster",
        "Encrypts the traffic",
        "Splits one switch into separate networks",
        "Gives devices IP addresses",
      ],
      answer: 2,
      why: "A VLAN is a separate broadcast domain. Devices in different VLANs cannot reach each other without a router.",
    },
    {
      q: "What is a trunk?",
      options: [
        "A link that carries several VLANs between switches",
        "The cable from a PC to the wall",
        "A spare link that is used only when the main one fails",
        "The main internet line",
      ],
      answer: 0,
      why: "A trunk carries frames from many VLANs, each marked with a tag so the other switch can sort them.",
    },
    {
      q: "What does the route 0.0.0.0/0 mean?",
      options: ["Block everything", "The router's own address", "The default route, used when nothing more specific matches", "A broken entry"],
      answer: 2,
      why: "A mask of length zero matches every address, so it catches whatever no other row matched.",
    },
    {
      q: "A router has no matching route for a packet and no default route. What happens?",
      options: ["It floods the packet out of every port", "It drops the packet", "It sends the packet back to the sender to try again", "It keeps the packet until a route appears"],
      answer: 1,
      why: "Routers never flood. With no route, the packet is dropped and the sender is told the destination is unreachable.",
    },
    {
      q: "Why can many home devices share one public IP address?",
      options: [
        "They take turns, one at a time",
        "The router uses NAT and tells the connections apart by port number",
        "They all have the same MAC address",
        "The provider gives each one a hidden public address",
      ],
      answer: 1,
      why: "NAT rewrites the source address and port of each connection and keeps a table to reverse it for the replies.",
    },
  ],
  tips: [
    "A switch learns from the source address and forwards by the destination address.",
    "Unknown destination: a switch floods, a router drops. That difference is worth remembering.",
    "arp -a shows which MAC addresses your PC has learned. If the gateway is missing from the list, you have a local problem.",
    "Longest match wins. A /24 beats a /16, which beats a /8, which beats the default route.",
    "Routing has to work in both directions. If the request arrives and no reply comes back, check the route on the far side.",
    "NAT lets connections out without any setup. Connections coming in need a port forward.",
  ],
};
