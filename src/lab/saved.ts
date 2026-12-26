import type { Device, Net, Port } from "./sim";

// The network that was built freely, kept in this browser so that it is still there next time.
const KEY = "netlearning-bench";
const MOST = 60;
export const EMPTY: Net = { devices: [], links: [], seq: 1 };

type Loose = Record<string, unknown>;
const isObject = (v: unknown): v is Loose => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 40) : "");
const size = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 32 ? v : 24);
const place = (v: unknown, most: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(most, Math.max(40, v)) : 100);
const vlan = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 4094 ? v : 1);
const record = <T>(v: unknown, read: (item: unknown) => T): Record<string, T> => (isObject(v) ? Object.fromEntries(Object.entries(v).map(([id, item]) => [id, read(item)])) : {});

const readPort = (v: unknown): Port => {
  const port = isObject(v) ? v : {};
  return {
    ip: text(port.ip),
    prefix: size(port.prefix),
    ...(Array.isArray(port.subs) && { subs: port.subs.filter(isObject).map((s) => ({ vlan: vlan(s.vlan), ip: text(s.ip), prefix: size(s.prefix) })) }),
  };
};

// Anything may be in storage. Keep only what has the right shape, and never throw.
export function cleanNet(value: unknown): Net {
  if (!isObject(value) || !Array.isArray(value.devices) || !Array.isArray(value.links)) return EMPTY;
  const devices: Device[] = [];
  for (const d of value.devices.filter(isObject).slice(0, MOST)) {
    const { id, kind, name } = d;
    if (typeof id !== "string" || !id || devices.some((other) => other.id === id)) continue;
    if (kind !== "pc" && kind !== "switch" && kind !== "router") continue;
    devices.push({
      id,
      kind,
      name: text(name) || kind,
      x: place(d.x, 760),
      y: place(d.y, 420),
      ip: text(d.ip),
      prefix: size(d.prefix),
      gateway: text(d.gateway),
      ports: record(d.ports, readPort),
      routes: Array.isArray(d.routes) ? d.routes.filter(isObject).map((r) => ({ net: text(r.net), prefix: size(r.prefix), via: text(r.via) })) : [],
      vlans: record(d.vlans, (v) => (v === "trunk" ? "trunk" : vlan(v))),
    });
  }
  const has = (id: unknown): id is string => devices.some((d) => d.id === id);
  const links = value.links.filter(isObject).flatMap(({ id, a, b }) => (typeof id === "string" && id && has(a) && has(b) && a !== b ? [{ id, a, b }] : []));
  // New ids are made from this number, so it has to be past every id in use.
  const used = [...devices, ...links].map((item) => Number(item.id.slice(1))).filter(Number.isInteger);
  return { devices, links: links.filter((l, i) => links.findIndex((other) => other.id === l.id) === i), seq: Math.max(0, ...used) + 1 };
}

export function readBench(): Net {
  try {
    return cleanNet(JSON.parse(localStorage.getItem(KEY) ?? "null"));
  } catch {
    return EMPTY;
  }
}

export function saveBench(net: Net) {
  try {
    localStorage.setItem(KEY, JSON.stringify(net));
  } catch {
    // Storage full or blocked. The bench still works, but it will not be there next time.
  }
}
