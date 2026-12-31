import assert from "node:assert/strict";
import { test } from "node:test";
import { expandPorts, normalise, parseConfig } from "./ios.ts";
import { packetJobs } from "./jobs/index.ts";
import { brokenConfig, brokenHosts, devicesOf, hostOf, isHost, linksOf, mark, sameNet, stepsOf } from "./plan.ts";
import { readNet } from "./read.ts";
import { convert } from "./convert/convert.ts";
import { toPkt, toXml } from "./sample.ts";
import { known } from "./rules.ts";
import { topics, type Job } from "./types.ts";

const bad = (job: Job, xml: string) => mark(job, readNet(xml)).items.filter((i) => i.state !== "pass");

test("there are 100 activities, each complete and each with its own address", () => {
  assert.equal(packetJobs.length, 100);
  assert.equal(new Set(packetJobs.map((j) => j.slug)).size, 100);
  assert.equal(new Set(packetJobs.map((j) => j.title)).size, 100);
  assert.deepEqual(topics.map((t) => packetJobs.filter((j) => j.topic === t.id).length), [15, 15, 15, 20, 15, 10, 10]);
  for (const j of packetJobs) assert.ok(j.client.length > 120 && j.needs.length > 1 && j.test.length && j.hints.length && j.ask.length > 1, j.slug);
});

test("the plan of every activity makes sense", () => {
  for (const job of packetJobs) {
    const models = new Map(devicesOf(job));
    const used = new Set<string>();
    for (const l of linksOf(job))
      for (const [d, p] of [[l.a, l.ap], [l.b, l.bp]]) {
        assert.ok(models.has(d), `${job.slug}: ${d}`);
        assert.ok(!used.has(d + p), `${job.slug}: ${d} ${p} twice`);
        used.add(d + p);
        const model = models.get(d)!;
        const ports = isHost(model) ? /^F0$/ : model === "2911" ? /^(G0\/[0-2]|S0\/0\/0)$/ : /^(F0\/([1-9]|1\d|2[0-4])|G0\/[12])$/;
        assert.match(p, ports, `${job.slug}: ${d} ${p}`);
      }
    for (const d of models.keys()) assert.ok([...used].some((u) => u.startsWith(d)), `${job.slug}: ${d} has no cable`);
    for (const d of Object.keys({ ...job.config, ...job.services })) assert.ok(models.has(d), `${job.slug}: ${d}`);

    const hosts = job.hosts.map(hostOf).filter((h) => !h.dhcp);
    const code = stepsOf(job).map((s) => s.code).join("\n");
    const own = [...code.matchAll(/(?:ip address|standby \d+ ip) (\d\S+)(?: (\S+))?/g)].map((m) => m[1]);
    const isHsrp = /standby/.test(code);
    assert.equal(new Set([...own, ...hosts.map((h) => h.ip)]).size, (isHsrp ? new Set(own).size : own.length) + hosts.length, `${job.slug}: an address is used twice`);
    for (const h of hosts) {
      if (h.gateway) {
        assert.ok(sameNet(h.ip, h.gateway, h.mask), `${job.slug}: ${h.name} and its gateway`);
        assert.ok(own.includes(h.gateway) || Object.keys(job.config ?? {}).length === 0, `${job.slug}: nobody has ${h.gateway}`);
      }
    }
    for (const m of code.matchAll(/^ip route \S+ \S+ (\S+)/gm)) assert.ok(own.includes(m[1]) || job.slug === "address-from-provider", `${job.slug}: next hop ${m[1]}`);
    for (const m of code.matchAll(/ip access-group (\S+)|access-class (\S+)|source list (\S+)/g)) assert.match(code, new RegExp(`access-list (extended |standard )?${m[1] ?? m[2] ?? m[3]}\\b`), job.slug);
    // Each access port is in a VLAN that its own switch has.
    for (const [d, text] of Object.entries(job.config ?? {})) for (const m of text.matchAll(/(?:access|voice|native) vlan (\d+)/g)) assert.match(text, new RegExp(`^vlan ${m[1]}$`, "m"), `${job.slug}: ${d} VLAN ${m[1]}`);
    // Each network in OSPF, RIP or EIGRP covers an address of the same router.
    for (const [d, text] of Object.entries(job.config ?? {}))
      for (const m of text.matchAll(/^ network (\S+) (0\.\S+)/gm)) {
        const mask = m[2].split(".").map((n) => 255 - Number(n)).join(".");
        assert.ok([...text.matchAll(/ip address (\d\S+)/g)].some((a) => sameNet(a[1], m[1], mask)), `${job.slug}: ${d} network ${m[1]}`);
      }
  }
});

test("every command has an explanation of what breaks without it", () => {
  const lines = new Set(packetJobs.flatMap((j) => stepsOf(j).flatMap((s) => s.code.split("\n"))).map(normalise));
  const plain = [...lines].filter((l) => l && !/^(interface|router|line|vlan|name|ip dhcp pool|ip access-list|access-list|permit|deny|crypto)/.test(l));
  assert.deepEqual(plain.filter((l) => !known(l)), []);
});

test("the solution of every activity passes with nothing left over", () => {
  for (const job of packetJobs) {
    const xml = toXml(job);
    assert.deepEqual(bad(job, xml).map((i) => `${job.slug}: ${i.title}: ${i.state} ${i.found ?? ""}`), []);
    assert.ok(mark(job, readNet(xml)).done, job.slug);
  }
});

test("an empty network fails, and leaving out any one line is noticed", () => {
  for (const job of packetJobs) {
    const full = Object.fromEntries(devicesOf(job).map(([d]) => [d, stepsOf(job).filter((s) => s.dev === d).map((s) => s.code).join("\n")]));
    for (const [dev, code] of Object.entries(full)) {
      const lines = code.split("\n");
      lines.forEach((line, i) => {
        // These are the default, or need a line below them, so leaving them out alone changes nothing.
        if (!line.trim() || /^(interface|router|line|vlan|ip dhcp pool|ip access-list|crypto)|maximum 1$|violation shutdown$|^ no (passive|auto)|^logging trap/.test(line)) return;
        if (lines.filter((l) => l === line).length > 1 && !line.startsWith(" ")) return;
        if (/^ no shutdown/.test(line) && /2960|3560/.test(devicesOf(job).find(([d]) => d === dev)![1]) && !/interface vlan 1\b/.test(lines.slice(0, i).reverse().find((l) => l.startsWith("interface"))!)) return;
        if (/^ login$/.test(line) && !/console/.test(lines.slice(0, i).reverse().find((l) => l.startsWith("line"))!)) return;
        // A router port is off from the start.
        if (/^ shutdown$/.test(line) && !/2960|3560/.test(devicesOf(job).find(([d]) => d === dev)![1])) return;
        const found = bad(job, toXml(job, { ...full, [dev]: lines.filter((_, k) => k !== i).join("\n") }));
        assert.ok(found.length > 0, `${job.slug} ${dev}: "${line}" is not missed`);
        for (const item of found) assert.ok(item.state === "fail" && item.found && item.fix.length && item.breaks.length > 20, `${job.slug}: ${item.title}`);
      });
    }
    linksOf(job).forEach((_, i) => assert.ok(bad(job, toXml(job, undefined, undefined, linksOf(job).filter((_, k) => k !== i))).some((x) => x.layer === 1), job.slug));
  }
});

test("a repair job starts broken, on the lines that were spoilt and nowhere else", () => {
  const repairs = packetJobs.filter((j) => j.faults);
  assert.equal(repairs.length, 5);
  for (const job of repairs) {
    for (const [dev, right] of job.faults!) assert.ok((job.config?.[dev] ?? job.hosts.join("\n")).includes(right), `${job.slug}: ${right}`);
    const wrong = bad(job, toXml(job, brokenConfig(job), brokenHosts(job)));
    if (job.slug === "ticket-no-internet") assert.match(wrong[0].title, /default route/);
    assert.equal(wrong.length, job.faults!.length, `${job.slug}: ${wrong.map((w) => w.title)}`);
  }
});

test("a mistake is explained: what was found, how to repair it and what else it breaks", () => {
  const job = packetJobs.find((j) => j.slug === "first-gateway")!;
  const [item] = bad(job, toXml(job, { R1: stepsOf(job).map((s) => s.code).join("\n").replace("30.1 255", "30.254 255") }));
  assert.equal(item.found, "ip address 192.168.30.254 255.255.255.0");
  assert.deepEqual(item.fix, ["configure terminal", "interface G0/0", " ip address 192.168.30.1 255.255.255.0"]);
  assert.match(item.breaks, /gateway/);

  const twins = bad(job, toXml(job, undefined, ["PC1 192.168.30.11/24 192.168.30.1", "PC2 192.168.30.11/24 192.168.30.1"]));
  assert.match(twins[0].breaks, /same address/);

  // The wrong static route stays until it is removed, so the repair has to say so.
  const branches = packetJobs.find((j) => j.slug === "two-branches")!;
  const all = Object.fromEntries(["R1", "R2"].map((d) => [d, stepsOf(branches).filter((s) => s.dev === d).map((s) => s.code).join("\n")]));
  const [route] = bad(branches, toXml(branches, { ...all, R1: all.R1.replace("255.255.255.0 10.0.0.2", "255.255.255.0 10.0.0.9") }));
  assert.ok(route.fix.includes("no ip route 192.168.2.0 255.255.255.0 10.0.0.9"));
});

test("what the file does not say is unknown, and a file that can not be read is never done", () => {
  const job = packetJobs.find((j) => j.slug === "first-gateway")!;
  const devices = devicesOf(job).map(([n]) => `<DEVICE><ENGINE><NAME>${n}</NAME></ENGINE></DEVICE>`).join("");
  const report = mark(job, readNet(`<PACKETTRACER5><NETWORK><DEVICES>${devices}</DEVICES></NETWORK></PACKETTRACER5>`));
  assert.ok(report.items.every((i) => i.state === "pass" || i.state === "unknown"));
  assert.equal(report.done, false);
  const empty = mark(job, readNet("<PACKETTRACER5><NETWORK><DEVICES></DEVICES><LINKS/></NETWORK></PACKETTRACER5>"));
  assert.equal(empty.passed, 0);
  assert.ok(empty.items.some((i) => i.state === "waiting"));
});

test("access lists are read in order", () => {
  const job = packetJobs.find((j) => j.slug === "guest-network")!;
  const xml = toXml(job);
  const a = "<LINE> deny ip 10.6.50.0 0.0.0.255 10.6.10.0 0.0.0.255</LINE>";
  const b = "<LINE> permit ip 10.6.50.0 0.0.0.255 any</LINE>";
  const [item] = bad(job, xml.replace(`${a}\n${b}`, `${b}\n${a}`));
  assert.match(item.note!, /wrong order/);
});

test("IOS spelling", () => {
  assert.equal(normalise("interface GigabitEthernet0/0.10"), normalise("interface g0/0.10"));
  assert.equal(normalise("switchport trunk allowed vlan 10-12,20"), "switchport trunk allowed vlan 10,11,12,20");
  assert.equal(normalise("access-list 1 permit 10.0.0.1"), "access-list 1 permit host 10.0.0.1");
  assert.deepEqual(expandPorts("F0/1-3"), ["fastethernet0/1", "fastethernet0/2", "fastethernet0/3"]);
  assert.deepEqual(parseConfig(["interface G0/1", " shutdown", "!", "ip routing"]), { lines: ["ip routing"], sections: [{ head: "interface gigabitethernet0/1", lines: ["shutdown"] }] });
});

test("a .pkt goes in and the marks come out", async () => {
  const job = packetJobs.find((j) => j.slug === "build-school")!;
  const { xml } = await convert(await toPkt(toXml(job)));
  assert.ok(mark(job, readNet(new TextDecoder().decode(xml))).done);
  await assert.rejects(convert(new Uint8Array(500).fill(7)), { code: "E_AUTH_FAILED" });
});

const solution = (job: Job): Record<string, string> =>
  Object.fromEntries(devicesOf(job).filter(([, m]) => !isHost(m)).map(([d]) => [d, stepsOf(job).filter((s) => s.dev === d).map((s) => s.code).join("\n")]));
const spare = (name: string, ip = "") => `<DEVICE><ENGINE><TYPE model="PC-PT">Pc</TYPE><NAME>${name}</NAME><MODULE><PORT><IP>${ip}</IP><SUBNET>255.255.255.0</SUBNET></PORT></MODULE><SAVE_REF_ID>spare</SAVE_REF_ID></ENGINE></DEVICE></DEVICES>`;

test("the right settings with something harmful next to them are not done", () => {
  for (const job of packetJobs) {
    const full = solution(job);
    const fails = (xml: string, why: string) => {
      const report = mark(job, readNet(xml));
      assert.ok(!report.done, `${job.slug}: ${why}`);
      for (const i of report.items.filter((x) => x.id.startsWith("x"))) assert.ok(i.found && i.want && i.fix.length && i.breaks.length > 20, `${job.slug}: ${i.title}`);
    };
    const xml = toXml(job);
    fails(xml.replace("</DEVICES>", spare(devicesOf(job)[0][0])), "two devices with one name");
    const fixed = job.hosts.map(hostOf).find((h) => !h.dhcp);
    if (fixed) fails(xml.replace("</DEVICES>", spare("PC99", fixed.ip)), "an address used twice");
    if (xml.includes("<DHCP_SERVER><ENABLED>1")) fails(xml.replace("<DHCP_SERVER><ENABLED>1", "<DHCP_SERVER><ENABLED>0"), "DHCP off");
    for (const [dev, code] of Object.entries(full)) {
      const ports = linksOf(job).flatMap((l) => (l.a === dev ? [l.ap] : l.b === dev ? [l.bp] : []));
      const plus = (extra: string) => toXml(job, { ...full, [dev]: `${code}\n${extra}` });
      for (const p of ports) fails(plus(`interface ${p}\n shutdown`), `${dev} ${p} off`);
      fails(plus(`access-list 66 deny any\ninterface ${ports[0]}\n ip access-group 66 in`), `${dev} with a stray list`);
      if (/^S\d/.test(dev)) fails(plus(`vlan 77\n name BAD\ninterface ${ports[0]}\n switchport mode access\n switchport access vlan 77`), `${dev} port in a stray VLAN`);
      for (const r of code.match(/^ip route \S+ \S+/gm) ?? []) fails(plus(`${r} 9.9.9.9`), `${dev} with a second route`);
    }
  }
});

test("harmless extras do not cost anything", () => {
  for (const job of packetJobs) {
    const full = solution(job);
    const used = new Set(linksOf(job).flatMap((l) => [l.a + l.ap, l.b + l.bp]));
    for (const dev in full) {
      full[dev] += "\ninterface loopback 77\n description Mine\n ip address 10.254.77.7 255.255.255.255\nip route 10.254.99.0 255.255.255.0 10.254.77.8";
      if (/2960|3560/.test(devicesOf(job).find(([d]) => d === dev)![1])) {
        full[dev] += "\nvlan 777\n name EXTRA";
        // A free port that is off, unless the plan needs it on.
        const free = ["F0/20", "F0/21"].find((p) => !used.has(dev + p) && !/F0\/(1|2|3|9|17|1[0-9])-2[0-4]/.test(full[dev]));
        if (free) full[dev] += `\ninterface ${free}\n shutdown`;
      }
    }
    const xml = toXml(job, full).replace("</DEVICES>", spare("PC99", "10.254.1.1"));
    assert.deepEqual(bad(job, xml).map((i) => `${job.slug}: ${i.title}: ${i.found}`), []);
    // Names in small letters, and cables drawn from the other end.
    const small = toXml(job, undefined, undefined, linksOf(job).map((l) => ({ a: l.b, ap: l.bp, b: l.a, bp: l.ap }))).replace(/(<NAME translate="true">)([^<]+)/g, (_, tag, name) => tag + name.toLowerCase());
    assert.deepEqual(bad(job, small).map((i) => `${job.slug}: ${i.title}: ${i.found}`), []);
  }
});

test("a server pool is judged by its own boxes, and a second pool does no harm", () => {
  const job = packetJobs.find((j) => j.slug === "small-intranet")!;
  const xml = toXml(job);
  assert.equal(bad(job, xml.replace("<POOLS>", "<POOLS><POOL><DEFAULT_ROUTER>10.6.1.1</DEFAULT_ROUTER><START_IP>10.6.1.0</START_IP></POOL>")).length, 0);
  assert.match(bad(job, xml.replace("<DNS_SERVER>10.6.1.5", "<DNS_SERVER>0.0.0.0"))[0].found!, /DNS server/);
});
