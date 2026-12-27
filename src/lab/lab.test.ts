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
  "plug-it-in": (n) => void n.links.push({ id: "l100", a: "pc2", b: "sw1" }),
  "the-gap": (n) => void n.links.push({ id: "l100", a: "sw1", b: "sw2" }),
  "no-address": (n) => void (dev(n, "pc2").ip = "192.168.1.20"),
  "same-number": (n) => void (dev(n, "pc3").ip = "192.168.1.30"),
  "the-way-out": (n) => void (dev(n, "pc1").gateway = "192.168.1.1"),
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
  "half-a-trunk": (n) => void (dev(n, "sw2").vlans!.l2 = "trunk"),
  "the-trunk": (n) => {
    dev(n, "sw1").vlans!.l3 = "trunk";
    dev(n, "sw2").vlans!.l3 = "trunk";
  },
  "one-more-door": (n) => void dev(n, "r1").ports.l3.subs!.push({ vlan: 20, ip: "192.168.20.1", prefix: 24 }),
  "router-on-a-stick": (n) => {
    dev(n, "sw1").vlans!.l3 = "trunk";
    dev(n, "r1").ports.l3 = { ip: "", prefix: 24, subs: [{ vlan: 10, ip: "192.168.10.1", prefix: 24 }, { vlan: 20, ip: "192.168.20.1", prefix: 24 }] };
  },
  "all-the-rest": (n) => void (dev(n, "r1").routes = [{ net: "0.0.0.0", prefix: 0, via: "10.0.0.2" }]),
  "default-route": (n) => {
    dev(n, "r1").routes = [{ net: "0.0.0.0", prefix: 0, via: "10.0.1.2" }];
    dev(n, "r3").routes = [{ net: "0.0.0.0", prefix: 0, via: "10.0.2.1" }];
  },
  "the-wrong-turn": (n) => void (dev(n, "r1").routes[0].via = "10.0.0.2"),
  "bad-directions": (n) => void (dev(n, "r1").routes[0].via = "10.0.0.2"),
};

const reach = (net: Net, from: string, to: string) => ping(net, from, dev(net, to).ip || "192.168.1.20");

test("every challenge starts broken, and its hint puts it right", () => {
  assert.deepEqual(Object.keys(fixes), challenges.map((c) => c.slug));
  for (const c of challenges) {
    const net = structuredClone(c.net);
    const before = reach(net, c.from, c.to);
    assert.ok(!before.ok || before.targetId !== c.to, `${c.slug} works from the start`);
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

const hard = (texts: string[], most: number) => [...new Set(texts)].filter((t) => grade(t) > most || longestSentence(t) > 20).map((t) => `${grade(t).toFixed(1)} ${t}`);

test("a ten-year-old can read what to do, and the new words", () => {
  const starters = challenges.filter((c) => c.starter);
  assert.equal(starters.length, 5);
  assert.deepEqual(hard(starters.flatMap((c) => [c.brief, c.hint]), 4), []);
  assert.deepEqual(hard(challenges.flatMap((c) => [c.brief, c.hint]), 5), []);
  assert.ok(Object.values(jobs).every((j) => j.words.length > 0));
  assert.deepEqual(hard(Object.values(jobs).flatMap((j) => j.words.map(([, means]) => means)), 4), []);
});

test("two devices with one address: the wrong one answers", () => {
  const c = challenges.find((c) => c.slug === "same-number")!;
  const result = reach(c.net, c.from, c.to);
  assert.equal(result.ok, true);
  assert.equal(result.targetId, "pc3");
  assert.ok(inspect(c.net).some((line) => /PC2 and PC3 share|PC3 and PC2 share/.test(line)));
});

test("every way that a ping can fail is also said in plain words", () => {
  const got = new Map<string, string>();
  const lines: string[] = [];
  const attempt = (slug: string, breakIt: (net: Net) => void, dst?: string) => {
    const net = structuredClone(challenges.find((c) => c.slug === slug)!.net);
    fixes[slug](net);
    breakIt(net);
    const c = challenges.find((c) => c.slug === slug)!;
    const r = dst ? ping(net, c.from, dst) : reach(net, c.from, c.to);
    assert.ok(!r.ok, `${slug} still works`);
    // The names and the numbers do not matter here, only which message it is.
    got.set(r.why.replace(/[\d.]+/g, "#"), r.plain);
    lines.push(...inspect(net));
  };
  attempt("first-link", (n) => void (dev(n, "pc1").ip = "1.2.3"));
  attempt("first-link", (n) => void (n.links = []));
  attempt("first-link", () => {}, "10.9.9.9");
  attempt("first-link", () => {}, "192.168.1.99");
  attempt("first-link", (n) => void (dev(n, "pc1").gateway = "10.0.0.1"), "10.9.9.9");
  attempt("wrong-vlan", (n) => void (dev(n, "sw1").vlans!.l2 = 20));
  attempt("two-routers", (n) => void (dev(n, "r1").routes = []));
  attempt("two-routers", (n) => void (dev(n, "r2").routes = []));
  attempt("two-routers", (n) => void (dev(n, "r1").routes[0].via = "10.0.0.9"));
  attempt("two-routers", (n) => void (dev(n, "r1").routes[0].via = "172.16.0.1"));
  const lost = (via: string) => ({ net: "9.9.9.0", prefix: 24, via });
  attempt("two-routers", (n) => void (dev(n, "r1").routes.push(lost("10.0.0.2")), dev(n, "r2").routes.push(lost("10.0.0.1"))), "9.9.9.9");
  // A PC used as a gateway is asked to pass something on.
  attempt("first-link", (n) => void (dev(n, "pc1").gateway = "192.168.1.20"), "10.9.9.9");
  for (const c of challenges) attempt(c.slug, (n) => Object.assign(n, structuredClone(c.net)), c.slug === "same-number" ? "192.168.1.77" : undefined);
  assert.equal(got.size >= 12, true, [...got.keys()].join("\n"));
  assert.ok([...got].every(([why, plain]) => plain && plain !== why));
  assert.deepEqual(hard([...got.values()], 4), []);
  assert.deepEqual(hard(lines, 6), []);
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
