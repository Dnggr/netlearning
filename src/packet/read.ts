// Reads the XML inside a Packet Tracer file into a small model.
// Packet Tracer writes raw control characters into its XML, which a strict parser refuses, so this has its own.
// Rule for everything here: what cannot be found is `undefined` ("could not read"), never a wrong answer.
import { normalise, parseConfig, portName, type Config } from "./ios.ts";

export type Node = { tag: string; attrs: string; text: string; kids: Node[] };

const entities: Record<string, string> = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
const decode = (s: string) =>
  s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => {
    if (name) return Object.hasOwn(entities, name) ? entities[name] : all;
    const code = parseInt(hex ?? dec, hex ? 16 : 10);
    return code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

export function parseXml(xml: string): Node {
  const root: Node = { tag: "", attrs: "", text: "", kids: [] };
  const stack = [root];
  let at = 0;
  while (at < xml.length) {
    const open = xml.indexOf("<", at);
    if (open < 0) break;
    const top = stack[stack.length - 1];
    if (open > at) top.text += decode(xml.slice(at, open));
    const skip = xml.startsWith("<!--", open) ? "-->" : xml.startsWith("<![CDATA[", open) ? "]]>" : ">";
    const close = xml.indexOf(skip, open);
    if (close < 0) break;
    if (skip === "]]>") top.text += xml.slice(open + 9, close);
    else if (skip === ">" && xml[open + 1] === "/") {
      const tag = xml.slice(open + 2, close).trim();
      // A stray closing tag is ignored. One that closes an outer element closes the inner ones too.
      for (let i = stack.length - 1; i > 0; i--)
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
    } else if (skip === ">" && xml[open + 1] !== "?" && xml[open + 1] !== "!") {
      const inside = xml.slice(open + 1, close);
      const m = /^([^\s/]+)([\s\S]*)$/.exec(inside);
      if (m) {
        const node: Node = { tag: m[1], attrs: decode(m[2]), text: "", kids: [] };
        top.kids.push(node);
        if (!inside.endsWith("/")) stack.push(node);
      }
    }
    at = close + skip.length;
  }
  return root;
}

function all(node: Node, test: (n: Node) => boolean, out: Node[] = [], skip?: (n: Node) => boolean): Node[] {
  for (const kid of node.kids) {
    if (skip?.(kid)) continue;
    if (test(kid)) out.push(kid);
    all(kid, test, out, skip);
  }
  return out;
}
const tagged = (node: Node, tag: string) => all(node, (n) => n.tag === tag);
const first = (node: Node, tag: string) => tagged(node, tag)[0] as Node | undefined;
const child = (node: Node, tag: string) => node.kids.find((n) => n.tag === tag);
const attr = (node: Node, name: string) => new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, "i").exec(node.attrs)?.[1];
const isIp = (s: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(s);
const yes = (s: string) => /^(1|true|yes|on)$/i.test(s.trim());

export type Device = {
  name: string;
  model: string;
  config?: Config;
  vlans?: Map<number, string>;
  // For a PC or a server. "" means that the box is empty.
  ip?: string;
  mask?: string;
  gateway?: string;
  dns?: string;
  dhcp?: boolean;
  sshKeys?: boolean;
  saved?: boolean; // has a startup configuration
  http?: boolean;
  dnsOn?: boolean;
  dnsRecords?: [string, string][];
  dhcpOn?: boolean;
  pools?: { gateway: string; start: string; dns: string }[]; // the DHCP pools of a server
};
export type Net = { devices: Device[]; links?: { a: string; ap: string; b: string; bp: string }[]; version: string };

function readDevice(node: Node): Device {
  const engine = child(node, "ENGINE") ?? node;
  const type = child(engine, "TYPE");
  const device: Device = {
    name: (child(engine, "NAME")?.text ?? "").trim(),
    model: (type && attr(type, "model")) || type?.text.trim() || "",
  };

  const running = first(engine, "RUNNINGCONFIG") ?? first(engine, "RUNNING_CONFIG");
  if (running) {
    const lines = tagged(running, "LINE");
    device.config = parseConfig(lines.length ? lines.map((l) => l.text) : running.text.split(/\r?\n/));
  }

  const vlans = first(engine, "VLANS");
  if (vlans) {
    device.vlans = new Map();
    for (const v of tagged(vlans, "VLAN")) {
      const id = Number(attr(v, "number") ?? child(v, "NUMBER")?.text ?? attr(v, "id") ?? NaN);
      if (id) device.vlans.set(id, (attr(v, "name") ?? child(v, "NAME")?.text ?? v.text).trim());
    }
  }

  // The address boxes of a PC. The services of a server have addresses of their own, so they are left out.
  const service = (n: Node) => /_SERVERS?$/.test(n.tag) || /IPV6/.test(n.tag);
  const ports = all(engine, (n) => n.tag === "PORT" && n.kids.length > 0, [], service);
  const port = ports.find((p) => isIp(child(p, "IP")?.text.trim() ?? "")) ?? ports.find((p) => child(p, "IP"));
  if (port) {
    device.ip = child(port, "IP")!.text.trim();
    device.mask = child(port, "SUBNET")?.text.trim();
  }
  const box = (tag: RegExp) => {
    const found = all(engine, (n) => tag.test(n.tag) && n.kids.length === 0, [], service).map((n) => n.text.trim());
    return found.find((v) => isIp(v) && v !== "0.0.0.0") ?? (found.length ? "" : undefined);
  };
  device.gateway = box(/GATEWAY$/);
  const dnsClient = first(engine, "DNS_CLIENT");
  device.dns = box(/^(PORT_)?DNS$/) || (dnsClient ? (all(dnsClient, (n) => isIp(n.text.trim()))[0]?.text.trim() ?? "") : box(/^(PORT_)?DNS$/));
  // The setting is on the network card. DHCP_ENABLED, elsewhere in the file, belongs to the desktop apps.
  const dhcp = all(engine, (n) => n.tag === "PORT_DHCP_ENABLE", [], service);
  if (dhcp.length) device.dhcp = dhcp.some((n) => yes(n.text));

  const keys = child(engine, "SECURITY");
  const bits = keys && child(keys, "MODULUS_BITS");
  if (keys && bits) device.sshKeys = Number(bits.text) > 0 || !!child(keys, "RSA_KEY")?.text.trim();
  const startup = child(engine, "STARTUPCONFIG");
  if (startup) device.saved = startup.kids.length > 0 || startup.text.trim() !== "";

  const http = first(engine, "HTTP_SERVER");
  const on = http && all(http, (n) => /^ENABLED?$/.test(n.tag))[0];
  if (on) device.http = yes(on.text);

  const dnsServer = first(engine, "DNS_SERVER");
  if (dnsServer && dnsServer.kids.length) {
    const running = child(dnsServer, "ENABLED");
    if (running) device.dnsOn = yes(running.text);
    device.dnsRecords = [];
    for (const n of all(dnsServer, (k) => k.kids.length > 1)) {
      const name = child(n, "NAME")?.text.trim();
      const ip = n.kids.find((k) => isIp(k.text.trim()))?.text.trim();
      if (name && ip) device.dnsRecords.push([name.toLowerCase(), ip]);
    }
  }
  const dhcpServer = first(engine, "DHCP_SERVERS") ?? first(engine, "DHCP_SERVER");
  if (dhcpServer) {
    const value = (pool: Node, tag: string) => child(pool, tag)?.text.trim() ?? "";
    device.pools = tagged(dhcpServer, "POOL").map((p) => ({ gateway: value(p, "DEFAULT_ROUTER"), start: value(p, "START_IP"), dns: value(p, "DNS_SERVER") }));
    const running = tagged(dhcpServer, "ENABLED");
    if (running.length) device.dhcpOn = running.some((n) => yes(n.text));
  }
  return device;
}

export function readNet(xml: string): Net {
  const root = parseXml(xml);
  const network = first(root, "NETWORK") ?? root;
  const holder = first(network, "DEVICES");
  if (!holder) throw new Error("no devices");
  const nodes = holder.kids.filter((n) => n.tag === "DEVICE");
  const devices = nodes.map(readDevice);

  // A cable names its two ends by a reference, or by position in the list in older files.
  const byRef = new Map<string, string>();
  nodes.forEach((n, i) => {
    byRef.set(String(i), devices[i].name);
    for (const ref of tagged(n, "SAVE_REF_ID")) byRef.set(ref.text.trim(), devices[i].name);
  });
  let links: Net["links"];
  const list = first(network, "LINKS");
  if (list) {
    links = [];
    for (const link of list.kids) {
      const from = first(link, "FROM");
      const to = first(link, "TO");
      const ports = tagged(link, "PORT").map((p) => portName(p.text.trim()));
      const a = from && byRef.get(from.text.trim());
      const b = to && byRef.get(to.text.trim());
      // One end that makes no sense means that this reader does not know the format. Then no cable is judged.
      if (!a || !b || ports.length < 2) {
        links = undefined;
        break;
      }
      links.push({ a, ap: ports[0], b, bp: ports[1] });
    }
  }
  return { devices, links, version: first(root, "VERSION")?.text.trim() ?? "" };
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.toLowerCase();
export const findDevice = (net: Net, name: string) => net.devices.find((d) => same(d.name, name)) ?? net.devices.find((d) => d.config?.lines.includes(normalise(`hostname ${name}`)));
