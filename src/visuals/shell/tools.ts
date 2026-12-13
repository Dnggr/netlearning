// System tools for the practice terminal that a file tree alone cannot act out: the firewall,
// services, processes, packages and accounts. Each one prints what the real tool prints,
// trimmed to the lines a beginner needs. A lesson picks the tools it wants.

import { core, entryOf, type Command, type Commands, type Line, type Shell } from "./engine.ts";

export type Rule = { action: "allow" | "deny"; port?: string; from?: string };
export type Service = { about: string; active: boolean; enabled: boolean; port?: number; address?: string; proto?: "tcp" | "udp"; log?: string[] };
export type Proc = { pid: number; user: string; cpu: number; mem: number; cmd: string };
export type Machine = {
  fw: { on: boolean; rules: Rule[] };
  services: Record<string, Service>;
  procs: Proc[];
  apt: { fresh: boolean; pending: number; installed: string[] };
  locked: string[]; // accounts whose password has been locked
};

export const machine = (parts: Partial<Machine> = {}): Machine => ({
  fw: { on: false, rules: [] },
  services: {},
  procs: [],
  apt: { fresh: false, pending: 12, installed: [] },
  locked: [],
  ...parts,
});

export const machineOf = (sh: Shell) => sh.state as unknown as Machine;

const NEED_ROOT = "(this changes the system, so it needs the administrator: put sudo in front)";
const dim = (text: string): Line => [{ text, tone: "dim" }];
const lines = (text: string[]): Line[] => text.map((line) => [{ text: line }]);

// ---- ufw: the firewall ----

const PORTS: Record<string, string> = { ssh: "22/tcp", openssh: "22/tcp", http: "80/tcp", https: "443/tcp", telnet: "23/tcp", mysql: "3306/tcp", dns: "53", ftp: "21/tcp" };

// Reads "22", "22/tcp", "ssh" or "from 203.0.113.50 [to any port 22]" into a rule.
function readRule(action: "allow" | "deny", words: string[]): Rule | string {
  const rule: Rule = { action };
  for (let i = 0; i < words.length; i++) {
    const word = words[i].toLowerCase();
    if (word === "in" || word === "to" || word === "any" || word === "proto") continue;
    if (word === "from") {
      const from = words[++i];
      if (!from || !/^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(from)) return "ERROR: Bad source address";
      rule.from = from;
    } else if (word === "port") rule.port = words[++i];
    else if (/^\d{1,5}(\/(tcp|udp))?$/.test(word)) rule.port = word;
    else if (word === "tcp" || word === "udp") rule.port = rule.port && !rule.port.includes("/") ? `${rule.port}/${word}` : rule.port;
    else if (entryOf(PORTS, word)) rule.port = PORTS[word];
    else return `ERROR: Could not find a profile matching '${words[i]}'`;
  }
  if (rule.port && +rule.port.split("/")[0] > 65535) return "ERROR: Bad port";
  return rule.port || rule.from ? rule : "ERROR: Wrong number of arguments";
}

const sameRule = (a: Rule, b: Rule) => a.action === b.action && a.port === b.port && a.from === b.from;
const ruleText = (rule: Rule) => `${rule.action}${rule.from ? ` from ${rule.from}` : ""}${rule.port ? ` ${rule.from ? "to any port " : ""}${rule.port}` : ""}`;

// True when the firewall would let this connection in. Rules are read top to bottom and the first match wins.
export function lets(m: Machine, port: number, from = "198.51.100.7"): boolean {
  if (!m.fw.on) return true;
  const hit = m.fw.rules.find((rule) => (!rule.port || +rule.port.split("/")[0] === port) && (!rule.from || rule.from === from));
  return hit ? hit.action === "allow" : false;
}

const ufw: Command = ({ sh, args, who }) => {
  const m = machineOf(sh);
  const [verb = "", ...rest] = args;
  if (!verb) return { err: "Usage: ufw COMMAND   for example: sudo ufw status", code: 1 };
  if (who !== "root") return { err: `ERROR: You need to be root to run this script\n${NEED_ROOT}`, code: 1 };

  if (verb === "status") {
    if (!m.fw.on) return { out: "Status: inactive" };
    const numbered = rest[0] === "numbered";
    const verbose = rest[0] === "verbose";
    const indent = numbered ? "     " : "";
    const out = ["Status: active"];
    if (verbose) out.push("Logging: on (low)", "Default: deny (incoming), allow (outgoing), disabled (routed)", "New profiles: skip");
    if (m.fw.rules.length) {
      out.push("", `${indent}${"To".padEnd(27)}${"Action".padEnd(12)}From`, `${indent}${"--".padEnd(27)}${"------".padEnd(12)}----`);
      m.fw.rules.forEach((rule, i) => {
        const action = `${rule.action.toUpperCase()}${numbered || verbose ? " IN" : ""}`;
        out.push(`${numbered ? `[${String(i + 1).padStart(2)}] ` : ""}${(rule.port ?? "Anywhere").padEnd(27)}${action.padEnd(12)}${rule.from ?? "Anywhere"}`);
      });
    }
    return { out: out.join("\n") };
  }
  if (verb === "enable") {
    if (m.fw.on) return { out: "Firewall is active and enabled on system startup" };
    const asked = "Command may disrupt existing ssh connections. Proceed with operation (y|n)? y";
    if (!m.fw.rules.some((rule) => rule.action === "allow" && rule.port?.startsWith("22") && !rule.from)) {
      return {
        out: asked,
        show: [
          [{ text: asked }],
          dim("Stopped by the practice machine: there is no rule that allows SSH on port 22. On a real server this is the moment you lock yourself out, because your own session arrives over SSH. Allow it first, then enable."),
        ],
        code: 1,
      };
    }
    m.fw.on = true;
    return { out: `${asked}\nFirewall is active and enabled on system startup` };
  }
  if (verb === "disable") {
    m.fw.on = false;
    return { out: "Firewall stopped and disabled on system startup" };
  }
  if (verb === "reset") {
    m.fw = { on: false, rules: [] };
    return { out: "Resetting all rules to installed defaults. Proceed with operation (y|n)? y" };
  }
  if (verb === "default") return { out: `Default ${rest[1] ?? "incoming"} policy changed to '${rest[0] ?? "deny"}'\n(be sure to update your rules accordingly)` };
  if (verb === "allow" || verb === "deny" || verb === "reject") {
    const rule = readRule(verb === "allow" ? "allow" : "deny", rest);
    if (typeof rule === "string") return { err: rule, code: 1 };
    if (m.fw.rules.some((old) => sameRule(old, rule))) return { out: "Skipping adding existing rule" };
    m.fw.rules.push(rule);
    return { out: m.fw.on ? "Rule added" : "Rules updated" };
  }
  if (verb === "insert") {
    const at = +rest[0];
    const action = rest[1];
    if (!Number.isInteger(at) || at < 1 || (action !== "allow" && action !== "deny")) return { err: "ERROR: Invalid syntax. For example: sudo ufw insert 1 deny from 203.0.113.50", code: 1 };
    if (at > m.fw.rules.length + 1) return { err: "ERROR: Invalid position '" + rest[0] + "'", code: 1 };
    const rule = readRule(action, rest.slice(2));
    if (typeof rule === "string") return { err: rule, code: 1 };
    m.fw.rules = m.fw.rules.filter((old) => !sameRule(old, rule));
    m.fw.rules.splice(at - 1, 0, rule);
    return { out: m.fw.on ? "Rule inserted" : "Rules updated" };
  }
  if (verb === "delete") {
    const at = +rest[0];
    const index = Number.isInteger(at) ? at - 1 : m.fw.rules.findIndex((old) => { const rule = readRule(rest[0] === "deny" ? "deny" : "allow", rest.slice(1)); return typeof rule !== "string" && sameRule(old, rule); });
    if (!m.fw.rules[index]) return { err: "ERROR: Could not find that rule. List them with: sudo ufw status numbered", code: 1 };
    const [gone] = m.fw.rules.splice(index, 1);
    return { out: `Deleting:\n ${ruleText(gone)}\nProceed with operation (y|n)? y\nRule deleted` };
  }
  return { err: `ERROR: Invalid syntax\n(this practice firewall knows: status, enable, disable, allow, deny, insert, delete)`, code: 1 };
};

// ---- ss: who is listening ----

const ss: Command = ({ sh, args, who }) => {
  const m = machineOf(sh);
  const flags = args.filter((a) => a.startsWith("-")).join("");
  if (args.length && !/l/.test(flags)) return { err: "ss: this practice terminal knows the listening view: ss -tulpn", code: 1 };
  const open = Object.entries(m.services).filter(([, s]) => s.active && s.port);
  const out = [`${"Netid".padEnd(6)}${"State".padEnd(8)}${"Local Address:Port".padEnd(21)}Process`];
  for (const [name, s] of open) {
    const proto = s.proto ?? "tcp";
    out.push(`${proto.padEnd(6)}${(proto === "tcp" ? "LISTEN" : "UNCONN").padEnd(8)}${`${s.address ?? "0.0.0.0"}:${s.port}`.padEnd(21)}${who === "root" ? name : ""}`);
  }
  const show = lines(out);
  if (who !== "root") show.push(dim("(the Process column is empty because only the administrator may see who owns each port: try it with sudo)"));
  return { out: out.join("\n"), show };
};

// ---- systemctl and journalctl: services ----

const unit = (name: string) => name.replace(/\.service$/, "");

const systemctl: Command = ({ sh, args, who }) => {
  const m = machineOf(sh);
  const now = args.includes("--now");
  const [verb = "", ...names] = args.filter((a) => !a.startsWith("-"));
  if (!verb || (verb === "list-units" && !names.length)) {
    const out = Object.entries(m.services).map(([name, s]) => `${`${name}.service`.padEnd(22)}${(s.active ? "active running" : "inactive dead").padEnd(16)}${s.about}`);
    return { out: [`${"UNIT".padEnd(22)}${"ACTIVE SUB".padEnd(16)}DESCRIPTION`, ...out].join("\n") };
  }
  if (!["status", "start", "stop", "restart", "reload", "enable", "disable", "is-active", "is-enabled"].includes(verb)) return { err: `Unknown command verb '${verb}'.`, code: 1 };
  if (!names.length) return { err: `Too few arguments. For example: systemctl ${verb} ssh`, code: 1 };
  const name = unit(names[0]);
  const s = entryOf(m.services, name);
  if (!s) return { err: verb === "status" ? `Unit ${name}.service could not be found.` : `Failed to ${verb} ${name}.service: Unit ${name}.service not found.`, code: 4 };

  if (verb === "status") {
    const out = [
      `${s.active ? "●" : "○"} ${name}.service - ${s.about}`,
      `     Loaded: loaded (/lib/systemd/system/${name}.service; ${s.enabled ? "enabled" : "disabled"})`,
      `     Active: ${s.active ? "active (running) since Thu 2026-12-10 09:12:44 UTC" : "inactive (dead)"}`,
    ];
    const show: Line[] = [
      [{ text: s.active ? "●" : "○", tone: s.active ? "ok" : undefined }, { text: out[0].slice(1) }],
      [{ text: out[1] }],
      [{ text: "     Active: " }, { text: out[2].slice(13), tone: s.active ? "ok" : "err" }],
    ];
    return { out: out.join("\n"), show, code: s.active ? 0 : 3 };
  }
  if (verb === "is-active") return { out: s.active ? "active" : "inactive", code: s.active ? 0 : 3 };
  if (verb === "is-enabled") return { out: s.enabled ? "enabled" : "disabled", code: s.enabled ? 0 : 1 };
  if (who !== "root") return { err: `Failed to ${verb} ${name}.service: Interactive authentication required.\n${NEED_ROOT}`, code: 1 };

  const out: string[] = [];
  if (verb === "start" || verb === "restart" || verb === "reload" || (verb === "enable" && now)) s.active = true;
  if (verb === "stop" || (verb === "disable" && now)) s.active = false;
  if (verb === "enable" && !s.enabled) {
    s.enabled = true;
    out.push(`Created symlink /etc/systemd/system/multi-user.target.wants/${name}.service → /lib/systemd/system/${name}.service.`);
  }
  if (verb === "disable" && s.enabled) {
    s.enabled = false;
    out.push(`Removed /etc/systemd/system/multi-user.target.wants/${name}.service.`);
  }
  if (verb === "start" || verb === "restart") (s.log ??= []).push(`Dec 12 10:42:07 ${sh.host} systemd[1]: Started ${name}.service - ${s.about}.`);
  if (verb === "stop") (s.log ??= []).push(`Dec 12 10:42:07 ${sh.host} systemd[1]: Stopped ${name}.service - ${s.about}.`);
  // A running service shows up in ps and top, and disappears from them when it stops.
  const program = `/usr/sbin/${name}`;
  m.procs = m.procs.filter((proc) => s.active || !proc.cmd.startsWith(program));
  if (s.active && !m.procs.some((proc) => proc.cmd.startsWith(program))) m.procs.push({ pid: Math.max(3000, ...m.procs.map((proc) => proc.pid)) + 12, user: "root", cpu: 0, mem: 0.3, cmd: program });
  return { out: out.join("\n") };
};

const journalctl: Command = ({ sh, args }) => {
  const m = machineOf(sh);
  const at = args.indexOf("-u");
  const name = at >= 0 ? unit(args[at + 1] ?? "") : "";
  if (!name) return { err: "journalctl: say which service you want to read about, for example: journalctl -u nginx", code: 1 };
  const s = entryOf(m.services, name);
  if (!s) return { out: "-- No entries --" };
  const count = args.indexOf("-n") >= 0 ? +args[args.indexOf("-n") + 1] || 10 : 10;
  const log = (s.log ?? []).slice(-count);
  const show = lines(log.length ? log : ["-- No entries --"]);
  if (args.includes("-f")) show.push(dim("(on a real system -f keeps the log open and prints new lines as they arrive. Ctrl+C stops it.)"));
  return { out: log.join("\n") || "-- No entries --", show };
};

// ---- ps, top, kill: processes ----

const table = (procs: Proc[]) => [
  `${"USER".padEnd(9)}${"PID".padStart(6)} ${"%CPU".padStart(5)} ${"%MEM".padStart(5)} COMMAND`,
  ...procs.map((p) => `${p.user.padEnd(9)}${String(p.pid).padStart(6)} ${p.cpu.toFixed(1).padStart(5)} ${p.mem.toFixed(1).padStart(5)} ${p.cmd}`),
];

const ps: Command = (ctx) => {
  const m = machineOf(ctx.sh);
  if (!ctx.args.some((a) => /^-?[aeuxf]+$/.test(a))) return core.ps(ctx);
  return { out: table(m.procs).join("\n") };
};

const top: Command = ({ sh }) => {
  const m = machineOf(sh);
  const busy = [...m.procs].sort((a, b) => b.cpu - a.cpu);
  const used = Math.min(99.9, busy.reduce((sum, p) => sum + p.cpu, 0));
  const out = [
    `top - 10:42:07 up 12 days,  3:18,  1 user,  load average: ${used > 50 ? "1.02, 0.97, 0.61" : "0.04, 0.21, 0.40"}`,
    `Tasks: ${String(busy.length).padStart(3)} total,   ${used > 50 ? 2 : 1} running, ${String(busy.length - (used > 50 ? 2 : 1)).padStart(3)} sleeping`,
    `%Cpu(s): ${used.toFixed(1).padStart(4)} us,  0.7 sy, ${Math.max(0, 99.3 - used).toFixed(1).padStart(4)} id`,
    "",
    ...table(busy),
  ];
  return { out: out.join("\n"), show: [...lines(out), dim("(on a real system top keeps refreshing, busiest first. Press q to leave it.)")] };
};

const kill: Command = ({ sh, name, args, who }) => {
  const m = machineOf(sh);
  const targets = args.filter((a) => !a.startsWith("-"));
  if (!targets.length) return { err: name === "kill" ? "kill: usage: kill [-9] PID   for example: kill 2317" : `${name}: give it a program name, for example: ${name} nginx`, code: 2 };
  const errors: string[] = [];
  for (const target of targets) {
    const found = m.procs.filter((p) => (name === "kill" ? p.pid === +target : p.cmd.split("/").pop()!.split(" ")[0].includes(target)));
    if (!found.length) errors.push(name === "kill" ? `bash: kill: (${target}) - No such process` : `${name}: no process found matching ${target}`);
    for (const proc of found) {
      if (who !== "root" && proc.user !== sh.user) errors.push(`bash: kill: (${proc.pid}) - Operation not permitted`);
      else m.procs = m.procs.filter((p) => p !== proc);
    }
  }
  return { err: errors.join("\n") || undefined, code: errors.length ? 1 : 0 };
};

// ---- apt: installing software ----

const SHELF: Record<string, { version: string; size: string; about: string }> = {
  tree: { version: "2.1.1-2", size: "47.9 kB", about: "displays an indented directory tree" },
  htop: { version: "3.3.0-4", size: "171 kB", about: "interactive process viewer" },
  cowsay: { version: "3.03+dfsg2-8", size: "18.6 kB", about: "configurable talking cow" },
};
const UPGRADES = ["openssl", "libssl3", "openssh-server", "openssh-client", "curl", "libcurl4", "sudo", "tzdata", "bash", "systemd", "python3", "ca-certificates"];

const apt: Command = ({ sh, name, args, who }) => {
  const m = machineOf(sh);
  const [verb = "", ...rest] = args.filter((a) => !a.startsWith("-"));
  const packages = rest.map((p) => p.toLowerCase());
  const reading = ["Reading package lists... Done", "Building dependency tree... Done"];
  if (!verb) return { err: `Usage: ${name} COMMAND   for example: sudo ${name} update, sudo ${name} install tree`, code: 1 };

  if (verb === "list") {
    if (args.includes("--upgradable")) return { out: ["Listing... Done", ...(m.apt.fresh ? UPGRADES.slice(0, m.apt.pending).map((p) => `${p}/noble-updates [upgradable]`) : [])].join("\n") };
    return { out: ["Listing... Done", ...["bash", "coreutils", "openssh-server", "sudo", ...m.apt.installed].sort().map((p) => `${p}/noble,now [installed]`)].join("\n") };
  }
  if (verb === "search" || verb === "show") {
    const found = Object.entries(SHELF).filter(([p, info]) => !packages.length || packages.some((word) => p.includes(word) || info.about.includes(word)));
    return found.length ? { out: found.map(([p, info]) => `${p}/noble ${info.version} amd64\n  ${info.about}`).join("\n\n") } : { err: `(nothing on this practice machine matches. It stocks: ${Object.keys(SHELF).join(", ")})`, code: 1 };
  }
  if (!["update", "upgrade", "full-upgrade", "install", "remove", "purge", "autoremove"].includes(verb)) return { err: `E: Invalid operation ${verb}`, code: 100 };
  if (who !== "root") {
    return { err: `E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock, are you root?\n${NEED_ROOT}`, code: 100 };
  }

  if (verb === "update") {
    m.apt.fresh = true;
    return { out: ["Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease", "Get:2 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]", "Fetched 126 kB in 1s (148 kB/s)", ...reading, m.apt.pending ? `${m.apt.pending} packages can be upgraded. Run 'apt list --upgradable' to see them.` : "All packages are up to date."].join("\n") };
  }
  if (verb === "upgrade" || verb === "full-upgrade") {
    if (!m.apt.fresh || !m.apt.pending) return { out: [...reading, "Calculating upgrade... Done", "0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded."].join("\n"), show: [...lines([...reading, "Calculating upgrade... Done", "0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded."]), ...(m.apt.fresh ? [] : [dim("(nothing to do, because this machine has not asked what is new yet: run sudo apt update first)")])] };
    const count = m.apt.pending;
    m.apt.pending = 0;
    return { out: [...reading, "Calculating upgrade... Done", "The following packages will be upgraded:", `  ${UPGRADES.slice(0, 6).join(" ")}`, `  ${UPGRADES.slice(6).join(" ")}`, `${count} upgraded, 0 newly installed, 0 to remove and 0 not upgraded.`, "Unpacking and setting up... Done"].join("\n") };
  }
  if (verb === "autoremove") return { out: [...reading, "0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded."].join("\n") };
  if (!packages.length) return { err: `E: say which package, for example: sudo ${name} ${verb} tree`, code: 100 };

  const out = [...reading];
  for (const p of packages) {
    const info = entryOf(SHELF, p);
    if (verb === "install") {
      if (!m.apt.fresh) return { err: `E: Unable to locate package ${p}\n(this machine has never downloaded the list of available software: run sudo apt update first)`, code: 100 };
      if (!info) return { err: `E: Unable to locate package ${p}\n(this practice machine stocks only: ${Object.keys(SHELF).join(", ")})`, code: 100 };
      if (m.apt.installed.includes(p)) out.push(`${p} is already the newest version (${info.version}).`);
      else {
        m.apt.installed.push(p);
        out.push("The following NEW packages will be installed:", `  ${p}`, `Need to get ${info.size} of archives.`, `Get:1 http://archive.ubuntu.com/ubuntu noble/universe amd64 ${p} amd64 ${info.version} [${info.size}]`, `Unpacking ${p} (${info.version}) ...`, `Setting up ${p} (${info.version}) ...`);
      }
    } else if (!m.apt.installed.includes(p)) out.push(`Package '${p}' is not installed, so not removed`);
    else {
      m.apt.installed = m.apt.installed.filter((old) => old !== p);
      out.push("The following packages will be REMOVED:", `  ${p}`, `Removing ${p} (${SHELF[p].version}) ...`);
    }
  }
  return { out: out.join("\n") };
};

// A program that only works once apt has installed it.
const packaged = (pkg: string, command: Command): Command => (ctx) =>
  machineOf(ctx.sh).apt.installed.includes(pkg) ? command(ctx) : { err: `Command '${pkg}' not found, but can be installed with:\nsudo apt install ${pkg}`, code: 127 };

const cowsay: Command = ({ args, stdin }) => {
  const text = args.join(" ") || (stdin ?? "").split("\n")[0] || "Moo";
  const line = "-".repeat(text.length + 2);
  return { out: [` ${line}`, `< ${text} >`, ` ${line}`, "        \\   ^__^", "         \\  (oo)\\_______", "            (__)\\       )\\/\\", "                ||----w |", "                ||     ||"].join("\n") };
};

// ---- passwd: accounts ----

const passwd: Command = ({ sh, args, who }) => {
  const m = machineOf(sh);
  const user = args.find((a) => !a.startsWith("-"));
  if (args.includes("-l") || args.includes("-u")) {
    if (!user) return { err: "passwd: say which account, for example: sudo passwd -l backup", code: 1 };
    if (who !== "root") return { err: `passwd: Permission denied.\n${NEED_ROOT}`, code: 1 };
    m.locked = m.locked.filter((name) => name !== user);
    if (args.includes("-l")) m.locked.push(user);
    return { out: "passwd: password expiry information changed." };
  }
  if (args.includes("-S")) return { out: `${user ?? sh.user} ${m.locked.includes(user ?? sh.user) ? "L" : "P"} 2026-11-02 0 99999 7 -1` };
  return { err: "passwd: this practice terminal does not change passwords. It can lock an account (passwd -l NAME) or unlock one (passwd -u NAME).", code: 1 };
};

export const tools = {
  firewall: { ufw, ss } as Commands,
  services: { systemctl, journalctl, service: (ctx) => systemctl({ ...ctx, args: [ctx.args[1] ?? "", ctx.args[0] ?? ""].filter(Boolean) }) } as Commands,
  processes: { ps, top, kill, pkill: kill, killall: kill } as Commands,
  packages: { apt, "apt-get": apt, tree: packaged("tree", core.tree), htop: packaged("htop", top), cowsay: packaged("cowsay", cowsay) } as Commands,
  accounts: { passwd } as Commands,
};
