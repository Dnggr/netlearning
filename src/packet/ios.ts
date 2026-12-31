// Cisco IOS configuration: one spelling for every line, so that what a person types can be
// compared with what Packet Tracer saves.
const kinds: [RegExp, string][] = [
  [/^(?:f|fa|fas|fastethernet)$/i, "fastethernet"],
  [/^(?:g|gi|gig|gigabitethernet)$/i, "gigabitethernet"],
  [/^(?:s|se|ser|serial)$/i, "serial"],
  [/^(?:vl|vlan)$/i, "vlan"],
  [/^(?:po|port-channel)$/i, "port-channel"],
  [/^(?:lo|loopback)$/i, "loopback"],
  [/^(?:tu|tunnel)$/i, "tunnel"],
];

export function portName(text: string): string {
  const m = /^([a-z-]+)\s*(\d[\d/.]*)$/i.exec(text.trim());
  const kind = m && kinds.find(([test]) => test.test(m[1]))?.[1];
  return kind ? kind + m[2] : text.trim().toLowerCase();
}

const nice: [string, string][] = [["fastethernet", "F"], ["gigabitethernet", "G"], ["serial", "S"], ["vlan", "VLAN "], ["port-channel", "Port-channel "], ["loopback", "Loopback "], ["tunnel", "Tunnel "]];
// The short form that people say: G0/1, F0/2, VLAN 10.
export const shortPort = (port: string) => {
  const hit = nice.find(([long]) => port.startsWith(long));
  return hit ? hit[1] + port.slice(hit[0].length) : port;
};

// "10,20-22" to "10,20,21,22"
export const expandList = (text: string) =>
  text
    .split(",")
    .flatMap((part) => {
      const [a, b] = part.split("-").map(Number);
      return b && b - a < 4095 ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a];
    })
    .sort((a, b) => a - b)
    .join(",");

const ports: Record<string, string> = { "80": "www", "23": "telnet", "21": "ftp", "25": "smtp", "53": "domain", "110": "pop3" };

export function normalise(line: string): string {
  let s = line.replace(/[\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  const head = /^interface (?!range)(.+)$/.exec(s);
  if (head) return `interface ${portName(head[1])}`;
  s = s.replace(/\b(fastethernet|gigabitethernet|serial|loopback|tunnel|fa|gi|se|lo|f|g|s) ?(\d+(?:\/\d+)*(?:\.\d+)?)(?= |$)/g, (all, kind, n) => (kind.length > 2 || n.includes("/") || kind === "lo" ? portName(kind + n) : all));
  s = s.replace(/^((?:no )?ip domain)[ -](name|lookup)/, "$1-$2").replace(/^logging host /, "logging ").replace(/^line console /, "line con ");
  s = s.replace(/^(switchport trunk allowed vlan|ip dhcp snooping vlan) ([\d,-]+)$/, (_, a, list) => `${a} ${expandList(list)}`);
  if (/^(access-list \d+ |\d+ )?(permit|deny) /.test(s)) {
    s = s
      .replace(/^\d+ (?=permit|deny)/, "")
      .replace(/ 0\.0\.0\.0 255\.255\.255\.255/g, " any")
      .replace(/ (\d+\.\d+\.\d+\.\d+) 0\.0\.0\.0(?= |$)/g, " host $1")
      .replace(/\b(eq) (\d+)/g, (_, eq, n) => `${eq} ${ports[n] ?? n}`)
      .replace(/^(access-list \d+ )?(permit|deny) (\d+\.\d+\.\d+\.\d+)$/, (_, a = "", b, ip) => `${a}${b} host ${ip}`);
  }
  return s;
}

const heads = /^(interface|router|line|ip dhcp pool|vlan \d+$|ip access-list|ipv6 router|ipv6 dhcp pool|ipv6 access-list|class-map|policy-map|crypto isakmp policy|crypto map)\b/;

export type Section = { head: string; lines: string[] };
export type Config = { lines: string[]; sections: Section[] };

export function parseConfig(raw: string[]): Config {
  const config: Config = { lines: [], sections: [] };
  const indented = raw.some((l) => /^ +\S/.test(l));
  let section: Section | undefined;
  for (const text of raw) {
    const line = normalise(text);
    if (!line) continue;
    if (line === "!") {
      section = undefined;
      continue;
    }
    const inside = section && (indented ? /^\s/.test(text) : !heads.test(line));
    if (inside) section!.lines.push(line);
    else if (heads.test(line)) {
      section = { head: line, lines: [] };
      config.sections.push(section);
    } else {
      section = undefined;
      // Packet Tracer may join the VLANs that have the same priority. Here each one gets a line of its own.
      const stp = /^spanning-tree vlan ([\d,-]+) priority (\d+)$/.exec(line);
      if (stp) for (const id of expandList(stp[1]).split(",")) config.lines.push(`spanning-tree vlan ${id} priority ${stp[2]}`);
      else config.lines.push(line);
    }
  }
  return config;
}

// "interface range F0/1-3, G0/1" to its ports.
export function expandPorts(text: string): string[] {
  return text.split(",").flatMap((part) => {
    const m = /^\s*([a-z-]+\s*(?:\d+\/)*)(\d+)(?:\s*-\s*(\d+))?\s*$/i.exec(part);
    if (!m) return [portName(part)];
    const from = Number(m[2]);
    return Array.from({ length: Number(m[3] ?? from) - from + 1 }, (_, i) => portName(m[1] + (from + i)));
  });
}
