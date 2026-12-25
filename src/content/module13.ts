import type { Module } from "./types";

export const module13: Module = {
  slug: "packet-captures",
  title: "Reading packet captures",
  summary: "See the actual packets on the wire. A capture ends arguments, because it shows what really happened.",
  lessons: [
    {
      slug: "what-a-capture-shows",
      title: "What a capture shows",
      body: [
        "Every tool so far reports a result: the ping worked, the page did not load. A **packet capture** shows the conversation itself, packet by packet. It is the nearest thing networking has to proof.",
        "The standard tool is **Wireshark**, which is free. On servers without a screen the same job is done by **tcpdump**. Both record every packet that passes a network card and show it as a list.",
        "Each row is one packet. The columns are a number, the **time**, the **source**, the **destination**, the **protocol**, and a one-line summary of what the packet says.",
        "This is a healthy visit to a website. You know every step of it already from earlier modules. Select each row and connect it to what you learned.",
        { visual: "capture-web" },
        "Three habits make captures readable. Read the **time** column: gaps show where the waiting happens. Read the **direction**: who is talking, and does the other side answer? And notice **what is missing**, which is often the whole finding.",
        {
          real: "Where you capture matters. A capture on the PC shows what the PC sent and received. If a packet leaves the PC and never reaches the server, a second capture at the server proves that something in between dropped it.",
        },
      ],
      tricks: [
        "Right-click any packet in Wireshark and choose **Follow, TCP Stream** to see one whole conversation and hide everything else.",
        "Set the time column to **seconds since the previous displayed packet**. Delays then stand out as large numbers.",
        "A normal connection always opens with the same three packets: SYN, SYN-ACK, ACK. Find those first and you know the connection was established.",
        "Capturing other people's traffic needs permission. Capture on your own machine or on equipment you are responsible for.",
      ],
      check: {
        q: "In a capture of a working web visit, which packets come first, before any TCP?",
        options: ["TLS Client Hello", "The DNS query and its answer", "HTTP GET", "TCP FIN"],
        answer: 1,
        why: "The PC cannot open a connection until it knows the server's address, so the name lookup comes first.",
      },
    },
    {
      slug: "filters",
      title: "Finding the needle: filters",
      body: [
        "A real capture holds thousands of packets a second. Nobody reads them all. You **filter** down to the conversation you care about.",
        "A display filter is a short expression typed in the bar at the top. **ip.addr == 10.0.0.5** shows only packets to or from that address. **tcp.port == 443** shows only that port. A protocol name by itself, such as **dns** or **arp**, shows only that protocol.",
        "Combine filters with **and**, **or** and **not**: ip.addr == 10.0.0.5 and tcp.port == 443. To hide noise: not arp and not dns.",
        "Some filters find trouble directly. **tcp.flags.reset == 1** finds refused and aborted connections. **tcp.analysis.retransmission** finds resent packets, which means loss.",
        { visual: "filter-match" },
        "A capture filter is different: it decides what gets recorded in the first place. With tcpdump you might run **tcpdump -i eth0 host 10.0.0.5 and port 443 -w problem.pcap**, then open the saved file in Wireshark.",
        {
          tip: "Start wide and narrow down. First filter to the one client and one server involved. Then look at what remains before filtering further, or you may filter away the very packets that explain the fault.",
        },
      ],
      tricks: [
        "The filter bar turns **green** when the expression is valid and red when it is not. Use that as a spell-checker.",
        "Right-click a field in any packet and choose **Apply as Filter**. Wireshark writes the filter for you, so you never need to memorise field names.",
        "Three filters cover most tickets: ip.addr == x, tcp.port == y, and tcp.flags.reset == 1.",
        "Save the capture file and attach it to the ticket. A capture is evidence that somebody else can check.",
      ],
      check: {
        q: "Which filter shows only traffic between your PC and the server 10.0.0.5 on HTTPS?",
        options: ["dns", "ip.addr == 10.0.0.5 and tcp.port == 443", "tcp.flags.reset == 1", "arp or dns"],
        answer: 1,
        why: "ip.addr narrows it to the server and tcp.port to HTTPS. Joining them with and requires both.",
      },
    },
    {
      slug: "three-ways-to-fail",
      title: "Three ways to fail",
      body: [
        "To a user, \"it does not work\" is one symptom. In a capture it is one of three quite different pictures, and each one sends you to a different team.",
        "**Picture 1: the question is never answered.**",
        { visual: "capture-dns" },
        "**Picture 2: a fast, clear no.**",
        { visual: "capture-refused" },
        "**Picture 3: silence.**",
        { visual: "capture-timeout" },
        "The difference between the last two is worth memorising. A **reset** comes back in milliseconds and means the machine is there and nothing is listening. **Silence** means the packet was dropped on the way, or the machine is not there at all.",
        "The user experiences these differently too. Refused fails instantly. Silence hangs for many seconds first. Asking \"does it fail straight away or after a wait?\" tells you which picture to expect before you capture anything.",
        {
          real: "This is how you end the argument between the network team and the server team. \"The SYN reaches your server and your server sends a reset\" is not an opinion. Neither is \"the SYN leaves our switch and nothing ever comes back.\"",
        },
      ],
      tricks: [
        "**RST means refused. Nothing means dropped.** Refused is a server problem. Dropped is a path or firewall problem.",
        "Ask the user: does it fail **instantly** or **after a long wait**? Instantly suggests a reset, a wait suggests silent drops.",
        "If there is no TCP at all in the capture, look earlier: the fault is in DNS or ARP, before the connection could start.",
        "Retransmitted SYNs arrive at doubling intervals: 1 second, 2, 4. That pattern in a capture means nobody answered.",
      ],
      check: {
        q: "A capture shows a SYN from the PC answered immediately by RST, ACK from the server. What do you conclude?",
        options: ["A firewall is dropping the traffic", "The server is reachable, but nothing is listening on that port", "The DNS server is down", "The PC's gateway is wrong"],
        answer: 1,
        why: "The reset came from the server, so the path works both ways. The server's operating system refuses because no program has that port open.",
      },
    },
    {
      slug: "slow-is-a-fault-too",
      title: "Slow is a fault too",
      body: [
        "The hardest tickets are the ones where everything works, badly. A capture shows why.",
        "TCP numbers every byte it sends. The receiver acknowledges what it has. When a segment goes missing, both sides notice, and you can watch them deal with it.",
        { visual: "capture-loss" },
        "A little of this is normal on any network. A capture full of it means the path is losing packets, and the usual causes are at layer 1: a damaged cable, a failing port, a duplex mismatch, or a link carrying more than it can hold.",
        "The other common cause of slowness is **delay**, and the time column shows whose it is. If the server takes two seconds to answer a request the network delivered in two milliseconds, the server is slow, and the network is not.",
        "When you report what you found, give evidence that someone else can check: where you captured, the filter you used, the packet numbers that show the problem, and what you conclude from them.",
        {
          real: "\"The network is slow\" is the most common complaint in IT, and the network is to blame less than half the time. Measuring where the time goes, instead of guessing, is a skill many working engineers never develop.",
        },
      ],
      tricks: [
        "In Wireshark open **Statistics, then Conversations** to see who is sending the most. A single device flooding the link shows up at once.",
        "**Analyze, then Expert Information** lists every retransmission, reset and duplicate ACK in the capture, with counts.",
        "Measure the network from the handshake: the gap between SYN and SYN-ACK is the round trip. Measure the server from the gap between request and first reply.",
        "After finding loss in a capture, confirm it on the switch: show interfaces on each port along the path, and look for rising CRC and input errors.",
      ],
      check: {
        q: "The SYN to SYN-ACK gap is 2 ms. The gap between the request and the server's first reply is 3 seconds. Where is the delay?",
        options: ["In the network path", "In the server or its application", "In DNS", "In the PC's cable"],
        answer: 1,
        why: "The handshake shows the network round trip is fast. The long wait is the server thinking before it answers.",
      },
    },
  ],
  quiz: [
    { q: "Which free tool is the standard for looking at packet captures?", options: ["Wireshark", "Packet Tracer", "Notepad", "PuTTY"], answer: 0, why: "Wireshark records and displays packets. tcpdump does the capturing on machines without a screen." },
    { q: "Which three packets open every TCP connection?", options: ["GET, POST, PUT", "SYN, SYN-ACK, ACK", "Discover, Offer, Request", "FIN, ACK, RST"], answer: 1, why: "The three-way handshake. Finding it in a capture proves the connection was established." },
    { q: "What does a TCP RST in reply to a SYN mean?", options: ["The packet was lost on the way and has to be sent again", "The connection was refused: nothing is listening on that port", "The DNS lookup failed", "The link is congested"], answer: 1, why: "A reset is an immediate refusal sent by the machine that received the SYN." },
    { q: "SYN packets are retransmitted and nothing ever comes back. What does that suggest?", options: ["The service is stopped on a running server", "The packets are being dropped, or the server is unreachable", "The password is wrong", "The page is very large"], answer: 1, why: "A running machine would answer with a SYN-ACK or a reset. Silence points at a firewall, a route or a dead host." },
    { q: "Which display filter finds refused and aborted connections?", options: ["dns", "tcp.flags.reset == 1", "ip.addr == 10.0.0.5", "arp"], answer: 1, why: "It matches every packet with the reset flag set." },
    { q: "Many retransmissions and duplicate ACKs in a capture indicate what?", options: ["Packet loss on the path", "A DNS failure", "A closed port", "A wrong subnet mask on the server"], answer: 0, why: "Both are TCP recovering from segments that did not arrive." },
    { q: "DNS queries leave the PC repeatedly and no reply arrives. No TCP appears at all. Which statement is true?", options: ["The web server is down", "Nothing can be said about the web server, because it was never contacted", "The web server refused the connection", "The web server is slow"], answer: 1, why: "Without an address the PC never sent anything to the web server. The fault is in name resolution." },
    { q: "Why does it matter where a capture is taken?", options: ["It does not matter", "Each capture point shows only what passed that point, so two points can show where a packet disappeared", "Captures only work on servers", "Wireshark needs the gateway's password"], answer: 1, why: "A packet seen leaving the PC and never seen at the server was dropped in between." },
  ],
  tips: [
    "Read time, direction, and what is missing.",
    "RST is a fast no from the server. Silence is a drop on the path. No TCP at all means the problem is earlier, in DNS or ARP.",
    "Filters to know: ip.addr, tcp.port, a protocol name, tcp.flags.reset == 1, tcp.analysis.retransmission.",
    "Network delay is the SYN to SYN-ACK gap. Server delay is the gap between a request and its reply.",
    "Install Wireshark and capture your own web browsing for ten minutes. Recognising normal is the first skill.",
    "Report evidence: where you captured, the filter, the packet numbers, and your conclusion.",
  ],
};
