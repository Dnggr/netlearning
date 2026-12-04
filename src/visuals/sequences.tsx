"use client";
import { Sequence } from "./Sequence";

export const Arp = () => (
  <Sequence
    actors={["PC A (.10)", "PC B (.20)", "PC C (.30)"]}
    steps={[
      { from: 0, to: 0, label: "I know B's IP, not its MAC", text: "PC A wants to send to 192.168.1.20. It knows the IP address, but a frame needs a MAC address, and A's ARP table has no entry for it yet." },
      { from: 0, to: "all", label: "Who has 192.168.1.20?", text: "A sends an ARP request as a broadcast. The switch delivers it to every device on the network." },
      { from: 2, to: 2, label: "Not me", text: "PC C sees the question is about someone else's address and ignores it." },
      { from: 1, to: 0, label: "192.168.1.20 is at BB:BB:BB:00:00:01", text: "PC B recognises its own address and replies directly to A with its MAC address. The reply is not a broadcast." },
      { from: 0, to: 0, label: "Saved in the ARP table", text: "A stores the answer in its ARP table for a few minutes, so it does not have to ask again for every packet." },
      { from: 0, to: 1, label: "The actual data", text: "Now A can build the frame with B's MAC address as the destination and send the data." },
    ]}
  />
);

export const Nat = () => (
  <Sequence
    actors={["Laptop", "Home router", "Web server"]}
    steps={[
      { from: 0, to: 1, label: "from 192.168.1.10 port 51000", text: "Your laptop sends a request with its private address as the source. Private addresses are not allowed on the internet." },
      { from: 1, to: 1, label: "Rewrite and remember", text: "The router swaps the source for its own public address, 203.0.113.5, picks a free port, 40001, and writes the swap in its NAT table." },
      { from: 1, to: 2, label: "from 203.0.113.5 port 40001", text: "The web server sees a request from the router's public address. It has no idea your laptop exists." },
      { from: 2, to: 1, label: "to 203.0.113.5 port 40001", text: "The server replies to the only address it knows: the router's." },
      { from: 1, to: 1, label: "Look up port 40001", text: "The router finds port 40001 in its NAT table: that conversation belongs to 192.168.1.10 port 51000." },
      { from: 1, to: 0, label: "to 192.168.1.10 port 51000", text: "The router rewrites the destination and delivers the reply to your laptop. Every device in your home shares one public address this way." },
    ]}
  />
);

export const Dhcp = () => (
  <Sequence
    actors={["New PC", "Other devices", "DHCP server"]}
    steps={[
      { from: 0, to: "all", label: "Discover: is there a DHCP server?", text: "The PC has no address yet, so it cannot talk to anyone directly. It shouts a broadcast to the whole network." },
      { from: 2, to: 0, label: "Offer: you can have 192.168.1.57", text: "The DHCP server picks a free address from its pool and offers it." },
      { from: 0, to: "all", label: "Request: I will take 192.168.1.57", text: "The PC accepts. This is a broadcast too, so that any other DHCP server knows its offer was not chosen." },
      { from: 2, to: 0, label: "Acknowledge: it is yours for 24 hours", text: "The server confirms and sends the rest of the settings: subnet mask, default gateway and DNS server. The loan is called a lease." },
      { from: 0, to: 0, label: "Configured", text: "The PC applies the settings. Before the lease runs out it quietly asks the server to renew it." },
    ]}
  />
);

export const Dns = () => (
  <Sequence
    actors={["Your PC", "Resolver", "Root", ".com", "example.com"]}
    steps={[
      { from: 0, to: 1, label: "www.example.com?", text: "Your PC asks its DNS resolver, usually run by your provider or your router, for the address of www.example.com." },
      { from: 1, to: 2, label: "www.example.com?", text: "The resolver does not know, so it starts at the top: one of the root servers." },
      { from: 2, to: 1, label: "Ask the .com servers", text: "The root server does not know the answer either, but it knows who looks after everything ending in .com." },
      { from: 1, to: 3, label: "www.example.com?", text: "The resolver repeats the question to a .com server." },
      { from: 3, to: 1, label: "Ask example.com's server", text: "The .com server points to the name server that is responsible for example.com." },
      { from: 1, to: 4, label: "www.example.com?", text: "The resolver asks that server, the one with the real answer." },
      { from: 4, to: 1, label: "203.0.113.9", text: "The authoritative server replies with the IP address." },
      { from: 1, to: 0, label: "203.0.113.9", text: "The resolver passes the answer to your PC and keeps a copy in its cache, so the next person who asks gets it at once." },
    ]}
  />
);

export const TcpHandshake = () => (
  <Sequence
    actors={["Your PC", "Server"]}
    steps={[
      { from: 0, to: 1, label: "SYN: can we talk?", text: "Your PC asks to open a connection. SYN is short for synchronise." },
      { from: 1, to: 0, label: "SYN-ACK: yes, can you hear me?", text: "The server agrees and asks the same question back." },
      { from: 0, to: 1, label: "ACK: I hear you", text: "Your PC confirms. After these three messages, the three-way handshake, both sides know the other is there and listening." },
      { from: 0, to: 1, label: "Data, piece 1", text: "Now the real data flows. Every piece is numbered." },
      { from: 1, to: 0, label: "ACK: got piece 1", text: "The receiver acknowledges what arrived. If an acknowledgement does not come, the sender sends that piece again. This is what makes TCP reliable." },
      { from: 0, to: 1, label: "FIN: I am done", text: "When there is nothing more to send, each side says FIN and the connection is closed politely." },
    ]}
  />
);

export const UrlJourney = () => (
  <Sequence
    actors={["Your PC", "DNS server", "Gateway", "Web server"]}
    steps={[
      { from: 0, to: 1, label: "DNS: where is example.com?", text: "The browser needs an address, not a name. The PC asks its DNS server, unless the answer is still in its cache." },
      { from: 1, to: 0, label: "93.184.216.34", text: "DNS returns the address. In an interview, say this first: nothing else can start without it." },
      { from: 0, to: 0, label: "Local or remote?", text: "The PC compares the address with its own network using the subnet mask. It is a different network, so the packet must go to the default gateway." },
      { from: 0, to: "all", label: "ARP: who has the gateway?", text: "To send a frame to the gateway the PC needs its MAC address, so it broadcasts an ARP request. The gateway replies." },
      { from: 0, to: 2, label: "Frame to the gateway's MAC", text: "The packet is addressed to the web server's IP, inside a frame addressed to the gateway's MAC. Mention both: it shows you understand layers 2 and 3." },
      { from: 2, to: 3, label: "Routed, with NAT", text: "The router swaps the private source address for its public one, then routers forward the packet hop by hop, each choosing the best match in its routing table." },
      { from: 0, to: 3, label: "TCP SYN", text: "With a path in place, the PC opens a TCP connection to port 443." },
      { from: 3, to: 0, label: "SYN-ACK, then ACK", text: "The three-way handshake completes." },
      { from: 0, to: 3, label: "TLS handshake", text: "The two sides agree on encryption, and the server proves its identity with a certificate." },
      { from: 0, to: 3, label: "HTTP GET /", text: "Finally the browser asks for the page." },
      { from: 3, to: 0, label: "200 OK and the page", text: "The server sends the page back, and the browser draws it. A strong answer covers all of this in about a minute, then offers to go deeper on any step." },
    ]}
  />
);
