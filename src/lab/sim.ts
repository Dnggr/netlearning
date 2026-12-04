// A small network simulator: enough to teach same-subnet delivery,
// default gateways and static routes. No ARP caches, no VLANs, no NAT.

export type Port = { ip: string; prefix: number };
export type Route = { net: string; prefix: number; via: string };
export type Device = {
  id: string;
  kind: "pc" | "switch" | "router";
  name: string;
  x: number;
  y: number;
  // PC settings
  ip: string;
  prefix: number;
  gateway: string;
  // Router settings. Ports are keyed by the id of the cable plugged into them.
  ports: Record<string, Port>;
  routes: Route[];
};
export type Link = { id: string; a: string; b: string };
export type Net = { devices: Device[]; links: Link[]; seq: number };

export type PingResult = { ok: boolean; path: string[]; why: string; targetId?: string };

export function parseIp(text: string): number | null {
  const parts = text.trim().split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part) || Number(part) > 255) return null;
    value = value * 256 + Number(part);
  }
  return value;
}

export const maskOf = (prefix: number) => (prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0);

export const ipText = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");

export const maskText = (prefix: number) => ipText(maskOf(prefix));

export const sameNet = (a: number, b: number, prefix: number) => (a & maskOf(prefix)) === (b & maskOf(prefix));

const linksOf = (net: Net, id: string) => net.links.filter((l) => l.a === id || l.b === id);
const otherEnd = (link: Link, id: string) => (link.a === id ? link.b : link.a);
const find = (net: Net, id: string) => net.devices.find((d) => d.id === id)!;

// Every address a device answers to.
export function addresses(net: Net, device: Device): string[] {
  if (device.kind === "pc") return parseIp(device.ip) === null ? [] : [device.ip];
  if (device.kind === "switch") return [];
  return linksOf(net, device.id)
    .map((l) => device.ports[l.id]?.ip ?? "")
    .filter((ip) => parseIp(ip) !== null);
}

const owns = (net: Net, device: Device, ip: number) => addresses(net, device).some((a) => parseIp(a) === ip);

// Look for the owner of `ip` on the cable segment behind `link`, passing through switches.
// Returns the devices crossed, ending with the owner.
function deliver(net: Net, from: Device, link: Link, ip: number): string[] | null {
  const seen = new Set([from.id]);
  const queue: { id: string; via: Link; path: string[] }[] = [{ id: otherEnd(link, from.id), via: link, path: [] }];
  while (queue.length) {
    const { id, via, path } = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const device = find(net, id);
    const here = [...path, id];
    if (device.kind === "switch") {
      for (const next of linksOf(net, id)) queue.push({ id: otherEnd(next, id), via: next, path: here });
    } else {
      const address = device.kind === "pc" ? device.ip : (device.ports[via.id]?.ip ?? "");
      if (parseIp(address) === ip) return here;
    }
  }
  return null;
}

// Carry one packet from `start` towards `dstText`, hop by hop.
function travel(net: Net, start: Device, dstText: string): PingResult {
  const dst = parseIp(dstText)!;
  const path = [start.id];
  let at = start;

  for (let hop = 0; hop < 16; hop++) {
    if (owns(net, at, dst)) return { ok: true, path, why: "", targetId: at.id };
    const fail = (why: string): PingResult => ({ ok: false, path, why });
    let out: Link | undefined;
    let nextHop = dst;

    if (at.kind === "pc") {
      if (at !== start) return fail(`${at.name} is not a router, so it drops a packet that is not addressed to it.`);
      const ip = parseIp(at.ip);
      if (ip === null) return fail(`${at.name} has no valid IP address.`);
      out = linksOf(net, at.id)[0];
      if (!out) return fail(`${at.name} is not cabled to anything.`);
      if (!sameNet(ip, dst, at.prefix)) {
        const gateway = parseIp(at.gateway);
        if (gateway === null)
          return fail(`${dstText} is in a different network from ${at.name}, and ${at.name} has no default gateway to send it to.`);
        if (!sameNet(ip, gateway, at.prefix))
          return fail(`${at.name}'s default gateway ${at.gateway} is not in its own network, so it cannot reach it.`);
        nextHop = gateway;
      }
    } else {
      const ports = linksOf(net, at.id)
        .map((link) => ({ link, ip: parseIp(at.ports[link.id]?.ip ?? ""), prefix: at.ports[link.id]?.prefix ?? 24 }))
        .filter((p) => p.ip !== null);
      const onLink = (ip: number) => ports.find((p) => sameNet(p.ip!, ip, p.prefix));
      out = onLink(dst)?.link;
      if (!out) {
        const route = at.routes
          .filter((r) => parseIp(r.net) !== null && parseIp(r.via) !== null && sameNet(parseIp(r.net)!, dst, r.prefix))
          .sort((a, b) => b.prefix - a.prefix)[0];
        if (!route)
          return fail(`${at.name} has no route to ${dstText}. It only knows the networks on its own ports. Add a static route.`);
        nextHop = parseIp(route.via)!;
        out = onLink(nextHop)?.link;
        if (!out)
          return fail(`${at.name} has a route through ${route.via}, but that address is not in a network on any of its ports.`);
      }
    }

    const segment = deliver(net, at, out, nextHop);
    if (!segment) {
      return fail(
        nextHop === dst
          ? `${at.name} asked "who has ${dstText}?" on its cable and nobody answered. No device there has that address.`
          : `${at.name} tried to hand the packet to its next hop, but nobody on that cable answered for it.`,
      );
    }
    path.push(...segment);
    at = find(net, segment[segment.length - 1]);
  }
  return { ok: false, path, why: "The packet went round in circles until it was thrown away. Two routes point at each other." };
}

// A ping is a request there and a reply back. Both must arrive.
export function ping(net: Net, fromId: string, toIp: string): PingResult {
  const from = find(net, fromId);
  const there = travel(net, from, toIp);
  if (!there.ok) return there;
  const target = find(net, there.targetId!);
  const back = travel(net, target, from.ip);
  const path = [...there.path, ...back.path.slice(1)];
  if (!back.ok)
    return { ok: false, path, why: `The ping reached ${target.name}, but the reply got lost on the way back. ${back.why}` };
  return { ok: true, path, why: `${target.name} answered. The request and the reply both arrived.`, targetId: target.id };
}
