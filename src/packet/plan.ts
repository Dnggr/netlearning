import { expandPorts, normalise, portName, shortPort, type Config, type Section } from "./ios.ts";
import { findDevice, type Device, type Net } from "./read.ts";
import { explain } from "./rules.ts";
import type { Job } from "./types.ts";

export type Step = { dev: string; title: string; code: string; breaks: string };
export type Host = { name: string; dhcp: boolean; ip: string; mask: string; bits: number; gateway: string; dns: string };
export type Link = { a: string; ap: string; b: string; bp: string };
type Result = { state: "pass" | "fail" | "unknown"; found?: string; note?: string; fix?: string[]; breaks?: string };
export type Check = { id: string; layer: number; devs: string[]; title: string; want: string; fix: string[]; breaks: string; run: (net: Net) => Result };
export type Item = Omit<Check, "run"> & Omit<Result, "state"> & { state: Result["state"] | "waiting" };
export type Report = { items: Item[]; passed: number; total: number; done: boolean; version: string; unsaved: string[] };

const maskOf = (bits: number) => [0, 1, 2, 3].map((i) => 256 - 2 ** (8 - Math.min(8, Math.max(0, bits - i * 8)))).join(".");
export const toNumber = (ip: string) => ip.split(".").reduce((n, part) => n * 256 + Number(part), 0);
export const sameNet = (a: string, b: string, mask: string) => {
  const size = 2 ** 32 - toNumber(mask);
  return Math.floor(toNumber(a) / size) === Math.floor(toNumber(b) / size);
};

export const devicesOf = (job: Job) => job.devices.split(",").map((d) => d.trim().split(/\s+/) as [string, string]);
export const isHost = (model: string) => /^(PC|Laptop|Server|Printer)$/.test(model);
export const linksOf = (job: Job): Link[] =>
  job.links.map((l) => {
    const [a, ap, , b, bp] = l.split(/\s+/);
    return { a, ap, b, bp };
  });
export function hostOf(text: string): Host {
  const [name, address, gateway = "", dns = ""] = text.split(/\s+/);
  if (address === "dhcp") return { name, dhcp: true, ip: "", mask: "", bits: 0, gateway: "", dns: "" };
  const [ip, bits] = address.split("/");
  // "-" holds the place of a gateway that is not needed.
  return { name, dhcp: false, ip, mask: maskOf(Number(bits)), bits: Number(bits), gateway: gateway === "-" ? "" : gateway, dns };
}

export function stepsOf(job: Job): Step[] {
  const steps: Step[] = [];
  for (const [dev, text] of Object.entries(job.config ?? {})) {
    let step: Step | undefined;
    for (const line of text.replace(/^\n+|\s+$/g, "").split("\n")) {
      if (line.startsWith("# ")) steps.push((step = { dev, title: line.slice(2), code: "", breaks: "" }));
      else {
        if (!step) steps.push((step = { dev, title: `Set up ${dev}`, code: "", breaks: "" }));
        if (line.startsWith("> ")) step.breaks = line.slice(2);
        else step.code += (step.code ? "\n" : "") + line;
      }
    }
  }
  return steps;
}

// What the learner types in first, in a repair job: the solution with the faults put in.
export function brokenConfig(job: Job): Record<string, string> {
  const out: Record<string, string> = {};
  for (const step of stepsOf(job)) out[step.dev] = (out[step.dev] ? out[step.dev] + "\n" : "") + step.code;
  for (const [dev, right, wrong] of job.faults ?? []) if (out[dev]) out[dev] = out[dev].replace(right, wrong);
  for (const dev in out) out[dev] = out[dev].split("\n").filter((l) => l.trim()).join("\n");
  return out;
}
export const brokenHosts = (job: Job) => job.hosts.map((h) => (job.faults ?? []).reduce((text, [dev, right, wrong]) => (text.startsWith(dev + " ") ? text.replace(right, wrong) : text), h));

// The part of a line that says which setting it is. Two lines with the same slot are two values for one setting.
const slots: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^ip nat inside source static (tcp \S+ \S+|\S+)/, (m) => m[0]],
  [/^ip nat inside source list \S+/, () => "ip nat inside source list"],
  [/^ip nat pool \S+/, (m) => m[0]],
  [/^ip nat (inside|outside)$/, () => "ip nat"],
  [/^ip route \S+ \S+/, (m) => m[0]],
  [/^ipv6 route \S+/, (m) => m[0]],
  [/^network \S+ \S+ area/, (m) => m[0]],
  [/^network \S+ 255\.\S+$/, () => "network"],
  [/^ip access-group \S+ (in|out)$/, () => "ip access-group"],
  [/^spanning-tree vlan \S+/, (m) => m[0]],
  [/^standby \d+ (ip|priority)/, (m) => m[0]],
  [/^switchport (mode|access vlan|voice vlan|trunk native vlan|trunk allowed vlan|trunk encapsulation|port-security maximum|port-security violation)/, (m) => m[0]],
  [/^ip ospf (cost|priority)/, (m) => m[0]],
  [/^ip ssh (version|time-out|authentication-retries)/, (m) => m[0]],
  [/^(ip address|ip default-gateway|ip helper-address|ip domain-name|router-id|tunnel source|tunnel destination|channel-group|encapsulation|clock rate|default-router|dns-server|hostname|description|speed|duplex|exec-timeout|transport input|login|access-class|spanning-tree mode|ntp server|logging trap|bandwidth|ppp authentication|version|snmp-server community)(?= |$)/, (m) => m[0]],
];
const slotOf = (line: string) => {
  for (const [test, name] of slots) {
    const m = test.exec(line);
    if (m) return { test, name: name(m) };
  }
};
const sameSlot = (line: string, other: string) => {
  const slot = slotOf(line);
  return !!slot && slot.name === slotOf(other)?.name;
};
// A new value does not push these out. The old one has to be removed by hand.
const stays = /^(ip route|ipv6 route|network|ip nat inside source|ip helper-address|channel-group|ntp server|snmp-server)/;

// The order of repair among settings: ports and addresses, then routes, then what sits on top of a working route.
const settingLayer = (head: string, line: string) => (/^(ip nat|ip access-group|access-class)/.test(line) ? 3.6 : /^router/.test(head) || /^(ip|ipv6) rout/.test(line) ? 3.3 : 3);

// Packet Tracer leaves these out of the configuration, as they are the default.
const hidden = /^(switchport port-security maximum 1|switchport port-security violation shutdown|switchport trunk native vlan 1|switchport access vlan 1|standby \d+ priority 100|ip ospf priority 1|exec-timeout 10 0|spanning-tree mode pvst|logging trap informational|duplex auto|speed auto)$/;
// Lines that begin with "no" and are saved that way. Any other "no" line means: this must not be there.
const savedNo = /^no (ip domain-lookup|cdp|auto-summary|ip dhcp snooping information option|switchport$)/;

function matches(want: string, have: string): boolean {
  if (want === have) return true;
  // Passwords are saved scrambled, so only the setting can be checked, not the password.
  if (/^enable secret /.test(want)) return have.startsWith("enable secret ");
  const user = /^username (\S+) (?:privilege (\d+) )?(secret|password) /.exec(want);
  if (user) return new RegExp(`^username ${user[1]} .*(secret|password) `).test(have) && (!user[2] || have.includes(`privilege ${user[2]} `));
  if (/^password /.test(want)) return /^password 7 /.test(have);
  if (/^banner motd/.test(want)) return have.startsWith("banner motd");
  if (/^snmp-server community/.test(want)) return have.replace(/ view \S+/, "") === want;
  return false;
}

function lineState(line: string, have: string[]): { ok: boolean; found?: string } {
  if (savedNo.test(line)) {
    if (have.includes(line)) return { ok: true };
    const plain = line.slice(3);
    return line === "no auto-summary" ? { ok: !have.includes(plain), found: plain } : { ok: false };
  }
  if (line.startsWith("no ")) {
    const hit = have.find((h) => h === line.slice(3) || h.startsWith(line.slice(3) + " "));
    return { ok: !hit, found: hit };
  }
  if (have.some((h) => matches(line, h))) {
    // A second default route or DHCP relay next to the right one is still a fault worth a look, but not a failure.
    return { ok: true };
  }
  const found = have.find((h) => sameSlot(line, h));
  if (!found && hidden.test(line)) return { ok: true };
  return { ok: false, found };
}

function sectionsFor(head: string, config: Config, lines: string[]): Section[] {
  const vty = /^line vty (\d+)(?: (\d+))?$/.exec(head);
  if (vty) {
    const [from, to] = [Number(vty[1]), Number(vty[2] ?? vty[1])];
    return config.sections.filter((s) => {
      const m = /^line vty (\d+)(?: (\d+))?$/.exec(s.head);
      return m && Number(m[1]) <= to && Number(m[2] ?? m[1]) >= from;
    });
  }
  const exact = config.sections.filter((s) => s.head === head);
  if (exact.length) return exact;
  // The process number of OSPF and the name of a DHCP pool are free to choose.
  if (head.startsWith("router ospf")) return config.sections.filter((s) => s.head.startsWith("router ospf"));
  if (head.startsWith("ip dhcp pool")) {
    const network = lines.find((l) => l.startsWith("network "));
    return config.sections.filter((s) => s.head.startsWith("ip dhcp pool") && network && s.lines.includes(network));
  }
  return [];
}

const aclOf = (config: Config, name: string): string[] | undefined => {
  const numbered = config.lines.filter((l) => l.startsWith(`access-list ${name} `)).map((l) => l.replace(/^access-list \S+ /, ""));
  const named = config.sections.find((s) => new RegExp(`^ip access-list \\w+ ${name.toLowerCase()}$`).test(s.head))?.lines;
  const lines = (named ?? numbered).filter((l) => /^(permit|deny) /.test(l));
  return lines.length ? lines : undefined;
};

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

export function planOf(job: Job): { steps: Step[]; checks: Check[] } {
  const devices = devicesOf(job);
  const model = new Map(devices);
  const links = linksOf(job);
  const steps = stepsOf(job);
  const checks: Check[] = [];
  const add = (c: Omit<Check, "id">) => checks.push({ id: `c${checks.length}`, ...c });
  const peersAt = (dev: string, port: string) => links.flatMap((l) => (l.a === dev && portName(l.ap) === port ? [l.b] : l.b === dev && portName(l.bp) === port ? [l.a] : []));

  for (const [name, kind] of devices)
    add({
      layer: 0,
      devs: [],
      title: `${name} is in the file`,
      want: `a device with the name ${name} (${kind})`,
      fix: [`Add it, or click the name under your ${kind} and change it to ${name}.`],
      breaks: `Nothing on ${name} can be checked, and everything that depends on it fails.`,
      run: (net) => (findDevice(net, name) ? { state: "pass" } : { state: "fail", found: `no ${name}. The file has: ${net.devices.map((d) => d.name).join(", ") || "no devices"}` }),
    });

  for (const link of links) {
    const { a, b } = link;
    const end = (dev: string, port: string) => (isHost(model.get(dev)!) ? dev : `${dev} ${port}`);
    // Who can no longer reach whom when this one cable is gone.
    const seen = new Set([a]);
    for (let grew = true; grew; ) {
      grew = false;
      for (const l of links)
        if (l !== link && seen.has(l.a) !== seen.has(l.b)) {
          seen.add(l.a).add(l.b);
          grew = true;
        }
    }
    const far = devices.map(([n]) => n).filter((n) => !seen.has(n));
    const lost = far.length && far.length <= seen.size ? far : [...seen];
    add({
      layer: 1,
      devs: [a, b],
      title: `Cable from ${end(a, link.ap)} to ${end(b, link.bp)}`,
      want: `${end(a, link.ap)} connected to ${end(b, link.bp)}`,
      fix: [`Run the cable from ${end(a, link.ap)} to ${end(b, link.bp)}. If it is in another port, delete it and draw it again.`],
      breaks: seen.has(b) ? "There is another way round, so users may notice nothing. But the spare path is gone, and the next broken cable takes the network down." : `${list(lost)} ${lost.length > 1 ? "are" : "is"} cut off from everything on the other side. The settings for a port also do nothing when the cable is in a different one.`,
      run: (net) => {
        if (!net.links) return { state: "unknown" };
        const [da, db] = [findDevice(net, a)!, findDevice(net, b)!];
        const between = net.links.flatMap((l) => (l.a === da.name && l.b === db.name ? [[l.ap, l.bp]] : l.b === da.name && l.a === db.name ? [[l.bp, l.ap]] : []));
        const fits = ([x, y]: string[]) => (isHost(model.get(a)!) || x === portName(link.ap)) && (isHost(model.get(b)!) || y === portName(link.bp));
        if (between.some(fits)) return { state: "pass" };
        return { state: "fail", found: between.length ? between.map(([x, y]) => `${a} ${shortPort(x)} to ${b} ${shortPort(y)}`).join("; ") : `no cable between ${a} and ${b}` };
      },
    });
  }

  const acls = new Set<string>();
  for (const step of steps) {
    const { dev } = step;
    const rows = step.code.split("\n").filter((l) => l.trim());
    // Group the lines by the section that they belong to.
    const groups: { head: string; raw: string[] }[] = [];
    for (const row of rows) {
      if (row.startsWith(" ")) groups[groups.length - 1].raw.push(row.trim());
      else if (/^(interface|router|line|ip dhcp pool|vlan \d|ip access-list|ipv6 router)/.test(row)) groups.push({ head: row, raw: [] });
      else groups.push({ head: "", raw: [row] });
    }
    for (const group of groups) {
      const vlan = /^vlan (\d+)/.exec(group.head);
      if (vlan) {
        const id = Number(vlan[1]);
        const name = group.raw.find((l) => l.startsWith("name "))?.slice(5) ?? "";
        add({
          layer: 2,
          devs: [dev],
          title: `${dev}: VLAN ${id}${name ? ` with the name ${name}` : ""}`,
          want: `VLAN ${id}${name && ` ${name}`}`,
          fix: ["configure terminal", `vlan ${id}`, ...(name ? [` name ${name}`] : [])],
          breaks: `When VLAN ${id} is missing, every port in it goes dead, a trunk drops its traffic on ${dev}, and its gateway on a layer 3 switch stays down. A wrong name breaks nothing, but misleads the next person.${step.breaks && ` ${step.breaks}`}`,
          run: (net) => {
            const d = findDevice(net, dev)!;
            const inConfig = d.config?.sections.find((s) => s.head === `vlan ${id}`);
            if (!d.vlans && !inConfig) return { state: "unknown" };
            const has = d.vlans?.get(id) ?? inConfig?.lines.find((l) => l.startsWith("name "))?.slice(5);
            if (has === undefined && !inConfig) return { state: "fail", found: `no VLAN ${id} on ${dev}` };
            if (name && has?.toLowerCase() !== name.toLowerCase()) return { state: "fail", found: `VLAN ${id} with the name ${has || "(none)"}` };
            return { state: "pass" };
          },
        });
        continue;
      }

      const acl = /^ip access-list \w+ (\S+)/.exec(group.head)?.[1] ?? /^access-list (\S+)/.exec(group.raw[0])?.[1];
      if (acl) {
        if (acls.has(`${dev} ${acl}`)) continue;
        acls.add(`${dev} ${acl}`);
        const raw = group.head ? group.raw : rows.filter((r) => r.startsWith(`access-list ${acl} `));
        const want = raw.map((r) => normalise(r).replace(/^access-list \S+ /, ""));
        add({
          layer: 3.6,
          devs: [dev],
          title: `${dev}: access list ${acl}`,
          want: want.join(" / "),
          fix: ["configure terminal", group.head ? `no ${group.head}` : `no access-list ${acl}`, ...(group.head ? [group.head, ...raw.map((r) => ` ${r}`)] : raw)],
          breaks: `The router reads the list from the top and stops at the first line that fits. After the last line, everything else is refused. So one wrong, missing or misplaced line either lets in what you wanted to stop, or stops people who should pass.${step.breaks && ` ${step.breaks}`}`,
          run: (net) => {
            const d = findDevice(net, dev)!;
            if (!d.config) return { state: "unknown" };
            const have = aclOf(d.config, acl);
            if (!have) return { state: "fail", found: `no access list ${acl} on ${dev}` };
            if (have.join("\n") === want.join("\n")) return { state: "pass" };
            const at = want.findIndex((w, i) => w !== have[i]);
            const note = at < 0 ? `There are extra lines after line ${want.length}.` : [...have].sort().join("\n") === [...want].sort().join("\n") ? "The lines are right but in the wrong order." : `Line ${at + 1} should be "${want[at]}".`;
            return { state: "fail", found: have.join(" / "), note };
          },
        });
        continue;
      }

      const ports = /^interface range (.+)/.exec(group.head)?.[1];
      const targets = ports ? expandPorts(ports).map((p) => `interface ${p}`) : [normalise(group.head)];
      const isPort = group.head.startsWith("interface");
      const all = group.raw.map(normalise);
      const physical = isPort && targets.some((t) => /ethernet|serial/.test(t) && !t.includes("."));
      const peers = isPort ? [...new Set(targets.flatMap((t) => peersAt(dev, t.slice(10).split(".")[0])))] : [];
      const where = ports ? ports.replace(/\s+/g, "") : isPort ? shortPort(targets[0].slice(10)) : group.head;
      const lines = group.raw.length ? group.raw : [""];
      for (const raw of lines) {
        const line = normalise(raw);
        const extra = step.breaks && ` ${step.breaks}`;
        if (/^crypto key generate/.test(line)) {
          add({
            layer: 3,
            devs: [dev],
            title: `${dev}: SSH keys`,
            want: "RSA keys on the device",
            fix: ["configure terminal", raw],
            breaks: "SSH does not start without keys, so nobody can log in from afar.",
            run: (net) => {
              const { sshKeys } = findDevice(net, dev)!;
              return sshKeys === undefined ? { state: "unknown" } : sshKeys ? { state: "pass" } : { state: "fail", found: "no keys", note: "The host name and the domain name have to be set first." };
            },
          });
          continue;
        }
        const about = line ? explain(line, { dev, where: isPort || /^line/.test(group.head) ? where : "", peer: list(peers) || "Whatever is connected here" }) : { what: group.head, breaks: "" };
        const enter = (bad: string[]) => (!group.head ? [] : ports ? [`interface range ${bad.map((b) => shortPort(b.slice(10))).join(", ")}`] : [group.head]);
        add({
          layer: settingLayer(group.head, line),
          devs: [dev],
          title: `${dev}: ${about.what}`,
          want: `${raw || group.head}${group.head && raw ? ` (under ${group.head})` : ""}`,
          fix: ["configure terminal", ...enter(targets), ...(raw ? [(group.head ? " " : "") + raw] : [])],
          breaks: about.breaks + extra,
          run: (net) => {
            const d = findDevice(net, dev)!;
            if (!d.config) return { state: "unknown" };
            const config = d.config;
            const bad: string[] = [];
            let found: string | undefined;
            let missing = false;
            for (const target of targets) {
              const places = target ? sectionsFor(target, config, all) : [{ head: "", lines: config.lines }];
              if (!places.length) {
                bad.push(target);
                missing = true;
              }
              for (const place of places) {
                const s = line ? lineState(line, place.lines) : { ok: true };
                if (!s.ok) {
                  if (!bad.includes(target)) bad.push(target);
                  found ??= s.found;
                }
              }
            }
            if (!bad.length) return { state: "pass" };
            const fix = ["configure terminal", ...enter(bad), ...(found && stays.test(line) && raw ? [`${group.head ? " " : ""}no ${found}`] : []), ...(raw ? [(group.head ? " " : "") + raw] : [])];
            const which = ports && bad.length < targets.length ? ` on ${bad.map((b) => shortPort(b.slice(10))).join(", ")}` : "";
            if (missing && physical) return { state: "fail", fix, found: `no port ${bad.map((b) => shortPort(b.slice(10))).join(", ")} on ${dev}`, note: `Check the model: this activity uses a ${model.get(dev)}.` };
            // The right line in the wrong place is the most common slip of all.
            const elsewhere = line && isPort && !line.startsWith("no ") && /^(ip address|ip nat|ip access-group|ip helper|standby|encapsulation dot1q|ipv6 address)/.test(line) ? config.sections.find((s) => s.head.startsWith("interface") && !targets.includes(s.head) && s.lines.includes(line)) : undefined;
            return { state: "fail", fix, found: found ?? (missing && group.head ? `no "${group.head}" on ${dev}` : `nothing set${which}`), note: elsewhere ? `This line is on ${shortPort(elsewhere.head.slice(10))} instead.` : found && which ? `Wrong${which}.` : undefined };
          },
        });
      }
    }
  }

  for (const [dev, wants] of Object.entries(job.services ?? {}))
    for (const want of wants) {
      const [kind, x, y] = want.split(/\s+/);
      const open = `Click ${dev}, then the Services tab.`;
      if (kind === "http")
        add({ layer: 4, devs: [dev], title: `${dev}: web server`, want: "HTTP on", fix: [open, "Choose HTTP and turn it On."], breaks: "The page does not open, though a ping to the server works.", run: (net) => { const on = findDevice(net, dev)!.http; return on === undefined ? { state: "unknown" } : on ? { state: "pass" } : { state: "fail", found: "HTTP off" }; } });
      if (kind === "dns")
        add({ layer: 4, devs: [dev], title: `${dev}: DNS record for ${x}`, want: `${x} is ${y}`, fix: [open, `Choose DNS, turn it On, and add an A record: name ${x}, address ${y}.`], breaks: `Nobody can open ${x} by name. The address still works, so it looks like a fault in the browser.`, run: (net) => { const { dnsRecords: records, dnsOn } = findDevice(net, dev)!; if (!records) return { state: "unknown" }; if (dnsOn === false) return { state: "fail", found: "DNS is off" }; const hit = records.find(([n]) => n === x.toLowerCase()); return hit?.[1] === y ? { state: "pass" } : { state: "fail", found: hit ? `${x} is ${hit[1]}` : `no record for ${x}` }; } });
      if (kind === "dhcp")
        add({ layer: 4, devs: [dev], title: `${dev}: DHCP pool for ${x}`, want: `a pool with gateway ${x} and first address ${y}`, fix: [open, `Choose DHCP, turn it On, and save a pool with default gateway ${x} and start address ${y}.`], breaks: "Clients of that network get no address, or get one that leads nowhere, and end with 169.254.", run: (net) => { const pools = findDevice(net, dev)!.pools; if (!pools) return { state: "unknown" }; const hit = pools.find((p) => p.includes(x)); return hit?.includes(y) ? { state: "pass" } : { state: "fail", found: hit ? `a pool with gateway ${x} that does not start at ${y}` : `no pool with gateway ${x}` }; } });
    }

  for (const host of job.hosts.map(hostOf)) {
    const { name } = host;
    const open = `Click ${name}, then Desktop, then IP Configuration.`;
    const get = (net: Net): Device => findDevice(net, name)!;
    if (host.dhcp) {
      add({
        layer: 5,
        devs: [name],
        title: `${name}: address by DHCP`,
        want: "DHCP on, with an address",
        fix: [open, "Choose DHCP and wait for the address."],
        breaks: `${name} has no address that works here, so it reaches nothing. If it says 169.254, the fault is on the way to the DHCP server and not in the PC.`,
        run: (net) => {
          const d = get(net);
          if (d.dhcp === undefined) return { state: "unknown" };
          if (!d.dhcp) return { state: "fail", found: `a fixed address${d.ip ? ` (${d.ip})` : ""}` };
          return d.ip?.startsWith("169.254.") ? { state: "fail", found: d.ip, note: "It asked, and no DHCP server answered. Repair the other faults first, then ask again." } : { state: "pass" };
        },
      });
      continue;
    }
    add({
      layer: 5,
      devs: [name],
      title: `${name}: address`,
      want: `${host.ip} with mask ${host.mask}`,
      fix: [open, `Set the address to ${host.ip} and the mask to ${host.mask}.`],
      breaks: `${name} can not talk to its network.`,
      run: (net) => {
        const d = get(net);
        if (d.ip === undefined) return { state: "unknown" };
        if (d.ip === host.ip && (d.mask === undefined || d.mask === host.mask)) return { state: "pass" };
        const twin = net.devices.find((o) => o !== d && o.ip && o.ip === d.ip);
        const breaks = !d.ip
          ? `${name} has no address, so it can not send or receive anything.`
          : twin
            ? `${name} and ${twin.name} have the same address. Replies go to one or the other by chance, so both drop in and out.`
            : d.ip === host.ip
              ? `With the wrong mask, ${name} is wrong about who is near and who is far. It looks for some far devices on its own cable and never asks the gateway, so some addresses work and others do not.`
              : sameNet(d.ip, host.ip, host.mask)
                ? `${name} is in the right network, so pings may work. But DNS records, access lists, NAT rules and colleagues all expect ${host.ip}.`
                : `${name} is in another network than the devices around it. It can not even reach its gateway, so nothing beyond the cable works.`;
        return { state: "fail", found: d.ip ? `${d.ip} with mask ${d.mask || "(none)"}` : d.dhcp ? "DHCP, with no fixed address" : "no address", breaks };
      },
    });
    if (host.gateway)
      add({
        layer: 5,
        devs: [name],
        title: `${name}: default gateway`,
        want: host.gateway,
        fix: [open, `Set the default gateway to ${host.gateway}.`],
        breaks: `${name} still reaches its own network, but nothing outside it. Others can not reach ${name} either, as its replies have no way out.`,
        run: (net) => {
          const { gateway } = get(net);
          return gateway === undefined ? { state: "unknown" } : gateway === host.gateway ? { state: "pass" } : { state: "fail", found: gateway || "no gateway" };
        },
      });
    if (host.dns)
      add({
        layer: 5,
        devs: [name],
        title: `${name}: DNS server`,
        want: host.dns,
        fix: [open, `Set the DNS server to ${host.dns}.`],
        breaks: `${name} can ping addresses but can not open anything by name.`,
        run: (net) => {
          const { dns } = get(net);
          return dns === undefined ? { state: "unknown" } : dns === host.dns ? { state: "pass" } : { state: "fail", found: dns || "no DNS server" };
        },
      });
  }
  return { steps, checks };
}

export function mark(job: Job, net: Net): Report {
  const missing = new Set(devicesOf(job).map(([n]) => n).filter((n) => !findDevice(net, n)));
  const items = planOf(job).checks.map(({ run, ...check }): Item => {
    const absent = check.devs.filter((d) => missing.has(d));
    if (absent.length) return { ...check, state: "waiting", note: `Not checked: ${list(absent)} is not in the file.` };
    return { ...check, ...run(net) };
  });
  // The lowest layer first: a cable before a VLAN, a VLAN before an address. That is the order to repair in.
  items.sort((a, b) => a.layer - b.layer);
  const passed = items.filter((i) => i.state === "pass").length;
  const total = items.filter((i) => i.state !== "unknown").length;
  // A file that could mostly not be read must never count as done.
  return { items, passed, total, done: passed === total && passed * 2 > items.length, version: net.version, unsaved: devicesOf(job).map(([n]) => n).filter((n) => findDevice(net, n)?.saved === false) };
}
