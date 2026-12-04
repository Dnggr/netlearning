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
