// System tools for the practice terminal that a file tree alone cannot act out: the firewall,
// services, processes, packages and accounts. Each one prints what the real tool prints,
// trimmed to the lines a beginner needs. A lesson picks the tools it wants.

import { sha256 } from "../../lib/sha256.ts";
import {
  baseName,
  can,
  core,
  copyOf,
  dir,
  entryOf,
  file,
  human,
  lookup,
  options,
  put,
  REASON,
  reach,
  resolve,
  sizeOf,
  slot,
  stamp,
  type Command,
  type Commands,
  type DirEntry,
  type Entry,
  type Line,
  type Shell,
} from "./engine.ts";
import { checkLine } from "./cron.ts";

export type Rule = { action: "allow" | "deny"; port?: string; from?: string };
export type Service = { about: string; active: boolean; enabled: boolean; failed?: boolean; port?: number; address?: string; proto?: "tcp" | "udp"; log?: string[] };
export type Proc = { pid: number; user: string; cpu: number; mem: number; cmd: string };
export type Machine = {
  fw: { on: boolean; rules: Rule[] };
  services: Record<string, Service>;
  procs: Proc[];
  apt: { fresh: boolean; pending: number; installed: string[] };
  locked: string[]; // accounts whose password has been locked
  cron: string[]; // the lines of the user's crontab
  // Other machines that ssh can reach, and the public keys each one accepts for the user.
  remote: Record<string, { keys: string[]; os: string }>;
};

export const machine = (parts: Partial<Machine> = {}): Machine => ({
  fw: { on: false, rules: [] },
  services: {},
  procs: [],
  apt: { fresh: false, pending: 12, installed: [] },
  locked: [],
  cron: [],
  remote: {},
  ...parts,
});

// A lesson that sets up no machine state still gets a working one, filled in the first time a tool needs it.
export const machineOf = (sh: Shell) => {
  if (!("fw" in sh.state)) Object.assign(sh.state, machine());
  return sh.state as unknown as Machine;
};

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
          dim(
            "Stopped by the practice machine: there is no rule that allows SSH on port 22. On a real server this is the moment you lock yourself out, because your own session arrives over SSH. Allow it first, then enable.",
          ),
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
    const index = Number.isInteger(at)
      ? at - 1
      : m.fw.rules.findIndex((old) => {
          const rule = readRule(rest[0] === "deny" ? "deny" : "allow", rest.slice(1));
          return typeof rule !== "string" && sameRule(old, rule);
        });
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

// ---- nginx: does its configuration make sense? ----

const SITES = "/etc/nginx/sites-enabled";

// The mistake everybody makes: a missing semicolon. nginx reads on into the next line and
// complains there, so the line it names is the one after the mistake.
export function nginxError(sh: Shell): string | null {
  const sites = lookup(sh, SITES);
  if (sites?.kind !== "dir") return null;
  for (const [name, entry] of Object.entries(sites.items)) {
    if (entry.kind !== "file") continue;
    let open = 0;
    let words: string[] = [];
    const rows = entry.text.split("\n");
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i].replace(/#.*/, "").trim();
      const at = `in ${SITES}/${name}:${i + 1}`;
      for (const token of row.match(/[{};]|[^\s{};]+/g) ?? []) {
        if (token === ";") {
          if (words[0] === "root" && words.length !== 2) return `invalid number of arguments in "root" directive ${at}`;
          words = [];
        } else if (token === "{") {
          open++;
          words = [];
        } else if (token === "}") {
          if (words.length) return `unexpected "}" ${at}`;
          if (--open < 0) return `unexpected "}" ${at}`;
        } else words.push(token);
      }
    }
    if (open || words.length) return `unexpected end of file, expecting "}" in ${SITES}/${name}:${rows.length}`;
  }
  return null;
}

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
    if (s.failed) {
      out[0] = `×${out[0].slice(1)}`;
      out[2] = "     Active: failed (Result: exit-code) since Sat 2026-12-12 10:42:07 UTC";
    }
    const show: Line[] = [
      [{ text: out[0][0], tone: s.active ? "ok" : s.failed ? "err" : undefined }, { text: out[0].slice(1) }],
      [{ text: out[1] }],
      [{ text: "     Active: " }, { text: out[2].slice(13), tone: s.active ? "ok" : "err" }],
    ];
    return { out: out.join("\n"), show, code: s.active ? 0 : 3 };
  }
  if (verb === "is-active") return { out: s.active ? "active" : "inactive", code: s.active ? 0 : 3 };
  if (verb === "is-enabled") return { out: s.enabled ? "enabled" : "disabled", code: s.enabled ? 0 : 1 };
  if (who !== "root") return { err: `Failed to ${verb} ${name}.service: Interactive authentication required.\n${NEED_ROOT}`, code: 1 };

  const out: string[] = [];
  const wrong = name === "nginx" && (verb === "start" || verb === "restart" || (verb === "enable" && now)) ? nginxError(sh) : null;
  if (wrong) {
    s.active = false;
    s.failed = true;
    m.procs = m.procs.filter((proc) => !proc.cmd.startsWith(`/usr/sbin/${name}`));
    (s.log ??= []).push(
      `Dec 12 10:42:07 ${sh.host} nginx[3121]: nginx: [emerg] ${wrong}`,
      `Dec 12 10:42:07 ${sh.host} nginx[3121]: nginx: configuration file /etc/nginx/nginx.conf test failed`,
      `Dec 12 10:42:07 ${sh.host} systemd[1]: Failed to start nginx.service - ${s.about}.`,
    );
    return { err: `Job for ${name}.service failed because the control process exited with error code.\nSee "systemctl status ${name}.service" and "journalctl -xeu ${name}.service" for details.`, code: 1 };
  }
  if (verb !== "enable" && verb !== "disable") delete s.failed;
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
  const at = args.findIndex((arg) => /^-[a-z]*u$/.test(arg));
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
  const used = Math.min(
    99.9,
    busy.reduce((sum, p) => sum + p.cpu, 0),
  );
  const out = [
    `top - 10:42:07 up 12 days,  3:18,  1 user,  load average: ${used > 50 ? "1.02, 0.97, 0.61" : "0.04, 0.21, 0.40"}`,
    `Tasks: ${String(busy.length).padStart(3)} total,   ${used > 50 ? 2 : 1} running, ${String(busy.length - (used > 50 ? 2 : 1)).padStart(3)} sleeping`,
    `%Cpu(s): ${used.toFixed(1).padStart(4)} us,  0.7 sy, ${Math.max(0, 99.3 - used)
      .toFixed(1)
      .padStart(4)} id`,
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
    return found.length
      ? { out: found.map(([p, info]) => `${p}/noble ${info.version} amd64\n  ${info.about}`).join("\n\n") }
      : { err: `(nothing on this practice machine matches. It stocks: ${Object.keys(SHELF).join(", ")})`, code: 1 };
  }
  if (!["update", "upgrade", "full-upgrade", "install", "remove", "purge", "autoremove"].includes(verb)) return { err: `E: Invalid operation ${verb}`, code: 100 };
  if (who !== "root") {
    return { err: `E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock, are you root?\n${NEED_ROOT}`, code: 100 };
  }

  if (verb === "update") {
    m.apt.fresh = true;
    return {
      out: [
        "Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease",
        "Get:2 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]",
        "Fetched 126 kB in 1s (148 kB/s)",
        ...reading,
        m.apt.pending ? `${m.apt.pending} packages can be upgraded. Run 'apt list --upgradable' to see them.` : "All packages are up to date.",
      ].join("\n"),
    };
  }
  if (verb === "upgrade" || verb === "full-upgrade") {
    if (!m.apt.fresh || !m.apt.pending)
      return {
        out: [...reading, "Calculating upgrade... Done", "0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded."].join("\n"),
        show: [
          ...lines([...reading, "Calculating upgrade... Done", "0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded."]),
          ...(m.apt.fresh ? [] : [dim("(nothing to do, because this machine has not asked what is new yet: run sudo apt update first)")]),
        ],
      };
    const count = m.apt.pending;
    m.apt.pending = 0;
    return {
      out: [
        ...reading,
        "Calculating upgrade... Done",
        "The following packages will be upgraded:",
        `  ${UPGRADES.slice(0, 6).join(" ")}`,
        `  ${UPGRADES.slice(6).join(" ")}`,
        `${count} upgraded, 0 newly installed, 0 to remove and 0 not upgraded.`,
        "Unpacking and setting up... Done",
      ].join("\n"),
    };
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
        out.push(
          "The following NEW packages will be installed:",
          `  ${p}`,
          `Need to get ${info.size} of archives.`,
          `Get:1 http://archive.ubuntu.com/ubuntu noble/universe amd64 ${p} amd64 ${info.version} [${info.size}]`,
          `Unpacking ${p} (${info.version}) ...`,
          `Setting up ${p} (${info.version}) ...`,
        );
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
const packaged =
  (pkg: string, command: Command): Command =>
  (ctx) =>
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

// ---- Accounts and groups: the real files /etc/passwd and /etc/group ----

const ROOT_ONLY = (name: string) => ({ err: `${name}: Permission denied.\n${name}: cannot lock /etc/passwd; try again later.\n${NEED_ROOT}`, code: 1 });
const rows = (sh: Shell, path: string) => (lookup(sh, path)?.kind === "file" ? (lookup(sh, path) as { text: string }).text.split("\n").filter(Boolean) : []);
const write = (sh: Shell, path: string, text: string[]) => {
  const entry = lookup(sh, path);
  if (entry?.kind === "file") {
    entry.text = text.join("\n");
    entry.when = stamp();
  }
};
const account = (sh: Shell, name: string) => rows(sh, "/etc/passwd").find((row) => row.split(":")[0] === name);
const groupRow = (sh: Shell, name: string) => rows(sh, "/etc/group").find((row) => row.split(":")[0] === name);
const membersOf = (row: string) => (row.split(":")[3] ?? "").split(",").filter(Boolean);
const nextId = (sh: Shell, path: string) =>
  Math.max(
    1000,
    ...rows(sh, path)
      .map((row) => +row.split(":")[2])
      .filter((n) => n >= 1000 && n < 60000),
  ) + 1;
const goodName = (name: string) => /^[a-z_][a-z0-9_-]{0,31}$/.test(name);

function makeUser(sh: Shell, name: string, home: boolean): string[] {
  const uid = nextId(sh, "/etc/passwd");
  const gid = nextId(sh, "/etc/group");
  write(sh, "/etc/passwd", [...rows(sh, "/etc/passwd"), `${name}:x:${uid}:${gid}::/home/${name}:/bin/bash`]);
  write(sh, "/etc/group", [...rows(sh, "/etc/group"), `${name}:x:${gid}:`]);
  if (home) {
    const homes = lookup(sh, "/home");
    if (homes?.kind === "dir") {
      const place: DirEntry = { ...dir({ ".bashrc": file("# Settings that load every time you open a terminal") }, 0o750), owner: name, group: name };
      (place.items[".bashrc"] as Entry).owner = name;
      (place.items[".bashrc"] as Entry).group = name;
      put(homes.items, name, place);
    }
  }
  return [`${uid}`, `${gid}`];
}

const adduser: Command = ({ sh, args, who }) => {
  const name = args.filter((a) => !a.startsWith("-")).pop();
  if (!name) return { err: "adduser: Only one or two names allowed. For example: sudo adduser priya", code: 1 };
  if (who !== "root") return { err: `adduser: Only root may add a user or group to the system.\n${NEED_ROOT}`, code: 1 };
  if (!goodName(name)) return { err: `adduser: To avoid problems, the username should consist only of lower case letters, digits, underscores and dashes, and start with a letter.`, code: 1 };
  if (account(sh, name)) return { err: `adduser: The user \`${name}' already exists.`, code: 1 };
  const [uid, gid] = makeUser(sh, name, true);
  const out = [
    `info: Adding user \`${name}' ...`,
    `info: Adding new group \`${name}' (${gid}) ...`,
    `info: Adding new user \`${name}' (${uid}) with group \`${name} (${gid})' ...`,
    `info: Creating home directory \`/home/${name}' ...`,
  ];
  return { out: out.join("\n"), show: [...lines(out), dim("(the real adduser now asks you to set a password and a full name. Skipped here.)")] };
};

const useradd: Command = ({ sh, args, who }) => {
  const { flags, rest } = options(args);
  const name = rest[0];
  if (!name) return { err: "Usage: useradd [options] LOGIN   for example: sudo useradd -m priya", code: 2 };
  if (who !== "root") return ROOT_ONLY("useradd");
  if (!goodName(name)) return { err: `useradd: invalid user name '${name}'`, code: 3 };
  if (account(sh, name)) return { err: `useradd: user '${name}' already exists`, code: 9 };
  makeUser(sh, name, flags.includes("m"));
  return flags.includes("m") ? {} : { show: [dim(`(no home directory was made, because -m was left out. That is the classic useradd surprise: /home/${name} does not exist.)`)] };
};

const groupadd: Command = ({ sh, args, who }) => {
  const name = args.find((a) => !a.startsWith("-"));
  if (!name) return { err: "Usage: groupadd GROUP   for example: sudo groupadd web", code: 2 };
  if (who !== "root") return ROOT_ONLY("groupadd");
  if (groupRow(sh, name)) return { err: `groupadd: group '${name}' already exists`, code: 9 };
  write(sh, "/etc/group", [...rows(sh, "/etc/group"), `${name}:x:${nextId(sh, "/etc/group")}:`]);
  return {};
};

const usermod: Command = ({ sh, args, who }) => {
  const { flags, values, rest } = options(args, "G");
  const name = rest[0];
  if (!name || values.G === undefined) return { err: "Usage: usermod -aG GROUP USER   for example: sudo usermod -aG web priya", code: 2 };
  if (who !== "root") return ROOT_ONLY("usermod");
  if (!account(sh, name)) return { err: `usermod: user '${name}' does not exist`, code: 6 };
  const wanted = values.G.split(",").filter(Boolean);
  const missing = wanted.find((group) => !groupRow(sh, group));
  if (missing) return { err: `usermod: group '${missing}' does not exist`, code: 6 };
  const append = flags.includes("a");
  write(
    sh,
    "/etc/group",
    rows(sh, "/etc/group").map((row) => {
      const [group, x, gid] = row.split(":");
      let members = membersOf(row);
      if (wanted.includes(group)) members = members.includes(name) ? members : [...members, name];
      else if (!append) members = members.filter((member) => member !== name); // -G without -a replaces the list: the classic mistake
      return `${group}:${x}:${gid}:${members.join(",")}`;
    }),
  );
  return {};
};

const userdel: Command = ({ sh, name: command, args, who }) => {
  const { flags, rest } = options(args.map((a) => (a === "--remove-home" ? "-r" : a)));
  const name = rest[0];
  if (!name) return { err: `Usage: ${command} USER   for example: sudo ${command} olduser`, code: 2 };
  if (who !== "root") return ROOT_ONLY(command);
  if (!account(sh, name)) return { err: `${command}: user '${name}' does not exist`, code: 6 };
  if (name === sh.user) return { err: `${command}: user ${name} is currently used by process 1480`, code: 8 };
  write(
    sh,
    "/etc/passwd",
    rows(sh, "/etc/passwd").filter((row) => row.split(":")[0] !== name),
  );
  write(
    sh,
    "/etc/group",
    rows(sh, "/etc/group")
      .filter((row) => row.split(":")[0] !== name)
      .map((row) => {
        const [g, x, gid] = row.split(":");
        return `${g}:${x}:${gid}:${membersOf(row)
          .filter((m) => m !== name)
          .join(",")}`;
      }),
  );
  const homes = lookup(sh, "/home");
  if (flags.includes("r") && homes?.kind === "dir") delete homes.items[name];
  return {};
};

// groups and id for any account, read from the files. The user's own login keeps its groups until it logs in again.
const groups: Command = ({ sh, args }) => {
  const names = args.length ? args : [sh.user];
  const out: string[] = [];
  const errors: string[] = [];
  for (const name of names) {
    if (!account(sh, name)) {
      errors.push(`groups: '${name}': no such user`);
      continue;
    }
    const list = [
      name,
      ...rows(sh, "/etc/group")
        .filter((row) => membersOf(row).includes(name))
        .map((row) => row.split(":")[0]),
    ];
    out.push(args.length ? `${name} : ${[...new Set(list)].join(" ")}` : [...new Set(list)].join(" "));
  }
  return { out: out.join("\n"), err: errors.join("\n") || undefined, code: errors.length ? 1 : 0 };
};

const id: Command = (ctx) => {
  const name = ctx.args.find((a) => !a.startsWith("-"));
  if (!name) return core.id(ctx);
  const row = account(ctx.sh, name);
  if (!row) return { err: `id: '${name}': no such user`, code: 1 };
  const [, , uid, gid] = row.split(":");
  const mine = rows(ctx.sh, "/etc/group")
    .filter((g) => g.split(":")[2] === gid || membersOf(g).includes(name))
    .map((g) => `${g.split(":")[2]}(${g.split(":")[0]})`);
  return { out: `uid=${uid}(${name}) gid=${gid}(${name}) groups=${[...new Set(mine)].join(",")}` };
};

// ---- ssh: keys and other machines ----

const KEY = "id_ed25519";
const PUBLIC = (sh: Shell) => `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGk3vQ8xR2mPZtL0yN5cW7hUeJ4aSdFgHjKlQwErTyUi ${sh.user}@${sh.host}`;

const sshKeygen: Command = ({ sh, args, who }) => {
  const { values } = options(args, "tCfbN");
  if (values.t && !["ed25519", "rsa", "ecdsa"].includes(values.t)) return { err: `unknown key type ${values.t}`, code: 1 };
  const type = values.t ?? "ed25519";
  const home = sh.home;
  const folder = `${home}/.ssh`;
  const keyPath = values.f ? resolve(sh, values.f) : `${folder}/id_${type}`;
  if (lookup(sh, keyPath))
    return { err: `${keyPath} already exists.\n(the real ssh-keygen asks before overwriting. Replacing a key locks you out of every server that trusted the old one, so this terminal says no.)`, code: 1 };
  const out = [`Generating public/private ${type} key pair.`];
  if (!lookup(sh, folder)) {
    const homeDir = lookup(sh, home);
    if (homeDir?.kind === "dir") put(homeDir.items, ".ssh", { ...dir({}, 0o700), owner: sh.user, group: sh.user });
    out.push(`Created directory '${folder}'.`);
  }
  const place = slot(sh, who, keyPath);
  const pub = slot(sh, who, `${keyPath}.pub`);
  if (!place.parent || !pub.parent) return { err: `Saving key "${keyPath}" failed: ${REASON[place.why ?? "denied"]}`, code: 1 };
  put(place.parent.items, place.name, {
    ...file("-----BEGIN OPENSSH PRIVATE KEY-----\n(the private half of the key: it never leaves this machine and is never shared)\n-----END OPENSSH PRIVATE KEY-----", 0o600, sh.user),
    when: stamp(),
  });
  put(pub.parent.items, pub.name, {
    ...file(`${PUBLIC(sh).replace("ed25519", type === "ed25519" ? "ed25519" : type)}${values.C ? "" : ""}`.replace(/\S+$/, values.C ?? `${sh.user}@${sh.host}`), 0o644, sh.user),
    when: stamp(),
  });
  out.push(
    "Enter passphrase (empty for no passphrase): (a passphrase locks the key file itself. Skipped here.)",
    `Your identification has been saved in ${keyPath}`,
    `Your public key has been saved in ${keyPath}.pub`,
    "The key fingerprint is:",
    `SHA256:q7Lm2X0b9tVd4KcR1sWnE8yJfA6uHzPiGo3TQe5BcNw ${values.C ?? `${sh.user}@${sh.host}`}`,
  );
  return { out: out.join("\n") };
};

const target = (spec: string | undefined, sh: Shell) => {
  if (!spec) return undefined;
  const [user, host] = spec.includes("@") ? spec.split("@") : [sh.user, spec];
  return { user, host };
};

function privateKey(sh: Shell): { ok: true; pub: string } | { ok: false; why: string } {
  const key = lookup(sh, `${sh.home}/.ssh/${KEY}`);
  const pub = lookup(sh, `${sh.home}/.ssh/${KEY}.pub`);
  if (key?.kind !== "file" || pub?.kind !== "file") return { ok: false, why: "none" };
  if (key.mode & 0o077)
    return {
      ok: false,
      why: `@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\nPermissions 0${key.mode.toString(8)} for '${sh.home}/.ssh/${KEY}' are too open.\nIt is required that your private key files are NOT accessible by others.\nThis private key will be ignored.`,
    };
  return { ok: true, pub: pub.text.trim() };
}

function knownHost(sh: Shell, host: string): Line[] {
  const path = `${sh.home}/.ssh/known_hosts`;
  const known = lookup(sh, path);
  if (known?.kind === "file" && known.text.split("\n").some((line) => line.startsWith(`${host} `))) return [];
  const folder = lookup(sh, `${sh.home}/.ssh`);
  if (folder?.kind !== "dir") put((lookup(sh, sh.home) as DirEntry).items, ".ssh", { ...dir({}, 0o700), owner: sh.user, group: sh.user });
  const line = `${host} ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIB9xServerKeyForPractice${host.length}`;
  if (known?.kind === "file") known.text = known.text ? `${known.text}\n${line}` : line;
  else put((lookup(sh, `${sh.home}/.ssh`) as DirEntry).items, "known_hosts", { ...file(line, 0o644, sh.user), when: stamp() });
  return [
    [{ text: `The authenticity of host '${host}' can't be established.` }],
    [{ text: "ED25519 key fingerprint is SHA256:Vb3nQ0eXr2LmT8sYc6WkDf1HpJ9uAzKoG4iNqE7tRwM." }],
    [{ text: "Are you sure you want to continue connecting (yes/no)? yes" }],
    [{ text: "(answered yes for you. On a real first connection you compare that fingerprint with the one the server's owner gave you.)", tone: "dim" }],
    [{ text: `Warning: Permanently added '${host}' (ED25519) to the list of known hosts.` }],
  ];
}

const sshCopyId: Command = ({ sh, args }) => {
  const to = target(args.filter((a) => !a.startsWith("-")).pop(), sh);
  if (!to) return { err: "Usage: ssh-copy-id [user@]host   for example: ssh-copy-id sam@web01", code: 1 };
  const m = machineOf(sh);
  const remote = entryOf(m.remote, to.host);
  if (!remote) return { err: `ssh: Could not resolve hostname ${to.host}: Name or service not known`, code: 1 };
  const key = privateKey(sh);
  if (!key.ok) return { err: key.why === "none" ? "/usr/bin/ssh-copy-id: ERROR: No identities found\n(make a key first: ssh-keygen)" : key.why, code: 1 };
  const show = knownHost(sh, to.host);
  if (remote.keys.includes(key.pub)) {
    show.push([{ text: "/usr/bin/ssh-copy-id: WARNING: All keys were skipped because they already exist on the remote system." }]);
    return { out: "", show };
  }
  remote.keys.push(key.pub);
  show.push(
    [{ text: `${to.user}@${to.host}'s password: (typed for you: this is the last time the password is needed)`, tone: "dim" }],
    [{ text: "" }],
    [{ text: "Number of key(s) added: 1" }],
    [{ text: "" }],
    [{ text: `Now try logging into the machine, with:   "ssh '${to.user}@${to.host}'"` }],
  );
  return { out: "Number of key(s) added: 1", show };
};

const ssh: Command = ({ sh, args }) => {
  const words = args.filter((a, i) => !a.startsWith("-") && !(i > 0 && /^-[pi]$/.test(args[i - 1])));
  const to = target(words[0], sh);
  if (!to) return { err: "usage: ssh [user@]host [command]   for example: ssh sam@web01", code: 255 };
  const m = machineOf(sh);
  const remote = entryOf(m.remote, to.host);
  if (!remote) return { err: `ssh: Could not resolve hostname ${to.host}: Name or service not known`, code: 255 };
  const key = privateKey(sh);
  const show: Line[] = [];
  if (!key.ok && key.why !== "none") show.push(...key.why.split("\n").map((text): Line => [{ text, tone: "err" }]));
  show.push(...knownHost(sh, to.host));
  if (!key.ok || !remote.keys.includes(key.pub)) {
    show.push([{ text: `${to.user}@${to.host}: Permission denied (publickey).`, tone: "err" }]);
    show.push(dim(`(${to.host} accepts keys only, no passwords. ${key.ok ? "Your key is not on its list yet: ssh-copy-id puts it there." : "Make a key with ssh-keygen and copy it across with ssh-copy-id."})`));
    return { show, code: 255 };
  }
  const command = words.slice(1).join(" ");
  if (command) {
    const answers: Record<string, string> = {
      hostname: to.host,
      whoami: to.user,
      uptime: " 10:42:07 up 41 days,  2:03,  1 user,  load average: 0.12, 0.09, 0.05",
      "uname -a": `Linux ${to.host} 6.8.0-generic #1 SMP x86_64 GNU/Linux`,
      "df -h /": `Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        40G   18G   20G  48% /`,
    };
    const answer = entryOf(answers, command);
    if (answer === undefined)
      return { show: [...show, dim(`(the practice server answers hostname, whoami, uptime, uname -a and df -h /. On a real server any command runs there and the answer comes back here.)`)], code: 0 };
    return { out: answer, show: [...show, ...lines(answer.split("\n"))] };
  }
  show.push([{ text: `Welcome to ${remote.os} (GNU/Linux 6.8.0-generic x86_64)` }], [{ text: `Last login: Thu Dec 10 09:12:44 2026 from 192.168.10.25` }]);
  show.push(
    dim(
      `(you are in, with no password. This practice terminal stays on ${sh.host}; on a real system the prompt would now say ${to.user}@${to.host}. To run one command there and come straight back: ssh ${to.user}@${to.host} uptime)`,
    ),
  );
  return { out: "", show };
};

// ---- crontab: jobs that run on a timetable ----

const crontab: Command = ({ sh, args }) => {
  const m = machineOf(sh);
  const { flags, rest } = options(args);
  if (flags.includes("e"))
    return { err: "crontab: this practice terminal has no editor. Write the lines into a file and install the file:\n  echo '30 2 * * * /home/sam/backup.sh' > jobs.txt\n  crontab jobs.txt", code: 1 };
  if (flags.includes("r")) {
    if (!m.cron.length) return { err: `no crontab for ${sh.user}`, code: 1 };
    m.cron = [];
    return {};
  }
  if (flags.includes("l") || !rest.length) {
    if (!m.cron.length) return { err: `no crontab for ${sh.user}`, code: 1 };
    const show: Line[] = [];
    for (const line of m.cron) {
      show.push([{ text: line }]);
      const read = line.trim().startsWith("#") || !line.trim() ? null : checkLine(line);
      if (read?.ok) show.push(dim(`   runs ${read.when}`));
    }
    return { out: m.cron.join("\n"), show };
  }
  const found = reach(sh, sh.user, resolve(sh, rest[0]));
  if (found.entry?.kind !== "file") return { err: `${rest[0]}: ${found.entry ? "Is a directory" : REASON[found.why!]}`, code: 1 };
  const jobs = found.entry.text.split("\n");
  for (const [n, line] of jobs.entries()) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const read = checkLine(line);
    if (!read.ok) return { err: `"${rest[0]}":${n + 1}: ${read.problem}\nerrors in crontab file, can't install.`, code: 1 };
  }
  m.cron = jobs.filter((line) => line.trim());
  const show = m.cron
    .filter((line) => !line.trim().startsWith("#"))
    .map((line): Line => {
      const read = checkLine(line);
      return dim(read.ok ? `(installed: ${read.command}  runs ${read.when})` : "");
    });
  return { out: "", show };
};

// ---- tar: bundling files into one archive ----

const tar: Command = ({ sh, args, who }) => {
  const first = args[0] && !args[0].startsWith("-") && /^[cxtzvfC]+$/.test(args[0]) ? [`-${args[0]}`, ...args.slice(1)] : args;
  const { flags, values, rest } = options(first, "fC");
  const name = values.f;
  const mode = ["c", "x", "t"].filter((letter) => flags.includes(letter));
  if (mode.length !== 1 || !name)
    return {
      err: "tar: say what to do and with which file:\n  tar -czf backup.tar.gz notes   make an archive\n  tar -tzf backup.tar.gz         list what is inside\n  tar -xzf backup.tar.gz         unpack it here",
      code: 2,
    };
  const verbose = flags.includes("v");
  if (mode[0] === "c") {
    if (!rest.length) return { err: "tar: Cowardly refusing to create an empty archive", code: 2 };
    const items: Record<string, Entry> = {};
    const names: string[] = [];
    const errors: string[] = [];
    const from = values.C ? resolve(sh, values.C) : sh.cwd; // -C: pack names as seen from that directory
    for (const path of rest) {
      const found = reach(sh, who, resolve(sh, path.startsWith("/") ? path : `${from === "/" ? "" : from}/${path}`));
      if (!found.entry) {
        errors.push(`tar: ${path}: Cannot stat: ${REASON[found.why!]}`);
        continue;
      }
      if (found.entry.kind === "file" && !can(sh, who, found.entry, "r")) {
        errors.push(`tar: ${path}: Cannot open: Permission denied`);
        continue;
      }
      put(items, path.replace(/^\/+|\/+$/g, "") || baseName(path), structuredClone(found.entry));
      const walk = (label: string, entry: Entry) => {
        names.push(entry.kind === "dir" ? `${label}/` : label);
        if (entry.kind === "dir") for (const child of Object.keys(entry.items).sort()) walk(`${label}/${child}`, entry.items[child]);
      };
      walk(path.replace(/^\/+|\/+$/g, ""), found.entry);
    }
    if (errors.length && !Object.keys(items).length) return { err: errors.join("\n") + "\ntar: Exiting with failure status due to previous errors", code: 2 };
    const place = slot(sh, who, resolve(sh, name));
    if (!place.parent) return { err: `tar: ${name}: Cannot open: ${REASON[place.why!]}`, code: 2 };
    const total = Object.values(items).reduce((sum, entry) => sum + (entry.kind === "dir" ? JSON.stringify(entry).length : sizeOf(entry)), 0);
    put(place.parent.items, place.name, { ...file("(a compressed archive: list it with tar -tzf, unpack it with tar -xzf)", 0o644, who), when: stamp(), size: Math.max(120, Math.round(total / 3)), archive: items });
    if (rest.some((path) => path.startsWith("/"))) errors.unshift("tar: Removing leading `/' from member names");
    return { out: verbose ? names.join("\n") : "", err: errors.join("\n") || undefined, code: 0 };
  }
  const found = reach(sh, who, resolve(sh, name));
  if (!found.entry) return { err: `tar: ${name}: Cannot open: ${REASON[found.why!]}\ntar: Error is not recoverable: exiting now`, code: 2 };
  if (found.entry.kind !== "file" || !found.entry.archive) return { err: "tar: This does not look like a tar archive\ntar: Exiting with failure status due to previous errors", code: 2 };
  const archive = found.entry.archive;
  const listing: string[] = [];
  const walk = (label: string, entry: Entry) => {
    listing.push(entry.kind === "dir" ? `${label}/` : label);
    if (entry.kind === "dir") for (const child of Object.keys(entry.items).sort()) walk(`${label}/${child}`, entry.items[child]);
  };
  for (const key of Object.keys(archive)) walk(key, archive[key]);
  if (mode[0] === "t") return { out: listing.join("\n") };
  const base = values.C ? resolve(sh, values.C) : sh.cwd;
  const into = reach(sh, who, base);
  if (into.entry?.kind !== "dir") return { err: `tar: ${values.C ?? "."}: Cannot open: ${into.entry ? "Not a directory" : REASON[into.why!]}`, code: 2 };
  for (const key of Object.keys(archive)) {
    const parts = key.split("/");
    let folder = into.entry as DirEntry;
    for (const part of parts.slice(0, -1)) {
      let next = entryOf(folder.items, part);
      if (next?.kind !== "dir") {
        next = { ...dir({}, 0o755), owner: who, group: who };
        put(folder.items, part, next);
      }
      folder = next;
    }
    const place = slot(sh, who, `${base === "/" ? "" : base}/${key}`);
    if (!place.parent) return { err: `tar: ${key}: Cannot open: ${REASON[place.why!]}`, code: 2 };
    put(folder.items, parts[parts.length - 1], copyOf(archive[key], who));
  }
  return { out: verbose ? listing.join("\n") : "" };
};

// ---- nginx -t and curl: is the website really there? ----

const nginx: Command = ({ sh, args, who }) => {
  if (args[0] !== "-t") return { err: "nginx: here you can test the configuration: sudo nginx -t   (systemctl starts and stops it)", code: 1 };
  if (who !== "root") return { err: `nginx: [alert] could not open error log file: open() "/var/log/nginx/error.log" failed (13: Permission denied)\n${NEED_ROOT}`, code: 1 };
  const wrong = nginxError(sh);
  if (wrong) return { err: `nginx: [emerg] ${wrong}\nnginx: configuration file /etc/nginx/nginx.conf test failed`, code: 1 };
  const out = "nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful";
  return { out, show: lines(out.split("\n")) };
};

const STATUS: Record<number, string> = { 200: "OK", 403: "Forbidden", 404: "Not Found" };

// Asks this machine's own web server for a page. nginx reads files as www-data, so the
// permissions on every directory along the way decide between 200 and 403.
const curl: Command = ({ sh, args }) => {
  const m = machineOf(sh);
  const { flags, rest } = options(args);
  const where = /^(?:http:\/\/)?(localhost|127\.0\.0\.1)(?::80)?(\/[^?#]*)?$/.exec(rest[0] ?? "");
  if (!rest.length) return { err: "curl: try 'curl http://localhost' to ask this machine's own web server for its page", code: 2 };
  if (!where) return { err: `curl: (6) Could not resolve host: ${rest[0].replace(/^\w+:\/\//, "").split("/")[0]}   (this practice machine has no internet: try localhost)`, code: 6 };
  if (!entryOf(m.services, "nginx")?.active) return { err: `curl: (7) Failed to connect to ${where[1]} port 80 after 0 ms: Couldn't connect to server`, code: 7 };
  const sites = lookup(sh, SITES);
  const config =
    sites?.kind === "dir"
      ? Object.values(sites.items)
          .map((entry) => (entry.kind === "file" ? entry.text : ""))
          .join("\n")
      : "";
  const root = /^\s*root\s+([^\s;]+)\s*;/m.exec(config)?.[1] ?? "/var/www/html";
  const page = where[2] ?? "/";
  const path = `${root}${page.endsWith("/") ? `${page}index.html` : page}`;
  // The visitor's own groups must not help the web server.
  const found = reach({ ...sh, groups: ["www-data"] }, "www-data", path);
  const readable = found.entry?.kind === "file" && can({ ...sh, groups: ["www-data"] }, "www-data", found.entry, "r");
  const code = readable ? 200 : found.why === "denied" || found.entry ? 403 : 404;
  if (code !== 200) {
    const log = lookup(sh, "/var/log/nginx/error.log");
    if (log?.kind === "file")
      log.text += `${log.text ? "\n" : ""}2026/12/12 10:42:07 [error] 3012#3012: open() "${path}" failed (${code === 403 ? "13: Permission denied" : "2: No such file or directory"}), client: 127.0.0.1, request: "GET ${page} HTTP/1.1"`;
  }
  const head = `HTTP/1.1 ${code} ${STATUS[code]}\nServer: nginx\nContent-Type: text/html`;
  const body = code === 200 && found.entry?.kind === "file" ? found.entry.text : `<h1>${code} ${STATUS[code]}</h1>`;
  return { out: flags.includes("I") ? head : flags.includes("i") ? `${head}\n\n${body}` : body };
};

// ---- sha256sum and diff: has a file changed, and where? ----

const sumOf = (entry: Entry) => (entry.kind === "file" ? sha256(entry.text + (entry.text ? "\n" : "")) : "");

const sha256sum: Command = ({ sh, args, who }) => {
  const checking = args.some((arg) => arg === "-c" || arg === "--check");
  const paths = args.filter((arg) => !arg.startsWith("-"));
  if (!paths.length) return { err: "sha256sum: name a file, for example: sha256sum notes.txt", code: 1 };
  const out: string[] = [];
  const show: Line[] = [];
  const errors: string[] = [];
  let failed = 0;
  const read = (path: string) => {
    const found = reach(sh, who, resolve(sh, path));
    const why = !found.entry ? REASON[found.why!] : found.entry.kind === "dir" ? "Is a directory" : !can(sh, who, found.entry, "r") ? REASON.denied : "";
    if (why) errors.push(`sha256sum: ${path}: ${why}`);
    return why ? undefined : found.entry;
  };
  for (const path of paths) {
    const entry = read(path);
    if (!entry || entry.kind !== "file") continue;
    if (!checking) {
      out.push(`${sumOf(entry)}  ${path}`);
      continue;
    }
    const wanted = entry.text.split("\n").flatMap((row) => /^([0-9a-f]{64}) [ *](.+)$/.exec(row) ?? []);
    if (!wanted.length) errors.push(`sha256sum: ${path}: no properly formatted checksum lines found`);
    for (let i = 0; i < wanted.length; i += 3) {
      const target = read(wanted[i + 2]);
      const ok = !!target && sumOf(target) === wanted[i + 1];
      if (!ok) failed++;
      const word = target ? (ok ? "OK" : "FAILED") : "FAILED open or read";
      out.push(`${wanted[i + 2]}: ${word}`);
      show.push([{ text: `${wanted[i + 2]}: ` }, { text: word, tone: ok ? "ok" : "err" }]);
    }
  }
  if (failed) errors.push(`sha256sum: WARNING: ${failed} computed checksum${failed > 1 ? "s" : ""} did NOT match`);
  return { out: out.join("\n"), ...(checking && show.length ? { show } : {}), err: errors.join("\n"), code: errors.length ? 1 : 0 };
};

// The classic diff: "3a4" means that after line 3, line 4 of the second file was added.
const diff: Command = ({ sh, args, who }) => {
  const paths = args.filter((arg) => !arg.startsWith("-"));
  if (paths.length !== 2) return { err: "diff: name two files to compare, for example: diff old.txt new.txt", code: 2 };
  const texts: string[][] = [];
  for (const path of paths) {
    const found = reach(sh, who, resolve(sh, path));
    if (!found.entry) return { err: `diff: ${path}: ${REASON[found.why!]}`, code: 2 };
    if (found.entry.kind === "dir") return { err: `diff: ${path}: Is a directory`, code: 2 };
    if (!can(sh, who, found.entry, "r")) return { err: `diff: ${path}: Permission denied`, code: 2 };
    texts.push(found.entry.text === "" ? [] : found.entry.text.split("\n"));
  }
  const [a, b] = texts;
  // same[i][j]: the longest run of lines that a from i and b from j have in common, in order.
  const same = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) same[i][j] = a[i] === b[j] ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
  const out: string[] = [];
  const span = (from: number, to: number) => (to - from > 1 ? `${from + 1},${to}` : String(from + 1));
  for (let i = 0, j = 0; i < a.length || j < b.length;) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    const [i0, j0] = [i, j];
    while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && a[i] === b[j]))
      if (j >= b.length || (i < a.length && same[i + 1][j] >= same[i][j + 1])) i++;
      else j++;
    const kind = i === i0 ? "a" : j === j0 ? "d" : "c";
    out.push(`${kind === "a" ? i0 : span(i0, i)}${kind}${kind === "d" ? j0 : span(j0, j)}`, ...a.slice(i0, i).map((row) => `< ${row}`), ...(kind === "c" ? ["---"] : []), ...b.slice(j0, j).map((row) => `> ${row}`));
  }
  return { out: out.join("\n"), show: out.map((row) => [{ text: row, tone: row[0] === "<" ? "err" : row[0] === ">" ? "ok" : "dim" }]), code: out.length ? 1 : 0 };
};

export const tools = {
  web: { nginx, curl } as Commands,
  compare: { sha256sum, diff } as Commands,
  firewall: { ufw, ss } as Commands,
  services: { systemctl, journalctl, service: (ctx) => systemctl({ ...ctx, args: [ctx.args[1] ?? "", ctx.args[0] ?? ""].filter(Boolean) }) } as Commands,
  processes: { ps, top, kill, pkill: kill, killall: kill } as Commands,
  packages: { apt, "apt-get": apt, tree: packaged("tree", core.tree), htop: packaged("htop", top), cowsay: packaged("cowsay", cowsay) } as Commands,
  accounts: { passwd, adduser, useradd, groupadd, usermod, userdel, deluser: userdel, groups, id } as Commands,
  ssh: { "ssh-keygen": sshKeygen, "ssh-copy-id": sshCopyId, ssh } as Commands,
  cron: { crontab } as Commands,
  archives: { tar } as Commands,
};

export { human };
