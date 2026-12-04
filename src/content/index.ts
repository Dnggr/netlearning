import { module1 } from "./module1";
import { module2 } from "./module2";
import type { Module } from "./types";

const soon = (slug: string, title: string, summary: string): Module => ({
  slug,
  title,
  summary,
  lessons: [],
  quiz: [],
  tips: [],
});

// A module with no lessons is listed on the home page as not ready yet.
export const modules: Module[] = [
  module1,
  module2,
  soon("addressing", "Addressing", "Binary, IPv4, subnetting, MAC and IP addresses, and a first look at IPv6."),
  soon("switching-and-routing", "Switching and routing", "ARP, MAC tables, VLANs, routing tables and NAT."),
  soon("services", "Services", "DHCP, DNS, the TCP handshake and port numbers."),
  soon("troubleshooting", "Troubleshooting", "Real support tickets, solved with ping, traceroute and ipconfig."),
];

export const ready = modules.filter((m) => m.lessons.length > 0);

export const getModule = (slug: string) => modules.find((m) => m.slug === slug);
