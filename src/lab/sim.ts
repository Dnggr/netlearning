// A small network simulator: enough to teach same-subnet delivery,
// default gateways, static routes and VLANs. No ARP caches, no NAT.

// A sub-interface answers for one VLAN on a trunk (router-on-a-stick).
export type Sub = { vlan: number; ip: string; prefix: number };
export type Port = { ip: string; prefix: number; subs?: Sub[] };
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
  // Switch settings, keyed by cable id: the access VLAN of that port, or "trunk". Unset means VLAN 1.
  vlans?: Record<string, number | "trunk">;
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

// A router's addressable interfaces. `tag` is the VLAN tag its frames carry; null means untagged.
type Iface = { link: Link; tag: number | null; ip: string; prefix: number };
const interfaces = (net: Net, device: Device): Iface[] =>
  linksOf(net, device.id).flatMap((link) => {
    const port = device.ports[link.id];
    if (!port) return [];
    return [{ link, tag: null, ip: port.ip, prefix: port.prefix }, ...(port.subs ?? []).map((s) => ({ link, tag: s.vlan, ip: s.ip, prefix: s.prefix }))];
  });

// Every address a device answers to.
export function addresses(net: Net, device: Device): string[] {
  if (device.kind === "pc") return parseIp(device.ip) === null ? [] : [device.ip];
  if (device.kind === "switch") return [];
  return interfaces(net, device)
    .map((i) => i.ip)
    .filter((ip) => parseIp(ip) !== null);
}

const owns = (net: Net, device: Device, ip: number) => addresses(net, device).some((a) => parseIp(a) === ip);

// Look for the owner of `ip` on the cable segment behind `link`, passing through switches.
// The frame leaves `from` carrying `tag`. Switches keep it inside its VLAN: an access port
// takes and gives untagged frames of one VLAN, a trunk carries every VLAN (VLAN 1 untagged).
// With `vlans` false the switches pass everything, which tells us whether a VLAN was the obstacle.
// Returns the devices crossed, ending with the owner.
function deliver(net: Net, from: Device, link: Link, tag: number | null, ip: number, vlans = true): string[] | null {
  const seen = new Set<string>();
  const queue = [{ id: otherEnd(link, from.id), via: link, tag, path: [] as string[] }];
  while (queue.length) {
    const { id, via, tag, path } = queue.shift()!;
    const device = find(net, id);
    const here = [...path, id];
    if (device.kind === "switch") {
      const mode = (l: Link) => device.vlans?.[l.id] ?? 1;
      const entry = mode(via);
      const vlan = entry === "trunk" ? (tag ?? 1) : tag === null ? entry : null;
      if (vlans && vlan === null) continue; // a tagged frame arriving on an access port is dropped
      const key = `${id}/${vlans ? vlan : ""}`;
      if (seen.has(key)) continue;
      seen.add(key);
      for (const next of linksOf(net, id)) {
        const exit = mode(next);
        if (next === via || (vlans && exit !== "trunk" && exit !== vlan)) continue;
        queue.push({ id: otherEnd(next, id), via: next, tag: exit === "trunk" && vlan !== 1 ? vlan : null, path: here });
      }
    } else if (id !== from.id) {
      const hears = (t: number | null) => !vlans || t === tag;
      const match =
        device.kind === "pc"
          ? hears(null) && parseIp(device.ip) === ip
          : interfaces(net, device).some((i) => i.link === via && hears(i.tag) && parseIp(i.ip) === ip);
      if (match) return here;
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
    let out: { link: Link; tag: number | null } | undefined;
    let nextHop = dst;

    if (at.kind === "pc") {
      if (at !== start) return fail(`${at.name} is not a router, so it drops a packet that is not addressed to it.`);
      const ip = parseIp(at.ip);
      if (ip === null) return fail(`${at.name} has no valid IP address.`);
      const link = linksOf(net, at.id)[0];
      if (!link) return fail(`${at.name} is not cabled to anything.`);
      out = { link, tag: null };
      if (!sameNet(ip, dst, at.prefix)) {
        const gateway = parseIp(at.gateway);
        if (gateway === null)
          return fail(`${dstText} is in a different network from ${at.name}, and ${at.name} has no default gateway to send it to.`);
        if (!sameNet(ip, gateway, at.prefix))
          return fail(`${at.name}'s default gateway ${at.gateway} is not in its own network, so it cannot reach it.`);
        nextHop = gateway;
      }
    } else {
      const ports = interfaces(net, at).filter((p) => parseIp(p.ip) !== null);
      const onLink = (ip: number) => ports.find((p) => sameNet(parseIp(p.ip)!, ip, p.prefix));
      out = onLink(dst);
      if (!out) {
        const route = at.routes
          .filter((r) => parseIp(r.net) !== null && parseIp(r.via) !== null && sameNet(parseIp(r.net)!, dst, r.prefix))
          .sort((a, b) => b.prefix - a.prefix)[0];
        if (!route)
          return fail(`${at.name} has no route to ${dstText}. It only knows the networks on its own ports. Add a static route.`);
        nextHop = parseIp(route.via)!;
        out = onLink(nextHop);
        if (!out)
          return fail(`${at.name} has a route through ${route.via}, but that address is not in a network on any of its ports.`);
      }
    }

    const segment = deliver(net, at, out.link, out.tag, nextHop);
    if (!segment) {
      if (deliver(net, at, out.link, out.tag, nextHop, false))
        return fail(
          `${at.name} asked "who has ${ipText(nextHop)}?" and that device is cabled in, but a switch kept the frame away from it. Check the VLAN of each port on the way. A link that must carry more than one VLAN has to be a trunk.`,
        );
      return fail(
        nextHop === dst
          ? `${at.name} asked "who has ${dstText}?" on its cable and nobody answered. No device there has that address.`
          : `${at.name} tried to hand the packet to its next hop ${ipText(nextHop)}, but no device on that cable has that address.`,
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

// The checker: a list of things in the network that are wrong or will stop traffic.
export function inspect(net: Net): string[] {
  const found: string[] = [];
  const pcs = net.devices.filter((d) => d.kind === "pc");
  const reaches = (from: Device, link: Link, tag: number | null, ip: number, vlans = true) => deliver(net, from, link, tag, ip, vlans) !== null;

  const owners = new Map<string, string[]>();
  for (const d of net.devices) for (const ip of addresses(net, d)) owners.set(ip, [...(owners.get(ip) ?? []), d.name]);
  for (const [ip, names] of owners) if (names.length > 1) found.push(`${names.join(" and ")} share the address ${ip}. Every address must be used once.`);

  for (const pc of pcs) {
    const link = linksOf(net, pc.id)[0];
    const ip = parseIp(pc.ip);
    if (!link) found.push(`${pc.name} is not cabled to anything.`);
    if (ip === null) found.push(`${pc.name} has no valid IP address.`);
    if (!link || ip === null) continue;
    const gateway = parseIp(pc.gateway);
    if (pc.gateway === "") {
      if (net.devices.some((d) => d.kind === "router")) found.push(`${pc.name} has no default gateway, so it can only reach its own network.`);
    } else if (gateway === null || !sameNet(ip, gateway, pc.prefix)) found.push(`${pc.name}'s default gateway ${pc.gateway} is not an address in its own network.`);
    else if (!reaches(pc, link, null, gateway))
      found.push(
        reaches(pc, link, null, gateway, false)
          ? `${pc.name} cannot reach its gateway ${pc.gateway}: a switch keeps them in different VLANs.`
          : `${pc.name}'s default gateway ${pc.gateway} does not exist on its cable. No router port has that address.`,
      );
    // Neighbours in the same IP network that a VLAN setting keeps apart.
    for (const other of pcs) {
      const theirs = parseIp(other.ip);
      if (other.id <= pc.id || theirs === null || !sameNet(ip, theirs, pc.prefix)) continue;
      if (!reaches(pc, link, null, theirs) && reaches(pc, link, null, theirs, false))
        found.push(`${pc.name} and ${other.name} are in the same IP network, but the switch ports between them are not in the same VLAN.`);
    }
  }

  for (const sw of net.devices.filter((d) => d.kind === "switch")) {
    for (const link of linksOf(net, sw.id)) {
      const other = find(net, otherEnd(link, sw.id));
      const trunk = sw.vlans?.[link.id] === "trunk";
      if (other.kind === "pc" && trunk) found.push(`${sw.name}'s port to ${other.name} is a trunk. A port for one PC should be an access port.`);
      if (other.kind === "switch" && trunk && other.vlans?.[link.id] !== "trunk")
        found.push(`The cable between ${sw.name} and ${other.name} is a trunk on ${sw.name} only. Both ends must be set the same way.`);
      if (other.kind === "router" && !trunk && other.ports[link.id]?.subs?.length)
        found.push(`${other.name} has sub-interfaces on its cable to ${sw.name}, but ${sw.name}'s port is not a trunk, so tagged frames are dropped.`);
    }
  }

  for (const router of net.devices.filter((d) => d.kind === "router")) {
    const ports = interfaces(net, router).filter((p) => parseIp(p.ip) !== null);
    for (const link of linksOf(net, router.id))
      if (!ports.some((p) => p.link === link)) found.push(`${router.name}'s port to ${find(net, otherEnd(link, router.id)).name} has no IP address.`);
    for (const route of router.routes) {
      const via = parseIp(route.via);
      const out = via === null ? undefined : ports.find((p) => sameNet(parseIp(p.ip)!, via, p.prefix));
      if (parseIp(route.net) === null || via === null) found.push(`${router.name} has a static route that is not filled in completely.`);
      else if (!out) found.push(`${router.name}'s route to ${route.net} uses the next hop ${route.via}, which is not in a network on any of its ports.`);
      else if (!reaches(router, out.link, out.tag, via)) found.push(`${router.name}'s route to ${route.net} uses the next hop ${route.via}, but no device on that cable has that address.`);
    }
  }
  return found;
}
