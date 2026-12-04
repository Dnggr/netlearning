"use client";
import { Capture } from "./Capture";

const PC = "192.168.1.10";
const DNS = "192.168.1.1";
const WEB = "93.184.216.34";

export const CaptureWeb = () => (
  <Capture
    intro="A PC opens https://example.com. This is everything it sent and received, in order. Select each row."
    packets={[
      { time: "0.000", src: "PC", dst: "Broadcast", proto: "ARP", info: "Who has 192.168.1.1? Tell 192.168.1.10", note: "Before anything else the PC needs the MAC address of its gateway, so it asks everyone on the local network. The destination is the broadcast address." },
      { time: "0.001", src: "Gateway", dst: "PC", proto: "ARP", info: "192.168.1.1 is at 00:1a:2b:3c:4d:5e", note: "The gateway answers directly. Now the PC can build frames addressed to it." },
      { time: "0.002", src: PC, dst: DNS, proto: "DNS", info: "Standard query A example.com", note: "The PC asks its DNS server for the address of the name. DNS uses UDP port 53, so there is no handshake first." },
      { time: "0.019", src: DNS, dst: PC, proto: "DNS", info: "Standard query response A 93.184.216.34", note: "The answer arrives 17 milliseconds later. The time column is how you measure a slow DNS server." },
      { time: "0.020", src: PC, dst: WEB, proto: "TCP", info: "51514 → 443 [SYN] Seq=0", note: "First step of the three-way handshake. The PC picked the random source port 51514 and is knocking on port 443, HTTPS." },
      { time: "0.031", src: WEB, dst: PC, proto: "TCP", info: "443 → 51514 [SYN, ACK] Seq=0 Ack=1", note: "The server accepts. If you see this packet, the server is up, the port is open, and the path works in both directions." },
      { time: "0.031", src: PC, dst: WEB, proto: "TCP", info: "51514 → 443 [ACK] Seq=1 Ack=1", note: "Handshake complete. The 11 milliseconds between SYN and SYN-ACK is the round-trip time to the server." },
      { time: "0.033", src: PC, dst: WEB, proto: "TLS", info: "Client Hello (SNI=example.com)", note: "Encryption starts. The Client Hello still shows the site name in readable form, which is useful: you can tell which site a connection is for even though the content is encrypted." },
      { time: "0.045", src: WEB, dst: PC, proto: "TLS", info: "Server Hello, Certificate", note: "The server sends its certificate to prove who it is." },
      { time: "0.060", src: PC, dst: WEB, proto: "TLS", info: "Application Data", note: "The actual web request, encrypted. In a capture you can see that it happened and how big it was, and nothing of what it said." },
      { time: "0.092", src: WEB, dst: PC, proto: "TLS", info: "Application Data", note: "The page coming back." },
      { time: "0.410", src: PC, dst: WEB, proto: "TCP", info: "51514 → 443 [FIN, ACK]", note: "The PC closes the connection politely. FIN means finished. Compare this with RST in the next lesson, which means refused or aborted." },
    ]}
  />
);

export const CaptureDns = () => (
  <Capture
    intro="Ticket: 'Nothing loads on my PC.' You capture on the PC while the user tries to open a site."
    packets={[
      { time: "0.000", src: PC, dst: DNS, proto: "DNS", info: "Standard query A intranet.example.com", note: "The PC asks its DNS server for the name. So far this is normal." },
      { time: "1.001", src: PC, dst: DNS, proto: "DNS", info: "Standard query A intranet.example.com", bad: true, note: "One second later, the same question again. The PC repeats it because no answer came." },
      { time: "3.002", src: PC, dst: DNS, proto: "DNS", info: "Standard query A intranet.example.com", bad: true, note: "And again, after a longer wait. Notice what is missing from this capture: there is not a single packet coming back from 192.168.1.1." },
      { time: "7.004", src: PC, dst: DNS, proto: "DNS", info: "Standard query A intranet.example.com", bad: true, note: "The last attempt. After this the browser gives up and shows an error. No TCP packet was ever sent, because the PC never learned an address to send it to." },
    ]}
    diagnosis={{
      q: "What does this capture prove?",
      options: ["The web server is down", "The DNS server is not answering this PC", "A firewall blocks port 443", "The PC has no IP address"],
      answer: 1,
      why: "Queries go out and nothing comes back, and the connection never gets as far as TCP. The web server was never contacted, so nothing can be said about it.",
    }}
  />
);

export const CaptureRefused = () => (
  <Capture
    intro="Ticket: 'The stock system says connection refused.' The application server is 10.0.0.8, port 8080."
    packets={[
      { time: "0.000", src: PC, dst: "10.0.0.8", proto: "TCP", info: "50122 → 8080 [SYN] Seq=0", note: "The PC starts a handshake with the server on port 8080." },
      { time: "0.002", src: "10.0.0.8", dst: PC, proto: "TCP", info: "8080 → 50122 [RST, ACK]", bad: true, note: "The server answers at once with RST: reset. This is a clear and fast no. It means the packet arrived, the machine is alive, and no program is listening on port 8080." },
      { time: "0.503", src: PC, dst: "10.0.0.8", proto: "TCP", info: "50123 → 8080 [SYN] Seq=0", note: "The application tries again from a new source port." },
      { time: "0.505", src: "10.0.0.8", dst: PC, proto: "TCP", info: "8080 → 50123 [RST, ACK]", bad: true, note: "Refused again, in two milliseconds. A reply this fast comes from the server itself." },
    ]}
    diagnosis={{
      q: "Where is the fault?",
      options: ["In the network path: a router is dropping the packets", "On the server: the application is not running or not listening on that port", "In DNS", "In the PC's cable"],
      answer: 1,
      why: "The network delivered the SYN and delivered the answer. The answer was a reset, which the server's own operating system sends when nothing listens on the port. This is a job for the server team, and the capture is your proof.",
    }}
  />
);

export const CaptureTimeout = () => (
  <Capture
    intro="Ticket: 'The payroll site just hangs and then times out.' The server is 10.0.0.9, port 443."
    packets={[
      { time: "0.000", src: PC, dst: "10.0.0.9", proto: "TCP", info: "50200 → 443 [SYN] Seq=0", note: "The PC starts a handshake." },
      { time: "1.002", src: PC, dst: "10.0.0.9", proto: "TCP", info: "[TCP Retransmission] 50200 → 443 [SYN]", bad: true, note: "No answer, so one second later the PC sends the same SYN again. The capture tool marks it as a retransmission." },
      { time: "3.004", src: PC, dst: "10.0.0.9", proto: "TCP", info: "[TCP Retransmission] 50200 → 443 [SYN]", bad: true, note: "Still nothing. The gap doubles each time. This doubling is what the user experiences as hanging." },
      { time: "7.008", src: PC, dst: "10.0.0.9", proto: "TCP", info: "[TCP Retransmission] 50200 → 443 [SYN]", bad: true, note: "After this the PC gives up. Unlike the refused connection, there was no reply of any kind: no SYN-ACK and no RST." },
    ]}
    diagnosis={{
      q: "Silence instead of a reset. What are the likely causes?",
      options: ["The application is stopped but the server is up", "A firewall is silently dropping the packets, or the server is off or unreachable", "The DNS server is down", "The user typed the wrong password"],
      answer: 1,
      why: "A running machine with a closed port answers with RST. Silence means the SYN never arrived or the reply never returned: a firewall or ACL dropping it, a routing problem, or a server that is switched off. Ping and traceroute tell those apart.",
    }}
  />
);

export const CaptureLoss = () => (
  <Capture
    intro="Ticket: 'Downloads from the file server are painfully slow.' The connection works, so you look at how it behaves."
    packets={[
      { time: "0.000", src: "10.0.0.20", dst: PC, proto: "TCP", info: "445 → 50300 [ACK] Seq=1 Len=1460", note: "The file server sends a full segment of 1460 bytes, starting at byte 1." },
      { time: "0.000", src: "10.0.0.20", dst: PC, proto: "TCP", info: "445 → 50300 [ACK] Seq=1461 Len=1460", note: "The next segment, starting at byte 1461." },
      { time: "0.001", src: "10.0.0.20", dst: PC, proto: "TCP", info: "445 → 50300 [ACK] Seq=4381 Len=1460", bad: true, note: "Look at the sequence number: it jumped from 1461 to 4381. The segment that starts at 2921 never arrived. It was lost somewhere on the way." },
      { time: "0.001", src: PC, dst: "10.0.0.20", proto: "TCP", info: "[TCP Dup ACK] 50300 → 445 Ack=2921", bad: true, note: "The PC tells the server: I am still waiting for byte 2921. It repeats this acknowledgement for every later segment that arrives, hence duplicate ACK." },
      { time: "0.002", src: PC, dst: "10.0.0.20", proto: "TCP", info: "[TCP Dup ACK] 50300 → 445 Ack=2921", bad: true, note: "The same message again. Three of these in a row tell the server to resend without waiting." },
      { time: "0.214", src: "10.0.0.20", dst: PC, proto: "TCP", info: "[TCP Retransmission] 445 → 50300 Seq=2921", bad: true, note: "The server sends the missing segment again, 200 milliseconds later. Every loss costs a pause like this, and the server slows its sending rate as well. A few percent of loss can cut the speed by more than half." },
    ]}
    diagnosis={{
      q: "Retransmissions and duplicate ACKs all through a capture point to what?",
      options: ["A wrong DNS server", "Packet loss on the path: a bad cable, a duplex mismatch, a failing port or an overloaded link", "A closed port on the server", "A wrong default gateway"],
      answer: 1,
      why: "The connection works, so addressing, routing and ports are fine. Data is being lost in transit. Check the error counters on each switch port along the path with show interfaces.",
    }}
  />
);
