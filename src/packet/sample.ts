// For the tests only: makes the file that a learner would upload.
import { ctr, omac } from "./convert/twofish-eax.ts";
import { expandPorts, portName } from "./ios.ts";
import { devicesOf, hostOf, isHost, linksOf, stepsOf } from "./plan.ts";
import type { Job } from "./types.ts";

// Builds the XML that Packet Tracer would save for a job. The layout, the spelling of the commands and the
// lines that are left out follow a real file from Packet Tracer 9.0.
const LONG: Record<string, string> = { fastethernet: "FastEthernet", gigabitethernet: "GigabitEthernet", serial: "Serial", vlan: "Vlan", "port-channel": "Port-channel", loopback: "Loopback", tunnel: "Tunnel" };
const long = (port: string) => portName(port).replace(/^[a-z-]+/, (k) => LONG[k]);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function running(model: string, code: string) {
  const out = new Map<string, string[]>();
  const add = (head: string) => out.get(head) ?? out.set(head, []).get(head)!;
  const global: string[] = [];
  const router = !/2960|3560/.test(model);
  const physical = router ? ["GigabitEthernet0/0", "GigabitEthernet0/1", "GigabitEthernet0/2", "Serial0/0/0"] : [...Array.from({ length: 24 }, (_, i) => `FastEthernet0/${i + 1}`), "GigabitEthernet0/1", "GigabitEthernet0/2"];
  for (const p of physical) add(`interface ${p}`).push(...(router ? ["no ip address", "shutdown"] : []));
  add("interface Vlan1").push("no ip address", "shutdown");
  add("line con 0");
  add("line vty 0 4").push("login");
  if (!router) add("line vty 5 15").push("login");
  const vlans: [string, string][] = [["1", "default"]];
  let keys = false;
  let heads: string[] = [];
  for (const raw of code.split("\n")) {
    if (!raw.startsWith(" ")) {
      heads = [];
      const range = /^interface range (.+)/.exec(raw);
      const vlan = /^vlan (\d+)/.exec(raw);
      if (range) heads = expandPorts(range[1]).map((p) => `interface ${long(p)}`);
      else if (/^interface /.test(raw)) heads = [`interface ${long(raw.slice(10))}`];
      else if (/^line vty 0 15/.test(raw)) heads = ["line vty 0 4", "line vty 5 15"];
      else if (/^line console 0/.test(raw)) heads = ["line con 0"];
      else if (/^(router|line|ip dhcp pool|ip access-list)/.test(raw)) heads = [raw];
      else if (vlan) vlans.push([vlan[1], ""]);
      else if (/^crypto/.test(raw)) keys = true;
      else if (/^enable secret/.test(raw)) global.push("enable secret 5 $1$mERr$hx5rVt7rPNoS4wqbXKX7m0");
      else if (/^username/.test(raw)) global.push(raw.replace(/secret .*/, "secret 5 $1$mERr$abc"));
      else if (/^banner/.test(raw)) global.push(raw.replace(/#/g, "\u0003"));
      else if (/^logging host/.test(raw)) global.push(raw.replace("host ", ""));
      else if (/^logging trap debugging/.test(raw) || !/^logging trap/.test(raw)) global.push(raw.replace(/G0/g, "GigabitEthernet0"));
      heads.forEach(add);
      continue;
    }
    const line = raw.trim();
    if (!heads.length) {
      vlans[vlans.length - 1][1] = line.slice(5);
      continue;
    }
    for (const head of heads) {
      add(head);
      const drop = (test: RegExp) => out.set(head, add(head).filter((l) => !test.test(l)));
      if (/^switchport port-security (maximum 1|violation shutdown)$/.test(line)) continue;
      if (/^no (?!cdp|auto|switchport)/.test(line)) drop(new RegExp(`^${line.slice(3)}`));
      else {
        if (/^ip address/.test(line)) drop(/^(no )?ip address/);
        if (/^login/.test(line)) drop(/^login/);
        // A new value replaces the old one, as on a real device.
        const one = /^switchport (mode|access vlan)|^ip access-group (?=\S+ (in|out))/.exec(line);
        if (one) drop(one[2] ? new RegExp(`^ip access-group \\S+ ${one[2]}$`) : new RegExp(`^${one[0]}`));
        const shown = line.replace(/ G0/g, " GigabitEthernet0").replace(/eq 80$/, "eq www").replace(/eq 25$/, "eq smtp").replace(/dot1q/, "dot1Q").replace(/ host /, " host ").replace(/2001:db8/g, "2001:DB8");
        if (!add(head).includes(shown)) add(head).push(shown);
      }
    }
  }
  const text = [...global.flatMap((l) => ["!", l]), ...[...out].flatMap(([h, l]) => ["!", h, ...l.map((x) => ` ${x}`)]), "!", "end"];
  return `<RUNNINGCONFIG>${text.map((l) => `<LINE>${esc(l)}</LINE>`).join("\n")}</RUNNINGCONFIG><STARTUPCONFIG/><SECURITY><RSA_KEY></RSA_KEY><MODULUS_BITS>${keys ? 2048 : 0}</MODULUS_BITS></SECURITY><VLANS>${vlans.map(([n, name]) => `<VLAN name="${name}" number="${n}" rspan="0"/>`).join("")}</VLANS>`;
}

export function toXml(job: Job, config = Object.fromEntries(devicesOf(job).map(([d]) => [d, stepsOf(job).filter((s) => s.dev === d).map((s) => s.code).join("\n")])), hosts = job.hosts, links = linksOf(job)) {
  const byName = new Map(hosts.map((h) => [hostOf(h).name, hostOf(h)]));
  const names = devicesOf(job).map(([n]) => n);
  const devices = devicesOf(job).map(([name, model], i) => {
    const host = byName.get(name);
    const services = job.services?.[name] ?? [];
    const records = services.filter((s) => s.startsWith("dns ")).map((s) => s.split(" "));
    const pools = services.filter((s) => s.startsWith("dhcp ")).map((s) => s.split(" "));
    const body = isHost(model)
      ? `<MODULE><SLOT><MODULE><PORT><TYPE>eCopperFastEthernet</TYPE><IP>${host?.ip ?? ""}</IP><SUBNET>${host?.mask ?? ""}</SUBNET><PORT_DHCP_ENABLE>${!!host?.dhcp}</PORT_DHCP_ENABLE></PORT></MODULE></SLOT></MODULE>
         <USER_APPS><DHCP_ENABLED>1</DHCP_ENABLED></USER_APPS><GATEWAY>${host?.gateway ?? ""}</GATEWAY><DNS_CLIENT><SERVER_IP>${host?.dns ?? ""}</SERVER_IP><SERVER_IPV6/></DNS_CLIENT>
         ${model === "Server" ? `<HTTP_SERVER><ENABLED>${services.includes("http") ? 1 : 0}</ENABLED></HTTP_SERVER><DNS_SERVER><ENABLED>${records.length ? 1 : 0}</ENABLED><NAMESERVER-DATABASE>${records.map(([, n, ip]) => `<RESOURCE-RECORD><TYPE>A-REC</TYPE><NAME>${n}</NAME><TTL>86400</TTL><IPADDRESS>${ip}</IPADDRESS></RESOURCE-RECORD>`).join("")}</NAMESERVER-DATABASE></DNS_SERVER>
         <DHCP_SERVERS><ASSOCIATED_PORTS><DHCP_SERVER><ENABLED>${pools.length ? 1 : 0}</ENABLED><POOLS>${pools.map(([, gw, start]) => `<POOL><NAME>p</NAME><DEFAULT_ROUTER>${gw}</DEFAULT_ROUTER><START_IP>${start}</START_IP><DNS_SERVER>${records.length ? host?.ip : "0.0.0.0"}</DNS_SERVER></POOL>`).join("")}</POOLS></DHCP_SERVER></ASSOCIATED_PORTS></DHCP_SERVERS>` : ""}`
      : running(model, config[name] ?? "");
    return `<DEVICE><ENGINE><TYPE customModel="" model="${model}">x</TYPE><NAME translate="true">${name}</NAME>${body}<SAVE_REF_ID>save-ref-id:${i}77</SAVE_REF_ID></ENGINE></DEVICE>`;
  });
  const cables = links.map((l) => `<LINK><TYPE>eCopper</TYPE><CABLE><FROM>save-ref-id:${names.indexOf(l.b)}77</FROM><PORT>${long(l.bp)}</PORT><TO>save-ref-id:${names.indexOf(l.a)}77</TO><PORT>${long(l.ap)}</PORT></CABLE></LINK>`);
  return `<PACKETTRACER5><VERSION>9.0.0.0810</VERSION><NETWORK><DEVICES>${devices.join("\n")}</DEVICES><LINKS>${cables.join("")}</LINKS></NETWORK></PACKETTRACER5>`;
}

// The converter, backwards.
export async function toPkt(xml: string): Promise<Uint8Array> {
  const raw = new TextEncoder().encode(xml);
  const packed = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
  const body = new Uint8Array(packed.length + 4);
  new DataView(body.buffer).setUint32(0, raw.length);
  body.set(packed, 4);
  const n = body.length;
  const plain = body.map((b, i) => b ^ ((n - i) & 0xff));
  const key = new Uint8Array(16).fill(0x89);
  const nonce = omac(key, 0, new Uint8Array(16).fill(0x10));
  const secret = ctr(key, nonce, plain);
  const header = omac(key, 1, new Uint8Array());
  const sum = omac(key, 2, secret).map((b, i) => b ^ nonce[i] ^ header[i]);
  const all = new Uint8Array(n + 16);
  all.set(secret);
  all.set(sum, n);
  const size = all.length;
  const out = new Uint8Array(size);
  for (let i = 0; i < size; i++) out[size - 1 - i] = all[i] ^ ((size - i * size) & 0xff);
  return out;
}
