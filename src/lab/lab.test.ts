import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { grade, longestSentence } from "../lib/readability.ts";
import { blank, challenges } from "./challenges.ts";
import { jobs } from "./jobs.ts";
import { cleanNet, EMPTY } from "./saved.ts";
import { inspect, ping, type Net } from "./sim.ts";

const dev = (net: Net, id: string) => net.devices.find((d) => d.id === id)!;

// The way out of each challenge that its own hint describes.
const fixes: Record<string, (net: Net) => void> = {
  "first-link": (n) => {
    dev(n, "pc1").ip = "192.168.1.10";
    dev(n, "pc2").ip = "192.168.1.20";
  },
  "the-typo": (n) => void (dev(n, "pc2").ip = "192.168.1.20"),
  "one-way-trip": (n) => void (dev(n, "pc2").gateway = "10.0.0.1"),
  "two-routers": (n) => {
    dev(n, "r1").routes = [{ net: "192.168.2.0", prefix: 24, via: "10.0.0.2" }];
    dev(n, "r2").routes = [{ net: "192.168.1.0", prefix: 24, via: "10.0.0.1" }];
  },
  "wrong-vlan": (n) => void (dev(n, "sw1").vlans!.l2 = 10),
  "the-trunk": (n) => {
    dev(n, "sw1").vlans!.l3 = "trunk";
    dev(n, "sw2").vlans!.l3 = "trunk";
  },
  "router-on-a-stick": (n) => {
    dev(n, "sw1").vlans!.l3 = "trunk";
    dev(n, "r1").ports.l3 = { ip: "", prefix: 24, subs: [{ vlan: 10, ip: "192.168.10.1", prefix: 24 }, { vlan: 20, ip: "192.168.20.1", prefix: 24 }] };
  },
  "default-route": (n) => {
    dev(n, "r1").routes = [{ net: "0.0.0.0", prefix: 0, via: "10.0.1.2" }];
    dev(n, "r3").routes = [{ net: "0.0.0.0", prefix: 0, via: "10.0.2.1" }];
  },
  "bad-directions": (n) => void (dev(n, "r1").routes[0].via = "10.0.0.2"),
};

const reach = (net: Net, from: string, to: string) => ping(net, from, dev(net, to).ip || "192.168.1.20");

test("every challenge starts broken, and its hint puts it right", () => {
  assert.deepEqual(Object.keys(fixes), challenges.map((c) => c.slug));
  for (const c of challenges) {
    const net = structuredClone(c.net);
    assert.equal(reach(net, c.from, c.to).ok, false, `${c.slug} works from the start`);
    fixes[c.slug](net);
    const result = reach(net, c.from, c.to);
    assert.equal(result.ok, true, `${c.slug}: ${result.why}`);
    assert.equal(result.targetId, c.to);
    // There and back again, so that the reply can be drawn.
    assert.equal(result.path[0], c.from);
    assert.equal(result.path.at(-1), c.from);
    assert.ok(result.path.includes(c.to));
  }
});

test("a reply that gets lost still shows the way there", () => {
  const trip = challenges.find((c) => c.slug === "one-way-trip")!;
  const result = reach(trip.net, "pc1", "pc2");
  assert.deepEqual(result.path, ["pc1", "sw1", "r1", "pc2"]);
  assert.match(result.why, /reply got lost/);
  assert.ok(inspect(trip.net).some((line) => /PC2 has no default gateway/.test(line)));
});

test("every challenge has its own place, a short story and a real lesson", () => {
  assert.deepEqual(Object.keys(jobs), challenges.map((c) => c.slug));
  const all = Object.values(jobs);
  assert.equal(new Set(all.map((j) => j.place)).size, all.length);
  const said = all.flatMap((j) => [j.call, j.thanks]);
  assert.deepEqual(said.filter((t) => grade(t) > 4 || longestSentence(t) > 20), []);
});

test("the lesson of every job exists", async () => {
  const dir = new URL("../content/", import.meta.url);
  assert.ok(existsSync(dir));
  const ids = new Set<string>();
  for (const file of readdirSync(dir).filter((f) => /^module\d+\.ts$/.test(f))) {
    const [mod] = Object.values(await import(new URL(file, dir).href)) as { slug: string; lessons: { slug: string }[] }[];
    for (const lesson of mod.lessons) ids.add(`${mod.slug}/${lesson.slug}`);
  }
  assert.deepEqual(Object.values(jobs).map((j) => j.lesson).filter((id) => !ids.has(id)), []);
});

test("a saved bench comes back as it was", () => {
  for (const c of challenges) {
    const net = structuredClone(c.net);
    fixes[c.slug](net);
    const back = cleanNet(JSON.parse(JSON.stringify(net)));
    assert.equal(reach(back, c.from, c.to).ok, true, c.slug);
  }
});

test("a damaged bench never breaks the page", () => {
  for (const bad of [null, 3, "x", [], {}, { devices: 1, links: [] }]) assert.deepEqual(cleanNet(bad), EMPTY);
  const pc = blank("pc", "d7", "PC1", 100, 100);
  const net = cleanNet({
    devices: [pc, pc, null, { id: "d1", kind: "toaster" }, { id: "d2", kind: "router", x: "left", y: 1e9, ports: { l1: null }, routes: [null, {}], vlans: { l1: "x" } }],
    links: [{ id: "l9", a: "d7", b: "d2" }, { id: "l9", a: "d2", b: "d7" }, { id: "l3", a: "d7", b: "gone" }, { id: "l4", a: "d7", b: "d7" }],
    seq: "many",
  });
  assert.deepEqual(net.devices.map((d) => d.id), ["d7", "d2"]);
  assert.deepEqual(net.links.map((l) => l.id), ["l9"]);
  assert.equal(net.seq, 10);
  assert.ok(net.devices[1].y <= 420);
  assert.doesNotThrow(() => [inspect(net), ping(net, "d7", "10.0.0.1")]);
});
