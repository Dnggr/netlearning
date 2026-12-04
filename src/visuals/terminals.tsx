"use client";
import { Terminal, type Scenario } from "./Terminal";

const names = { "example.com": "203.0.113.9", "www.example.com": "203.0.113.9" };
const internet = ["8.8.8.8", "1.1.1.1", "203.0.113.9"];

const healthy: Scenario = {
  ip: "192.168.1.23",
  prefix: 24,
  gateway: "192.168.1.1",
  dns: "192.168.1.1",
  dhcp: true,
  up: ["192.168.1.1", "192.168.1.50", ...internet],
  names,
  dnsWorks: true,
};

const dnsTicket: Scenario = {
  ...healthy,
  ticket: "\"The Wi-Fi says connected, but no website will open. It worked yesterday.\"",
  notes: "From Rosa at the front desk.",
  dns: "192.168.1.53",
  dnsWorks: false,
  diagnosis: {
    q: "What is wrong with Rosa's PC?",
    options: [
      "The Wi-Fi signal is too weak",
      "The router has lost its internet connection",
      "The DNS server it uses is not answering",
      "The default gateway is wrong",
    ],
    answer: 2,
    why: "Pinging the gateway and 8.8.8.8 works, so the Wi-Fi, the router and the internet link are all fine. Only names fail, and nslookup times out against 192.168.1.53. Point the PC at a DNS server that works.",
  },
};

const dhcpTicket: Scenario = {
  ...healthy,
  ticket: "\"Since this morning my PC cannot reach anything. No internet, no printer, nothing.\"",
  notes: "From Daniel in accounts. The cable is plugged in and the link light is on.",
  ip: "169.254.37.12",
  prefix: 16,
  gateway: "",
  dns: "",
  up: [],
  dnsWorks: false,
  diagnosis: {
    q: "What is wrong with Daniel's PC?",
    options: [
      "It did not get an address from the DHCP server",
      "The DNS server is down",
      "The network cable is unplugged",
      "The website he wants is down",
    ],
    answer: 0,
    why: "An address starting with 169.254 is one the PC made up for itself after nobody answered its DHCP request. There is no gateway and no DNS either. Find out why DHCP did not answer: the server may be down or its pool of addresses may be used up.",
  },
};

const gatewayTicket: Scenario = {
  ...healthy,
  ticket: "\"I can print, but I cannot get on the internet. Everyone around me is fine.\"",
  notes: "From Mei in sales. Office notes: the router is 192.168.1.1 and the printer is 192.168.1.50. Her PC was set up by hand last week.",
  gateway: "192.168.1.254",
  dns: "8.8.8.8",
  dhcp: false,
  up: ["192.168.1.1", "192.168.1.50"],
  dnsWorks: false,
  diagnosis: {
    q: "What is wrong with Mei's PC?",
    options: [
      "The provider has an outage",
      "The printer is misconfigured",
      "The DNS server is down",
      "The default gateway was typed in wrong",
    ],
    answer: 3,
    why: "The printer and the real router at 192.168.1.1 both answer, so the local network works. But ipconfig shows the gateway as 192.168.1.254, where nothing lives, so everything bound for another network goes nowhere. Names fail too, because the DNS server is out on the internet.",
  },
};

export const FreeTerminal = () => <Terminal scenario={healthy} />;
export const TicketDns = () => <Terminal scenario={dnsTicket} />;
export const TicketDhcp = () => <Terminal scenario={dhcpTicket} />;
export const TicketGateway = () => <Terminal scenario={gatewayTicket} />;
