// A small Unix shell that runs in the page: a file tree held in memory, the everyday
// commands, pipes, redirection and permissions. There is no React in this file, so it
// can be tested with plain Node. Nothing here touches the real computer.

import { manual, notIncluded } from "./manual.ts";

// size: how big the file claims to be, for the big ones (a 9 GB log cannot be held in a page). Otherwise the length of its text.
// archive: what a .tar.gz file holds, so that tar can list it and unpack it again.
export type FileEntry = { kind: "file"; text: string; mode: number; owner: string; group: string; when: string; size?: number; archive?: Record<string, Entry> };
export type DirEntry = { kind: "dir"; items: Record<string, Entry>; mode: number; owner: string; group: string; when: string };
export type Entry = FileEntry | DirEntry;

export type Shell = {
  root: DirEntry;
  cwd: string;
  user: string;
  groups: string[];
  host: string;
  home: string;
  env: Record<string, string>;
  history: string[];
  cols: number; // how many characters fit on one line of the screen
  asked: boolean; // sudo asks for the password once, then remembers for a while
  zero?: string; // $0: the name the running script was started by
  aliases: Record<string, string>; // short names for longer commands, from alias or ~/.bashrc
  funcs: Record<string, string>; // functions defined in a script or at the prompt: name to body
  status: number; // the exit status of the last command, which $? prints
  params: string[]; // $1, $2 and so on, inside a script or a function
  flags: string; // set -e, -u and -o pipefail switch these on: "e", "u" and "p"
  // Whatever a scenario's own commands need to remember. Plain data only: it is copied on every command.
  state: Record<string, unknown>;
};

export type Tone = "err" | "dir" | "exec" | "dim" | "ok" | "hit";
export type Seg = { text: string; tone?: Tone };
export type Line = Seg[];

export type Ctx = {
  sh: Shell; // a private copy: a command may change it freely
  name: string;
  args: string[];
  stdin: string | null;
  who: string; // "root" under sudo, otherwise the user
};
export type Output = {
  out?: string; // standard output as plain text: what the next command in a pipe receives
  err?: string; // standard error: always goes to the screen
  code?: number; // exit status. Defaults to 1 when there is an error and no output, otherwise 0.
  show?: Line[]; // how to draw `out` when it lands on the screen and not in a pipe
  clear?: boolean;
};
export type Command = (ctx: Ctx) => Output;
export type Commands = Record<string, Command>;

// Looks up a name that the learner typed. Only the table's own entries count, so that a word
// every object answers to, such as "constructor", is not mistaken for a command or a variable.
export const entryOf = <T>(table: Record<string, T>, name: string): T | undefined => (Object.hasOwn(table, name) ? table[name] : undefined);
// The matching way to store under a typed name: a real entry even for a name such as "__proto__".
const put = <T>(table: Record<string, T>, name: string, value: T) => void Object.defineProperty(table, name, { value, writable: true, enumerable: true, configurable: true });

export type Stage = { name: string; args: string[]; sudo: boolean };
export type Result = {
  shell: Shell;
  lines: Line[];
  clear: boolean;
  ok: boolean;
  stages: Stage[]; // every command that ran, for checking what the learner did
  stdout: string; // what the last command printed
};

// ---- Building a file tree ----

const WHEN = "Dec 10 09:12";
export const file = (text = "", mode = 0o644, owner = "root", group = owner): FileEntry => ({ kind: "file", text, mode, owner, group, when: WHEN });
export const dir = (items: Record<string, Entry> = {}, mode = 0o755, owner = "root"): DirEntry => ({ kind: "dir", items, mode, owner, group: owner, when: WHEN });

// Hands a whole subtree to one user.
export function own<T extends Entry>(entry: T, owner: string): T {
  entry.owner = owner;
  entry.group = owner;
  if (entry.kind === "dir") for (const child of Object.values(entry.items)) own(child, owner);
  return entry;
}

export function createShell(root: DirEntry, options: { user?: string; host?: string; cwd?: string; groups?: string[]; state?: Record<string, unknown> } = {}): Shell {
  const user = options.user ?? "sam";
  const home = `/home/${user}`;
  const shell: Shell = {
    root,
    cwd: options.cwd ?? home,
    user,
    groups: [user, ...(options.groups ?? ["sudo"])],
    host: options.host ?? "netlab",
    home,
    env: { HOME: home, USER: user, SHELL: "/bin/bash" },
    history: [],
    cols: 58,
    asked: false,
    aliases: {},
    funcs: {},
    status: 0,
    params: [],
    flags: "",
    state: options.state ?? {},
  };
  shell.env.PATH = `${home}/bin:/usr/local/bin:/usr/bin:/bin`;
  readAliases(shell, textOf(shell, `${home}/.bashrc`) ?? "");
  return shell;
}

// Picks up lines such as alias ll='ls -l', the way bash does when it reads ~/.bashrc.
function readAliases(sh: Shell, text: string) {
  for (const line of linesOf(text)) {
    const found = /^\s*alias\s+([A-Za-z0-9_.-]+)=(?:'([^']*)'|"([^"]*)"|(\S+))\s*$/.exec(line);
    if (found) put(sh.aliases, found[1], found[2] ?? found[3] ?? found[4]);
  }
}

// ---- Paths and permissions ----

export function resolve(sh: Shell, path: string): string {
  const out: string[] = [];
  for (const part of (path.startsWith("/") ? path : `${sh.cwd}/${path}`).split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return "/" + out.join("/");
}

export function lookup(sh: Shell, abs: string): Entry | undefined {
  let node: Entry = sh.root;
  for (const part of abs.split("/").filter(Boolean)) {
    if (node.kind !== "dir") return undefined;
    const next: Entry | undefined = entryOf(node.items, part);
    if (!next) return undefined;
    node = next;
  }
  return node;
}

// Helpers for checking what a learner has done.
export const exists = (sh: Shell, path: string) => lookup(sh, resolve(sh, path)) !== undefined;
export const isDir = (sh: Shell, path: string) => lookup(sh, resolve(sh, path))?.kind === "dir";
export const textOf = (sh: Shell, path: string) => {
  const entry = lookup(sh, resolve(sh, path));
  return entry?.kind === "file" ? entry.text : undefined;
};
export const modeOf = (sh: Shell, path: string) => lookup(sh, resolve(sh, path))?.mode;

const BIT = { r: 4, w: 2, x: 1 };
function can(sh: Shell, who: string, entry: Entry, what: keyof typeof BIT): boolean {
  if (who === "root") return true;
  const shift = entry.owner === who ? 6 : sh.groups.includes(entry.group) ? 3 : 0;
  return ((entry.mode >> shift) & BIT[what]) !== 0;
}

type Why = "missing" | "denied" | "notdir";
const REASON: Record<Why, string> = { missing: "No such file or directory", denied: "Permission denied", notdir: "Not a directory" };

// Walks to a path the way the system does: every directory on the way must let you through.
function reach(sh: Shell, who: string, abs: string): { entry?: Entry; why?: Why } {
  let node: Entry = sh.root;
  for (const part of abs.split("/").filter(Boolean)) {
    if (node.kind !== "dir") return { why: "notdir" };
    if (!can(sh, who, node, "x")) return { why: "denied" };
    const next: Entry | undefined = entryOf(node.items, part);
    if (!next) return { why: "missing" };
    node = next;
  }
  return { entry: node };
}

const baseName = (path: string) => path.split("/").filter(Boolean).pop() ?? "/";
const parentPath = (abs: string) => abs.slice(0, abs.lastIndexOf("/")) || "/";
const linesOf = (text: string) => (text === "" ? [] : text.split("\n"));
const pad = (value: string | number, width: number) => String(value).padStart(width);

// How many bytes a file takes. Directories count as one 4 KB block, as ls shows them.
export const sizeOf = (entry: Entry): number => (entry.kind === "dir" ? 4096 : (entry.size ?? entry.text.length + (entry.text ? 1 : 0)));

// 1536 becomes 1.5K and 9663676416 becomes 9.0G, the way -h prints sizes.
export function human(bytes: number): string {
  const units = ["", "K", "M", "G", "T"];
  let n = bytes;
  let unit = 0;
  while (n >= 1024 && unit < units.length - 1) {
    n /= 1024;
    unit++;
  }
  if (!unit) return String(bytes);
  return `${n < 10 ? (Math.ceil(n * 10) / 10).toFixed(1) : Math.ceil(n)}${units[unit]}`;
}

// Reads 100M, 2G or 512k into bytes.
const bytesOf = (text: string) => {
  const found = /^(\d+(?:\.\d+)?)([ckKMGT]?)$/.exec(text);
  if (!found) return NaN;
  const power = { "": 0, c: 0, k: 1, K: 1, M: 2, G: 3, T: 4 }[found[2]]!;
  return parseFloat(found[1]) * 1024 ** power * (found[2] === "" ? 512 : 1);
};

export function modeText(entry: Entry): string {
  let bits = "";
  for (let i = 8; i >= 0; i--) bits += entry.mode & (1 << i) ? "rwx"[(8 - i) % 3] : "-";
  // The set-user-ID bit (4000): run this program as its owner. It takes the place of the owner's x.
  if (entry.mode & 0o4000) bits = `${bits.slice(0, 2)}${entry.mode & 0o100 ? "s" : "S"}${bits.slice(3)}`;
  return (entry.kind === "dir" ? "d" : "-") + bits;
}

function stamp(): string {
  const now = new Date();
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][now.getMonth()];
  return `${month} ${pad(now.getDate(), 2)} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

// The directory a new entry would go into, checked for write access.
function slot(sh: Shell, who: string, abs: string): { parent?: DirEntry; name: string; why?: Why } {
  const name = baseName(abs);
  const found = reach(sh, who, parentPath(abs));
  if (!found.entry) return { name, why: found.why };
  if (found.entry.kind !== "dir") return { name, why: "notdir" };
  if (!can(sh, who, found.entry, "w") || !can(sh, who, found.entry, "x")) return { name, why: "denied" };
  return { parent: found.entry, name };
}

// Splits "-la" style options from the other arguments. Letters in `valued` take a value: -n 5 or -n5.
function options(args: string[], valued = ""): { flags: string; values: Record<string, string>; rest: string[] } {
  let flags = "";
  const values: Record<string, string> = {};
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--") {
      rest.push(...args.slice(i + 1));
      break;
    }
    if (arg.length < 2 || arg[0] !== "-" || arg.startsWith("--")) {
      rest.push(arg);
      continue;
    }
    for (let c = 1; c < arg.length; c++) {
      const letter = arg[c];
      if (valued.includes(letter)) {
        values[letter] = arg.slice(c + 1) || args[++i] || "";
        break;
      }
      flags += letter;
    }
  }
  return { flags, values, rest };
}

// What a command reads: the files it was given, or whatever was piped in.
function inputs(ctx: Ctx, paths: string[]): { texts: [name: string, text: string][]; errors: string[] } {
  const texts: [string, string][] = [];
  const errors: string[] = [];
  if (!paths.length) {
    if (ctx.stdin !== null) texts.push(["", ctx.stdin]);
    return { texts, errors };
  }
  for (const path of paths) {
    const found = reach(ctx.sh, ctx.who, resolve(ctx.sh, path));
    if (!found.entry) errors.push(`${ctx.name}: ${path}: ${REASON[found.why!]}`);
    else if (found.entry.kind === "dir") errors.push(`${ctx.name}: ${path}: Is a directory`);
    else if (!can(ctx.sh, ctx.who, found.entry, "r")) errors.push(`${ctx.name}: ${path}: Permission denied`);
    else texts.push([path, found.entry.text]);
  }
  return { texts, errors };
}

const joined = (errors: string[]) => (errors.length ? errors.join("\n") : undefined);
const needsInput = (name: string, example: string): Output => ({ err: `${name}: give it something to read, for example: ${example}`, code: 1 });

function toRegex(pattern: string, flags: string): RegExp {
  try {
    return new RegExp(pattern, flags);
  } catch {
    return new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags);
  }
}

// Plain grep treats + ? | ( ) { } as ordinary characters unless a backslash comes first. grep -E flips that.
function grepSource(pattern: string, flags: string): string {
  if (flags.includes("F")) return pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (flags.includes("E")) return pattern;
  let out = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    const close = c === "[" ? pattern.indexOf("]", i + 2) : -1;
    if (close > 0) {
      out += pattern.slice(i, close + 1); // a [set] passes through untouched
      i = close;
    } else if (c === "\\" && i + 1 < pattern.length) {
      const next = pattern[++i];
      out += "+?|(){}".includes(next) ? next : `\\${next}`;
    } else out += "+?|(){}".includes(c) ? `\\${c}` : c;
  }
  return out;
}

// * is any run of characters, ? is one character, [abc] is one of those and [!abc] is anything else.
function globToRegex(pattern: string, flags = ""): RegExp {
  let source = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    const close = c === "[" ? pattern.indexOf("]", i + 2) : -1;
    if (close > 0) {
      const inside = pattern.slice(i + 1, close);
      source += `[${inside.replace(/^!/, "^").replace(/\\/g, "\\\\")}]`;
      i = close;
    } else if (c === "*") source += ".*";
    else if (c === "?") source += ".";
    else source += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${source}$`, flags);
}

const sorted = (names: string[]) => [...names].sort((a, b) => a.replace(/^\./, "").toLowerCase().localeCompare(b.replace(/^\./, "").toLowerCase(), "en") || a.localeCompare(b, "en"));

const isScript = (entry: Entry) => entry.kind === "file" && (entry.mode & 0o111) !== 0;
const toneOf = (entry: Entry): Tone | undefined => (entry.kind === "dir" ? "dir" : isScript(entry) ? "exec" : undefined);

function copyOf(entry: Entry, owner: string): Entry {
  const copy = structuredClone(entry);
  const claim = (e: Entry) => {
    e.owner = owner;
    e.group = owner;
    e.when = stamp();
    if (e.kind === "dir") Object.values(e.items).forEach(claim);
  };
  claim(copy);
  return copy;
}

// ---- The commands ----

export const core: Commands = {
  pwd: ({ sh }) => ({ out: sh.cwd }),

  whoami: ({ who }) => ({ out: who }),

  hostname: ({ sh }) => ({ out: sh.host }),

  id: ({ sh, who }) => {
    const number: Record<string, number> = { adm: 4, sudo: 27, "www-data": 33 };
    const groups = sh.groups.map((group) => `${group === sh.user ? 1000 : (number[group] ?? 1001)}(${group})`).join(",");
    return { out: who === "root" ? "uid=0(root) gid=0(root) groups=0(root)" : `uid=1000(${sh.user}) gid=1000(${sh.user}) groups=${groups}` };
  },

  date: ({ args }) => {
    const now = new Date();
    const format = args.find((a) => a.startsWith("+"));
    if (!format) return { out: now.toString().replace(/ \(.*\)$/, "") };
    const two = (n: number) => String(n).padStart(2, "0");
    const parts: Record<string, string> = { Y: String(now.getFullYear()), m: two(now.getMonth() + 1), d: two(now.getDate()), H: two(now.getHours()), M: two(now.getMinutes()), S: two(now.getSeconds()), "%": "%" };
    parts.F = `${parts.Y}-${parts.m}-${parts.d}`;
    parts.T = `${parts.H}:${parts.M}:${parts.S}`;
    return { out: format.slice(1).replace(/%(.)/g, (all, letter: string) => entryOf(parts, letter) ?? all) };
  },

  uname: ({ sh, args }) => ({ out: args.includes("-a") ? `Linux ${sh.host} 6.8.0-generic #1 SMP x86_64 GNU/Linux` : "Linux" }),

  uptime: () => ({ out: " 10:42:07 up 12 days,  3:18,  1 user,  load average: 0.08, 0.03, 0.01" }),

  // The disk holds 40G. The system itself takes 12G; files made big on purpose add to that.
  df: ({ sh, args }) => {
    const G = 1024 ** 3;
    const big = (entry: Entry): number => (entry.kind === "dir" ? Object.values(entry.items).reduce((sum, child) => sum + big(child), 0) : (entry.size ?? 0));
    const size = 40 * G;
    const used = Math.min(size - 2 * G, 12 * G + big(sh.root));
    const avail = size - 2 * G - used;
    const show = (n: number) => (args.some((a) => /^-\w*h/.test(a)) ? human(n) : String(Math.ceil(n / 1024)));
    const row = (name: string, a: number, b: number, c: number, mount: string) => `${name.padEnd(14)} ${pad(show(a), 6)} ${pad(show(b), 6)} ${pad(show(c), 6)} ${pad(Math.ceil((b / (b + c || 1)) * 100) + "%", 4)} ${mount}`;
    const paths = args.filter((a) => !a.startsWith("-"));
    const rows = [row("/dev/sda1", size, used, avail, "/"), ...(paths.length ? [] : [row("tmpfs", 2 * G, 0, 2 * G, "/dev/shm")])];
    return { out: [`Filesystem     ${args.some((a) => /^-\w*h/.test(a)) ? "  Size" : "1K-blocks"}   Used  Avail Use% Mounted on`, ...rows].join("\n") };
  },

  free: () => ({
    out: ["               total        used        free      shared  buff/cache   available", "Mem:           3.8Gi       1.1Gi       1.9Gi        12Mi       0.8Gi       2.5Gi", "Swap:          2.0Gi          0B       2.0Gi"].join("\n"),
  }),

  ps: ({ sh, args }) => {
    const all = args.some((a) => /^-?[aeuxf]+$/.test(a));
    const rows = all
      ? ["USER         PID %CPU %MEM COMMAND", "root           1  0.0  0.3 /sbin/init", "root         612  0.0  0.2 /usr/sbin/sshd", `${sh.user.padEnd(8)}    1480  0.0  0.1 -bash`, `${sh.user.padEnd(8)}    1522  0.0  0.1 ps ${args.join(" ")}`]
      : ["    PID TTY          TIME CMD", "   1480 pts/0    00:00:00 bash", "   1522 pts/0    00:00:00 ps"];
    return { out: rows.join("\n") };
  },

  clear: () => ({ clear: true }),

  history: ({ sh }) => ({ out: sh.history.map((line, i) => `${pad(i + 1, 5)}  ${line}`).join("\n") }),

  exit: () => ({ show: [[{ text: "There is nowhere to exit to: this terminal lives in the page. On a real server, exit ends your session.", tone: "dim" }]] }),

  env: ({ sh }) => ({ out: Object.entries({ ...sh.env, PWD: sh.cwd }).map(([name, value]) => `${name}=${value}`).join("\n") }),

  export: ({ sh, args }) => {
    for (const arg of args) {
      const pair = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(arg);
      if (pair) sh.env[pair[1]] = pair[2];
    }
    return {};
  },

  echo: ({ args }) => {
    const out = (args[0] === "-n" ? args.slice(1) : args).join(" ");
    return out ? { out } : { out, show: [[{ text: "" }]] }; // echo on its own prints an empty line
  },

  which: ({ sh, args, who }) => {
    const found = args.map((name) => (entryOf(core, name) && !BUILTIN.includes(name) ? `/usr/bin/${name}` : findOnPath(sh, who, name))).filter((path): path is string => !!path);
    return { out: found.join("\n"), code: found.length === args.length && args.length ? 0 : 1 };
  },

  man: ({ args }) => {
    if (!args.length) return { err: "What manual page do you want? For example: man ls", code: 1 };
    const page = entryOf(manual, args[0]);
    return page ? { out: page.join("\n") } : { err: `No manual entry for ${args[0]}`, code: 1 };
  },

  help: () => ({
    out: [
      "Commands in this practice terminal:",
      "",
      "  Look around    pwd  ls  cd  tree  find",
      "  Read           cat  head  tail  less  grep  wc  sort  uniq  cut",
      "  Change         mkdir  touch  cp  mv  rm  rmdir  echo",
      "  Permissions    chmod  chown  sudo  whoami  id",
      "  Text tools     sed  awk  du  truncate  basename  dirname",
      "  The machine    hostname  uname  date  uptime  df  free  ps",
      "  The terminal   clear  history  alias  type  which  env  export  source  man  help",
      "  Scripts        test  [  seq  printf  sleep  set  true  false",
      "",
      "Join commands with |   Save output with > or >>   Run a script with ./name",
      "Learn about one command with man, for example: man ls",
    ].join("\n"),
  }),

  cd: ({ sh, args, who }) => {
    const target = args[0] === "-" ? (sh.env.OLDPWD ?? sh.cwd) : (args[0] ?? sh.home);
    const abs = resolve(sh, target);
    const found = reach(sh, who, abs);
    if (!found.entry) return { err: `bash: cd: ${target}: ${REASON[found.why!]}` };
    if (found.entry.kind !== "dir") return { err: `bash: cd: ${target}: Not a directory` };
    if (!can(sh, who, found.entry, "x")) return { err: `bash: cd: ${target}: Permission denied` };
    sh.env.OLDPWD = sh.cwd;
    sh.cwd = abs;
    return args[0] === "-" ? { out: abs } : {};
  },

  ls: ({ sh, args, who }) => {
    const { flags, rest } = options(args);
    const long = flags.includes("l");
    const all = flags.includes("a");
    const errors: string[] = [];
    const plain: string[] = [];
    const show: Line[] = [];

    const row = (name: string, entry: Entry, width: number): Line => {
      const links = entry.kind === "dir" ? 2 + Object.values(entry.items).filter((e) => e.kind === "dir").length : 1;
      return [{ text: `${modeText(entry)} ${links} ${entry.owner} ${entry.group} ${pad(sizeText(entry), width)} ${entry.when} ` }, { text: name, tone: toneOf(entry) }];
    };
    const sizeText = (entry: Entry) => (flags.includes("h") ? human(sizeOf(entry)) : String(sizeOf(entry)));
    const list = (entries: [string, Entry][], total: boolean) => {
      if (long) {
        const width = Math.max(1, ...entries.map(([, e]) => sizeText(e).length));
        const rows: Line[] = total ? [[{ text: `total ${entries.reduce((n, [, e]) => n + (e.kind === "dir" || e.text ? 4 : 0), 0)}` }]] : [];
        for (const [name, entry] of entries) rows.push(row(name, entry, width));
        show.push(...rows);
        plain.push(...rows.map((line) => line.map((s) => s.text).join("")));
        return;
      }
      plain.push(...entries.map(([name]) => name));
      // Names side by side, wrapped so a line stays readable on a narrow screen.
      let line: Line = [];
      let used = 0;
      for (const [name, entry] of entries) {
        if (used && used + name.length > sh.cols) {
          show.push(line);
          line = [];
          used = 0;
        }
        if (used) line.push({ text: "  " });
        line.push({ text: name, tone: toneOf(entry) });
        used += name.length + 2;
      }
      if (line.length) show.push(line);
    };

    const targets = rest.length ? rest : ["."];
    const loose: [string, Entry][] = [];
    const dirs: [string, DirEntry][] = [];
    for (const target of targets) {
      const found = reach(sh, who, resolve(sh, target));
      if (!found.entry) errors.push(`ls: cannot access '${target}': ${REASON[found.why!]}`);
      else if (found.entry.kind === "dir" && !flags.includes("d")) dirs.push([target, found.entry]);
      else loose.push([target, found.entry]);
    }
    if (loose.length) list(loose, false);
    for (const [target, entry] of dirs) {
      if (!can(sh, who, entry, "r")) {
        errors.push(`ls: cannot open directory '${target}': Permission denied`);
        continue;
      }
      if (targets.length > 1) {
        if (show.length) show.push([{ text: "" }]);
        show.push([{ text: `${target}:` }]);
        plain.push(`${target}:`);
      }
      const names = sorted(Object.keys(entry.items)).filter((name) => all || !name.startsWith("."));
      const entries: [string, Entry][] = names.map((name) => [name, entry.items[name]]);
      if (all) entries.unshift([".", entry], ["..", (lookup(sh, parentPath(resolve(sh, target))) as DirEntry | undefined) ?? entry]);
      list(entries, true);
    }
    return { out: plain.join("\n"), show, err: joined(errors), code: errors.length ? 2 : 0 };
  },

  tree: ({ sh, args, who }) => {
    const { flags, rest } = options(args);
    const start = rest[0] ?? ".";
    const found = reach(sh, who, resolve(sh, start));
    if (!found.entry) return { err: `tree: ${start}: ${REASON[found.why!]}` };
    if (found.entry.kind !== "dir") return { out: start };
    const show: Line[] = [[{ text: start, tone: "dir" }]];
    let dirs = 0;
    let files = 0;
    const walk = (node: DirEntry, indent: string) => {
      const names = sorted(Object.keys(node.items)).filter((name) => flags.includes("a") || !name.startsWith("."));
      names.forEach((name, i) => {
        const entry = node.items[name];
        const last = i === names.length - 1;
        show.push([{ text: indent + (last ? "└── " : "├── ") }, { text: name, tone: toneOf(entry) }]);
        if (entry.kind === "dir") {
          dirs++;
          if (can(sh, who, entry, "r")) walk(entry, indent + (last ? "    " : "│   "));
        } else files++;
      });
    };
    walk(found.entry, "");
    show.push([{ text: "" }], [{ text: `${dirs} director${dirs === 1 ? "y" : "ies"}, ${files} file${files === 1 ? "" : "s"}` }]);
    return { out: show.map((line) => line.map((s) => s.text).join("")).join("\n"), show };
  },

  cat: (ctx) => {
    const { flags, rest } = options(ctx.args);
    const { texts, errors } = inputs(ctx, rest);
    if (!rest.length && ctx.stdin === null) return needsInput("cat", "cat notes.txt");
    let lines = texts.flatMap(([, text]) => linesOf(text));
    if (flags.includes("n")) lines = lines.map((line, i) => `${pad(i + 1, 6)}  ${line}`);
    return { out: lines.join("\n"), err: joined(errors), code: errors.length ? 1 : 0 };
  },

  less: (ctx) => {
    const res = core.cat(ctx);
    if (!res.out) return res;
    return { ...res, show: [...linesOf(res.out).map((text) => [{ text }]), [{ text: `(${ctx.name} shows one screen at a time on a real system: Space for the next screen, q to leave)`, tone: "dim" as const }]] };
  },

  head: (ctx) => slice(ctx, (lines, n) => lines.slice(0, n)),

  tail: (ctx) => slice(ctx, (lines, n) => (n ? lines.slice(-n) : [])),

  wc: (ctx) => {
    const { flags, rest } = options(ctx.args);
    const { texts, errors } = inputs(ctx, rest);
    if (!rest.length && ctx.stdin === null) return needsInput("wc", "wc -l notes.txt");
    const want = flags.replace(/[^lwc]/g, "") || "lwc";
    const rows = texts.map(([name, text]) => {
      const counts = { l: linesOf(text).length, w: text.split(/\s+/).filter(Boolean).length, c: text.length + (text ? 1 : 0) };
      return { numbers: ["l", "w", "c"].filter((k) => want.includes(k)).map((k) => counts[k as "l"]), name };
    });
    if (rows.length > 1) rows.push({ numbers: rows[0].numbers.map((_, i) => rows.reduce((sum, r) => sum + r.numbers[i], 0)), name: "total" });
    const width = rows.length === 1 && rows[0].numbers.length === 1 ? 1 : Math.max(...rows.flatMap((r) => r.numbers.map((n) => String(n).length)), 1);
    return { out: rows.map((r) => `${r.numbers.map((n) => pad(n, width)).join(" ")}${r.name ? " " + r.name : ""}`).join("\n"), err: joined(errors), code: errors.length ? 1 : 0 };
  },

  sort: (ctx) => {
    const { flags, values, rest } = options(ctx.args, "kt");
    const { texts, errors } = inputs(ctx, rest);
    if (!rest.length && ctx.stdin === null) return needsInput("sort", "sort names.txt");
    let lines = texts.flatMap(([, text]) => linesOf(text));
    // -k 2 sorts on the second field. Fields are split by -t, or by runs of spaces.
    const field = parseInt(values.k ?? "", 10);
    const key = (line: string) => (field ? ((values.t ? line.split(values.t) : line.trim().split(/\s+/))[field - 1] ?? "") : line);
    const number = (text: string) => {
      const lead = /^\s*(-?\d+(?:\.\d+)?)([KMGT]?)/.exec(text);
      return lead ? parseFloat(lead[1]) * (flags.includes("h") ? 1024 ** " KMGT".indexOf(lead[2] || " ") : 1) : 0;
    };
    const byNumber = flags.includes("n") || flags.includes("h");
    lines.sort((a, b) => (byNumber ? number(key(a)) - number(key(b)) : key(a).localeCompare(key(b), "en")) || a.localeCompare(b, "en"));
    if (flags.includes("r")) lines.reverse();
    if (flags.includes("u")) lines = lines.filter((line, i) => line !== lines[i - 1]);
    return { out: lines.join("\n"), err: joined(errors), code: errors.length ? 2 : 0 };
  },

  uniq: (ctx) => {
    const { flags, rest } = options(ctx.args);
    const { texts, errors } = inputs(ctx, rest);
    if (!rest.length && ctx.stdin === null) return needsInput("uniq", "sort names.txt | uniq");
    const groups: [string, number][] = [];
    for (const line of texts.flatMap(([, text]) => linesOf(text))) {
      const last = groups[groups.length - 1];
      if (last && last[0] === line) last[1]++;
      else groups.push([line, 1]);
    }
    const kept = flags.includes("d") ? groups.filter(([, n]) => n > 1) : groups;
    return { out: kept.map(([line, n]) => (flags.includes("c") ? `${pad(n, 7)} ${line}` : line)).join("\n"), err: joined(errors), code: errors.length ? 1 : 0 };
  },

  cut: (ctx) => {
    const { values, rest } = options(ctx.args, "df");
    if (!values.f) return { err: "cut: say which fields you want, for example: cut -d \" \" -f 1", code: 1 };
    const { texts, errors } = inputs(ctx, rest);
    if (!rest.length && ctx.stdin === null) return needsInput("cut", "cut -d \" \" -f 1 names.txt");
    const delimiter = values.d ?? "\t";
    const wanted = (index: number) =>
      values.f.split(",").some((range) => {
        const [from, to] = range.includes("-") ? range.split("-") : [range, range];
        return index >= (from ? +from : 1) && index <= (to ? +to : Infinity);
      });
    const out = texts.flatMap(([, text]) => linesOf(text)).map((line) => (line.includes(delimiter) ? line.split(delimiter).filter((_, i) => wanted(i + 1)).join(delimiter) : line));
    return { out: out.join("\n"), err: joined(errors), code: errors.length ? 1 : 0 };
  },

  grep: (ctx) => {
    const { sh, who, stdin } = ctx;
    const { flags, rest } = options(ctx.args);
    const [pattern, ...paths] = rest;
    if (pattern === undefined) return { err: "Usage: grep [-i] [-v] [-c] [-n] [-o] [-r] [-E] PATTERN [FILE]...   for example: grep error app.log", code: 2 };
    if (!paths.length && stdin === null && !flags.includes("r")) return needsInput("grep", `grep ${pattern} notes.txt`);
    const source = flags.includes("w") ? `\\b(?:${grepSource(pattern, flags)})\\b` : grepSource(pattern, flags);
    const test = toRegex(source, flags.includes("i") ? "i" : "");
    const each = toRegex(source, flags.includes("i") ? "gi" : "g");
    const errors: string[] = [];
    const sources: [string, string][] = [];
    const add = (label: string, abs: string) => {
      const found = reach(sh, who, abs);
      if (!found.entry) errors.push(`grep: ${label}: ${REASON[found.why!]}`);
      else if (found.entry.kind === "file") {
        if (can(sh, who, found.entry, "r")) sources.push([label, found.entry.text]);
        else errors.push(`grep: ${label}: Permission denied`);
      } else if (!flags.includes("r")) errors.push(`grep: ${label}: Is a directory`);
      else if (!can(sh, who, found.entry, "r")) errors.push(`grep: ${label}: Permission denied`);
      else for (const name of sorted(Object.keys(found.entry.items))) add(`${label.replace(/\/$/, "")}/${name}`, `${abs === "/" ? "" : abs}/${name}`);
    };
    if (paths.length) for (const path of paths) add(path, resolve(sh, path));
    else if (flags.includes("r")) add(".", sh.cwd);
    else sources.push(["", stdin ?? ""]);

    const named = sources.length > 1 || flags.includes("r");
    const plain: string[] = [];
    const show: Line[] = [];
    let hits = 0;
    for (const [label, text] of sources) {
      const prefix = named ? `${label}:` : "";
      let count = 0;
      linesOf(text).forEach((line, i) => {
        if (test.test(line) === flags.includes("v")) return;
        count++;
        if (flags.includes("c") || flags.includes("l")) return;
        const lead = prefix + (flags.includes("n") ? `${i + 1}:` : "");
        const matches = flags.includes("v") ? [] : [...line.matchAll(each)].filter((m) => m[0]);
        if (flags.includes("o")) {
          for (const m of matches) {
            plain.push(lead + m[0]);
            show.push(lead ? [{ text: lead, tone: "dim" }, { text: m[0], tone: "hit" }] : [{ text: m[0], tone: "hit" }]);
          }
          return;
        }
        plain.push(lead + line);
        const segments: Line = lead ? [{ text: lead, tone: "dim" }] : [];
        let at = 0;
        for (const m of matches) {
          if (m.index > at) segments.push({ text: line.slice(at, m.index) });
          segments.push({ text: m[0], tone: "hit" });
          at = m.index + m[0].length;
        }
        if (at < line.length || !segments.length) segments.push({ text: line.slice(at) });
        show.push(segments);
      });
      hits += count;
      if (flags.includes("l")) {
        if (count) {
          plain.push(label);
          show.push([{ text: label }]);
        }
      } else if (flags.includes("c")) {
        plain.push(prefix + count);
        show.push([{ text: prefix + count }]);
      }
    }
    if (flags.includes("q")) return { code: hits ? 0 : errors.length ? 2 : 1 }; // -q: say nothing, just succeed or fail
    return { out: plain.join("\n"), show, err: joined(errors), code: errors.length ? 2 : hits ? 0 : 1 };
  },

  find: ({ sh, args, who }) => {
    const starts: string[] = [];
    let name: RegExp | undefined;
    let type: string | undefined;
    let size: ((bytes: number) => boolean) | undefined;
    let perm: ((mode: number) => boolean) | undefined;
    for (let i = 0; i < args.length; i++) {
      if (args[i] === "-name" || args[i] === "-iname") name = globToRegex(args[i + 1] ?? "*", args[i++] === "-iname" ? "i" : "");
      else if (args[i] === "-type") type = args[++i];
      else if (args[i] === "-size") {
        const spec = /^([+-]?)(.+)$/.exec(args[++i] ?? "")!;
        const limit = bytesOf(spec[2]);
        if (Number.isNaN(limit)) return { err: `find: invalid argument \`${args[i] ?? ""}' to \`-size'. For example: -size +100M`, code: 1 };
        size = (bytes) => (spec[1] === "+" ? bytes > limit : spec[1] === "-" ? bytes < limit : Math.abs(bytes - limit) < 1024);
      } else if (args[i] === "-perm") {
        const spec = /^(-?)([0-7]{3,4})$/.exec(args[++i] ?? "");
        if (!spec) return { err: `find: invalid mode '${args[i] ?? ""}'. For example: -perm -4000`, code: 1 };
        const want = parseInt(spec[2], 8);
        perm = (mode) => (spec[1] ? (mode & want) === want : mode === want);
      } else if (args[i].startsWith("-")) return { err: `find: this practice terminal knows -name, -type, -size and -perm, not ${args[i]}`, code: 1 };
      else starts.push(args[i]);
    }
    const out: string[] = [];
    const errors: string[] = [];
    const visit = (label: string, entry: Entry) => {
      if ((!name || name.test(baseName(label))) && (!type || type === (entry.kind === "dir" ? "d" : "f")) && (!size || (entry.kind === "file" && size(sizeOf(entry)))) && (!perm || perm(entry.mode))) out.push(label);
      if (entry.kind !== "dir") return;
      if (!can(sh, who, entry, "r") || !can(sh, who, entry, "x")) {
        errors.push(`find: '${label}': Permission denied`);
        return;
      }
      for (const child of sorted(Object.keys(entry.items))) visit(`${label.replace(/\/$/, "")}/${child}`, entry.items[child]);
    };
    for (const start of starts.length ? starts : ["."]) {
      const found = reach(sh, who, resolve(sh, start));
      if (found.entry) visit(start, found.entry);
      else errors.push(`find: '${start}': ${REASON[found.why!]}`);
    }
    return { out: out.join("\n"), err: joined(errors), code: errors.length ? 1 : 0 };
  },

  file: ({ sh, args, who }) => ({
    out: args
      .map((path) => {
        const found = reach(sh, who, resolve(sh, path));
        if (!found.entry) return `${path}: cannot open (${REASON[found.why!]})`;
        if (found.entry.kind === "dir") return `${path}: directory`;
        if (!found.entry.text) return `${path}: empty`;
        return `${path}: ${found.entry.text.startsWith("#!") ? "shell script, ASCII text executable" : "ASCII text"}`;
      })
      .join("\n"),
  }),

  mkdir: ({ sh, args, who }) => {
    const { flags, rest } = options(args);
    if (!rest.length) return { err: "mkdir: missing operand. Give the new directory a name: mkdir projects", code: 1 };
    const errors: string[] = [];
    for (const path of rest) {
      const abs = resolve(sh, path);
      if (flags.includes("p")) {
        // Make every missing directory on the way down.
        let at = "";
        for (const part of abs.split("/").filter(Boolean)) {
          at += `/${part}`;
          const here = lookup(sh, at);
          if (here?.kind === "dir") continue;
          const place = slot(sh, who, at);
          if (here || !place.parent) {
            errors.push(`mkdir: cannot create directory '${path}': ${here ? "File exists" : REASON[place.why!]}`);
            break;
          }
          put(place.parent.items, place.name, { ...dir({}, 0o755, who), when: stamp() });
        }
        continue;
      }
      const place = slot(sh, who, abs);
      if (lookup(sh, abs)) errors.push(`mkdir: cannot create directory '${path}': File exists`);
      else if (!place.parent) errors.push(`mkdir: cannot create directory '${path}': ${REASON[place.why!]}`);
      else put(place.parent.items, place.name, { ...dir({}, 0o755, who), when: stamp() });
    }
    return { err: joined(errors), code: errors.length ? 1 : 0 };
  },

  rmdir: ({ sh, args, who }) => {
    if (!args.length) return { err: "rmdir: missing operand", code: 1 };
    const errors: string[] = [];
    for (const path of args) {
      const abs = resolve(sh, path);
      const entry = lookup(sh, abs);
      const place = slot(sh, who, abs);
      if (!entry) errors.push(`rmdir: failed to remove '${path}': No such file or directory`);
      else if (entry.kind !== "dir") errors.push(`rmdir: failed to remove '${path}': Not a directory`);
      else if (Object.keys(entry.items).length) errors.push(`rmdir: failed to remove '${path}': Directory not empty`);
      else if (!place.parent) errors.push(`rmdir: failed to remove '${path}': ${REASON[place.why!]}`);
      else delete place.parent.items[place.name];
    }
    return { err: joined(errors), code: errors.length ? 1 : 0 };
  },

  touch: ({ sh, args, who }) => {
    if (!args.length) return { err: "touch: missing file operand. Give the new file a name: touch notes.txt", code: 1 };
    const errors: string[] = [];
    for (const path of args) {
      const abs = resolve(sh, path);
      const entry = lookup(sh, abs);
      if (entry) {
        if (can(sh, who, entry, "w")) entry.when = stamp();
        else errors.push(`touch: cannot touch '${path}': Permission denied`);
        continue;
      }
      const place = slot(sh, who, abs);
      if (!place.parent) errors.push(`touch: cannot touch '${path}': ${REASON[place.why!]}`);
      else put(place.parent.items, place.name, { ...file("", 0o644, who), when: stamp() });
    }
    return { err: joined(errors), code: errors.length ? 1 : 0 };
  },

  rm: ({ sh, args, who }) => {
    const { flags, rest } = options(args);
    const force = flags.includes("f");
    const deep = /[rR]/.test(flags);
    if (!rest.length) return force ? {} : { err: "rm: missing operand", code: 1 };
    const errors: string[] = [];
    for (const path of rest) {
      const abs = resolve(sh, path);
      if (abs === "/") {
        errors.push("rm: it is dangerous to operate recursively on '/'", "rm: use --no-preserve-root to override this failsafe");
        continue;
      }
      const entry = lookup(sh, abs);
      const place = slot(sh, who, abs);
      if (!entry) {
        if (!force) errors.push(`rm: cannot remove '${path}': No such file or directory`);
      } else if (entry.kind === "dir" && !deep) errors.push(`rm: cannot remove '${path}': Is a directory`);
      else if (!place.parent) errors.push(`rm: cannot remove '${path}': ${REASON[place.why!]}`);
      else delete place.parent.items[place.name];
    }
    return { err: joined(errors), code: errors.length ? 1 : 0 };
  },

  cp: (ctx) => transfer(ctx, false),

  mv: (ctx) => transfer(ctx, true),

  chmod: ({ sh, args, who }) => {
    const { flags, rest } = options(
      args.map((a) => (/^-[rwxX]+$/.test(a) ? `a${a}` : a)),
      "",
    );
    const [spec, ...paths] = rest;
    if (!spec || !paths.length) return { err: "chmod: missing operand. For example: chmod +x backup.sh, or chmod 644 notes.txt", code: 1 };
    const change = modeChange(spec);
    if (!change) return { err: `chmod: invalid mode: '${spec}'`, code: 1 };
    const errors: string[] = [];
    const apply = (label: string, entry: Entry) => {
      if (who !== "root" && entry.owner !== who) {
        errors.push(`chmod: changing permissions of '${label}': Operation not permitted`);
        return;
      }
      entry.mode = change(entry.mode, entry.kind === "dir");
      if (flags.includes("R") && entry.kind === "dir") for (const [name, child] of Object.entries(entry.items)) apply(`${label}/${name}`, child);
    };
    for (const path of paths) {
      const found = reach(sh, who, resolve(sh, path));
      if (found.entry) apply(path, found.entry);
      else errors.push(`chmod: cannot access '${path}': ${REASON[found.why!]}`);
    }
    return { err: joined(errors), code: errors.length ? 1 : 0 };
  },

  chown: ({ sh, args, who }) => {
    const { flags, rest } = options(args);
    const [spec, ...paths] = rest;
    if (!spec || !paths.length) return { err: "chown: missing operand. For example: sudo chown sam notes.txt", code: 1 };
    const [owner, group] = spec.split(":");
    const errors: string[] = [];
    const apply = (label: string, entry: Entry) => {
      if (who !== "root") {
        errors.push(`chown: changing ownership of '${label}': Operation not permitted`);
        return;
      }
      if (owner) entry.owner = owner;
      if (group) entry.group = group;
      if (flags.includes("R") && entry.kind === "dir") for (const [name, child] of Object.entries(entry.items)) apply(`${label}/${name}`, child);
    };
    for (const path of paths) {
      const found = reach(sh, who, resolve(sh, path));
      if (found.entry) apply(path, found.entry);
      else errors.push(`chown: cannot access '${path}': ${REASON[found.why!]}`);
    }
    return { err: joined(errors), code: errors.length ? 1 : 0 };
  },
};
core.more = core.less;

// test and [ ]: true or false, given as the exit status. The heart of every if.
function check({ sh, args, who }: Ctx): boolean | string {
  if (args[0] === "!") {
    const inner = check({ sh, args: args.slice(1), who } as Ctx);
    return typeof inner === "string" ? inner : !inner;
  }
  const entry = (path: string) => reach(sh, who, resolve(sh, path)).entry;
  if (args.length === 0) return false;
  if (args.length === 1) return args[0] !== "";
  if (args.length === 2) {
    const [op, value] = args;
    const found = entry(value);
    const unary: Record<string, () => boolean> = {
      "-z": () => value === "",
      "-n": () => value !== "",
      "-e": () => !!found,
      "-f": () => found?.kind === "file",
      "-d": () => found?.kind === "dir",
      "-s": () => !!found && sizeOf(found) > (found.kind === "file" ? 0 : -1) && (found.kind === "dir" || found.text !== "" || !!found.size),
      "-r": () => !!found && can(sh, who, found, "r"),
      "-w": () => !!found && can(sh, who, found, "w"),
      "-x": () => !!found && can(sh, who, found, "x"),
    };
    const test = entryOf(unary, op);
    return test ? test() : `${op}: unary operator expected`;
  }
  if (args.length === 3) {
    const [a, op, b] = args;
    if (op === "=" || op === "==") return a === b;
    if (op === "!=") return a !== b;
    const numbers: Record<string, (x: number, y: number) => boolean> = { "-eq": (x, y) => x === y, "-ne": (x, y) => x !== y, "-lt": (x, y) => x < y, "-le": (x, y) => x <= y, "-gt": (x, y) => x > y, "-ge": (x, y) => x >= y };
    const compare = entryOf(numbers, op);
    if (!compare) return `${op}: binary operator expected`;
    if (!/^-?\d+$/.test(a) || !/^-?\d+$/.test(b)) return `${/^-?\d+$/.test(a) ? b : a}: integer expression expected`;
    return compare(+a, +b);
  }
  return "too many arguments (put quotes around a value that has spaces in it)";
}
const truth = (ctx: Ctx, name: string): Output => {
  const answer = check(ctx);
  return typeof answer === "string" ? { err: `bash: ${name}: ${answer}`, code: 2 } : { code: answer ? 0 : 1 };
};
core.test = (ctx) => truth(ctx, "test");
core["["] = (ctx) => (ctx.args[ctx.args.length - 1] === "]" ? truth({ ...ctx, args: ctx.args.slice(0, -1) }, "[") : { err: "bash: [: missing `]' (it needs a space before it, too)", code: 2 });
core["[["] = (ctx) => (ctx.args[ctx.args.length - 1] === "]]" ? truth({ ...ctx, args: ctx.args.slice(0, -1) }, "[[") : { err: "bash: [[: missing `]]'", code: 2 });
core.set = ({ sh, args }) => {
  if (!args.length) return { out: Object.entries(sh.env).map(([name, value]) => `${name}=${value}`).join("\n") };
  const names: Record<string, string> = { errexit: "e", nounset: "u", pipefail: "p" };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (!/^[-+]/.test(arg)) return { err: `bash: set: ${arg}: this practice terminal sets options only, such as set -euo pipefail`, code: 2 };
    const on = arg[0] === "-";
    for (const letter of arg.slice(1)) {
      let flag = letter;
      if (letter === "o") {
        flag = entryOf(names, args[++i] ?? "") ?? "";
        if (!flag) return { err: `bash: set: ${args[i] ?? ""}: invalid option name`, code: 2 };
      } else if (!"eux".includes(letter)) return { err: `bash: set: -${letter}: invalid option`, code: 2 };
      if (flag === "x") continue;
      sh.flags = on ? (sh.flags.includes(flag) ? sh.flags : sh.flags + flag) : sh.flags.replace(flag, "");
    }
  }
  return {};
};

core.truncate = ({ sh, args, who }) => {
  const { values, rest } = options(args, "s");
  const bytes = values.s === undefined ? NaN : values.s === "0" ? 0 : bytesOf(values.s.replace(/^(\d+)$/, "$1c"));
  if (Number.isNaN(bytes) || !rest.length) return { err: "truncate: you must specify a size and a file, for example: truncate -s 0 big.log", code: 1 };
  const errors: string[] = [];
  for (const path of rest) {
    const found = reach(sh, who, resolve(sh, path));
    if (!found.entry) errors.push(`truncate: cannot open '${path}' for writing: ${REASON[found.why!]}`);
    else if (found.entry.kind === "dir") errors.push(`truncate: cannot open '${path}' for writing: Is a directory`);
    else if (!can(sh, who, found.entry, "w")) errors.push(`truncate: cannot open '${path}' for writing: Permission denied`);
    else {
      found.entry.text = bytes ? found.entry.text : "";
      if (bytes) found.entry.size = bytes;
      else delete found.entry.size;
      found.entry.when = stamp();
    }
  }
  return { err: joined(errors), code: errors.length ? 1 : 0 };
};

core.true = () => ({ code: 0 });
core.false = () => ({ code: 1 });
core.sleep = ({ args }) => (args[0] && /^\d+(\.\d+)?[smh]?$/.test(args[0]) ? { show: [[{ text: `(waited ${args[0]}${/[smh]$/.test(args[0]) ? "" : " seconds"}: this terminal does not make you sit through it)`, tone: "dim" }]] } : { err: "sleep: missing operand. For example: sleep 5", code: 1 });
core.local = () => ({ err: "bash: local: can only be used in a function", code: 1 });

core.seq = ({ args }) => {
  const numbers = args.map((a) => parseInt(a, 10));
  if (!args.length || numbers.some(Number.isNaN)) return { err: "seq: give it numbers, for example: seq 1 5", code: 1 };
  const [from, step, to] = numbers.length === 1 ? [1, 1, numbers[0]] : numbers.length === 2 ? [numbers[0], 1, numbers[1]] : numbers;
  if (!step || Math.abs((to - from) / step) > 1000) return { err: "seq: this practice terminal counts up to 1000 numbers at a time", code: 1 };
  const out: number[] = [];
  for (let n = from; step > 0 ? n <= to : n >= to; n += step) out.push(n);
  return { out: out.join("\n") };
};

core.basename = ({ args }) => (args[0] ? { out: baseName(args[0]).replace(args[1] && baseName(args[0]) !== args[1] && baseName(args[0]).endsWith(args[1]) ? new RegExp(`${args[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) : /$^/, "") } : { err: "basename: missing operand", code: 1 });
core.dirname = ({ args }) => (args[0] ? { out: args[0].includes("/") ? parentPath(args[0].replace(/\/+$/, "")) || "/" : "." } : { err: "dirname: missing operand", code: 1 });

// printf: %s for a word, %d for a whole number, \n for a new line. The format repeats while words are left.
core.printf = ({ args }) => {
  const [format, ...values] = args;
  if (format === undefined) return { err: 'printf: usage: printf FORMAT [ARGUMENTS]   for example: printf "%s\\n" hello', code: 2 };
  let out = "";
  let used = 0;
  do {
    out += format.replace(/%([-0-9]*)([sd%])|\\([nt\\])/g, (all, width: string | undefined, kind: string | undefined, escape: string | undefined) => {
      if (escape) return escape === "n" ? "\n" : escape === "t" ? "\t" : "\\";
      if (kind === "%") return "%";
      const value = values[used++] ?? "";
      const text = kind === "d" ? String(parseInt(value, 10) || 0) : value;
      const size = parseInt(width ?? "", 10) || 0;
      return width?.startsWith("-") ? text.padEnd(Math.abs(size)) : text.padStart(size);
    });
  } while (used && used < values.length);
  const trimmed = out.endsWith("\n") ? out.slice(0, -1) : out;
  return { out: trimmed, show: linesOf(trimmed).map((text) => [{ text }]) };
};

core.alias = ({ sh, args }) => {
  if (!args.length) return { out: sorted(Object.keys(sh.aliases)).map((name) => `alias ${name}='${sh.aliases[name]}'`).join("\n") };
  const errors: string[] = [];
  const out: string[] = [];
  for (const arg of args) {
    const pair = /^([A-Za-z0-9_.-]+)=([\s\S]*)$/.exec(arg);
    if (pair) put(sh.aliases, pair[1], pair[2]);
    else if (entryOf(sh.aliases, arg) !== undefined) out.push(`alias ${arg}='${sh.aliases[arg]}'`);
    else errors.push(`bash: alias: ${arg}: not found`);
  }
  return { out: out.join("\n"), err: joined(errors), code: errors.length ? 1 : 0 };
};
core.unalias = ({ sh, args }) => {
  const missing = args.filter((name) => entryOf(sh.aliases, name) === undefined);
  for (const name of args) delete sh.aliases[name];
  return missing.length ? { err: missing.map((name) => `bash: unalias: ${name}: not found`).join("\n"), code: 1 } : {};
};

const BUILTIN = ["cd", "echo", "export", "alias", "unalias", "history", "exit", "help", "type", "source", ".", "test", "[", "[[", "true", "false", "local", "printf", "pwd"];
core.type = ({ sh, args, who }) => {
  const out: string[] = [];
  const errors: string[] = [];
  for (const name of args) {
    const alias = entryOf(sh.aliases, name);
    if (alias !== undefined) out.push(`${name} is aliased to \`${alias}'`);
    else if (entryOf(sh.funcs, name) !== undefined) out.push(`${name} is a function`);
    else if (BUILTIN.includes(name)) out.push(`${name} is a shell builtin`);
    else if (entryOf(core, name)) out.push(`${name} is /usr/bin/${name}`);
    else {
      const path = findOnPath(sh, who, name);
      if (path) out.push(`${name} is ${path}`);
      else errors.push(`bash: type: ${name}: not found`);
    }
  }
  return { out: out.join("\n"), err: joined(errors), code: errors.length ? 1 : 0 };
};

// sed: s/old/new/ replaces, with g for every match on a line. /pattern/d deletes lines. -i changes the file itself.
core.sed = (ctx) => {
  const { flags, rest } = options(ctx.args);
  const [program, ...paths] = rest;
  if (!program) return { err: "Usage: sed 's/old/new/g' FILE   for example: sed 's/http/https/' links.txt", code: 1 };
  let edit: ((line: string) => string | null) | undefined;
  const swap = /^s(.)(.*?)\1(.*?)\1([gI]*)$/.exec(program);
  const drop = /^\/(.*)\/d$/.exec(program);
  const source = (pattern: string) => grepSource(pattern, flags.includes("E") || flags.includes("r") ? "E" : "");
  if (swap) {
    const pattern = toRegex(source(swap[2]), (swap[4].includes("g") ? "g" : "") + (swap[4].includes("I") ? "i" : ""));
    const replacement = swap[3].replace(/\\\//g, "/").replace(/&/g, "$$&");
    edit = (line) => line.replace(pattern, replacement);
  } else if (drop) {
    const pattern = toRegex(source(drop[1]), "");
    edit = (line) => (pattern.test(line) ? null : line);
  } else return { err: `sed: this practice terminal knows two sed commands: s/old/new/ and /pattern/d. It did not understand: ${program}`, code: 1 };
  const apply = (text: string) => linesOf(text).map(edit!).filter((line): line is string => line !== null).join("\n");
  if (flags.includes("i")) {
    if (!paths.length) return { err: "sed: -i needs a file to change, for example: sed -i 's/old/new/' notes.txt", code: 1 };
    const errors: string[] = [];
    for (const path of paths) {
      const found = reach(ctx.sh, ctx.who, resolve(ctx.sh, path));
      if (!found.entry) errors.push(`sed: can't read ${path}: ${REASON[found.why!]}`);
      else if (found.entry.kind === "dir") errors.push(`sed: couldn't edit ${path}: not a regular file`);
      else if (!can(ctx.sh, ctx.who, found.entry, "r") || !can(ctx.sh, ctx.who, found.entry, "w")) errors.push(`sed: couldn't open ${path}: Permission denied`);
      else {
        found.entry.text = apply(found.entry.text);
        found.entry.when = stamp();
      }
    }
    return { err: joined(errors), code: errors.length ? 1 : 0 };
  }
  const { texts, errors } = inputs(ctx, paths);
  if (!paths.length && ctx.stdin === null) return needsInput("sed", "sed 's/old/new/' notes.txt");
  return { out: texts.map(([, text]) => apply(text)).filter(Boolean).join("\n"), err: joined(errors), code: errors.length ? 2 : 0 };
};

// awk, the part everyone uses: print chosen columns, optionally only from lines that match /pattern/.
core.awk = (ctx) => {
  const { values, rest } = options(ctx.args, "F");
  const [program, ...paths] = rest;
  const shape = program === undefined ? null : /^\s*(?:\/(.*)\/|(NR|NF|\$\d+|\$NF)\s*(==|!=|>=|<=|>|<)\s*("[^"]*"|-?\d+(?:\.\d+)?))?\s*\{\s*print\s*(.*?)\s*;?\s*\}\s*$/.exec(program);
  if (!shape) return { err: "awk: this practice terminal knows the most common awk: '{print $1}', '{print $1, $3}', '/pattern/ {print $2}' and '$3 > 100 {print $1}'", code: 2 };
  const pattern = shape[1] === undefined ? null : toRegex(shape[1], "");
  const condition = shape[2] === undefined ? null : { left: shape[2], op: shape[3], right: shape[4] };
  const { texts, errors } = inputs(ctx, paths);
  if (!paths.length && ctx.stdin === null) return needsInput("awk", "awk '{print $1}' access.log");
  const parts = shape[5] ? shape[5].split(/\s*,\s*/) : ["$0"];
  const out: string[] = [];
  let row = 0;
  for (const line of texts.flatMap(([, text]) => linesOf(text))) {
    row++;
    if (pattern && !pattern.test(line)) continue;
    const fields = values.F ? line.split(values.F === "\\t" ? "\t" : values.F) : line.trim().split(/\s+/);
    if (condition) {
      const left = condition.left === "NR" ? String(row) : condition.left === "NF" ? String(fields.length) : condition.left === "$NF" ? (fields[fields.length - 1] ?? "") : (fields[+condition.left.slice(1) - 1] ?? "");
      const quoted = condition.right.startsWith('"');
      const right = quoted ? condition.right.slice(1, -1) : condition.right;
      const numeric = !quoted && /^-?\d+(\.\d+)?$/.test(left);
      const a: number | string = numeric ? parseFloat(left) : left;
      const b: number | string = numeric ? parseFloat(right) : right;
      const keep = { "==": a === b, "!=": a !== b, ">": a > b, "<": a < b, ">=": a >= b, "<=": a <= b }[condition.op as "=="];
      if (!keep) continue;
    }
    const value = (term: string) => {
      if (term === "$0") return line;
      if (term === "NR") return String(row);
      if (term === "NF") return String(fields.length);
      if (term === "$NF") return fields[fields.length - 1] ?? "";
      const column = /^\$(\d+)$/.exec(term);
      if (column) return fields[+column[1] - 1] ?? "";
      const quoted = /^"(.*)"$/.exec(term);
      return quoted ? quoted[1] : "";
    };
    out.push(parts.map((part) => (part.match(/"[^"]*"|\S+/g) ?? []).map(value).join("")).join(" "));
  }
  return { out: out.join("\n"), err: joined(errors), code: errors.length ? 2 : 0 };
};

// du: how much space a directory takes, everything inside it included.
core.du = ({ sh, args, who }) => {
  const { flags, rest } = options(args);
  const show = (bytes: number) => (flags.includes("h") ? human(bytes) : String(Math.ceil(bytes / 1024)));
  const out: string[] = [];
  const errors: string[] = [];
  const visit = (label: string, entry: Entry, top: boolean): number => {
    if (entry.kind === "file") {
      const used = Math.ceil(sizeOf(entry) / 4096) * 4096; // the disk hands out space in 4K blocks
      if (top || flags.includes("a")) out.push(`${show(used)}\t${label}`);
      return used;
    }
    if (!can(sh, who, entry, "r") || !can(sh, who, entry, "x")) {
      errors.push(`du: cannot read directory '${label}': Permission denied`);
      return 4096;
    }
    let total = 4096;
    for (const name of sorted(Object.keys(entry.items))) total += visit(`${label.replace(/\/$/, "")}/${name}`, entry.items[name], false);
    if (top || !flags.includes("s")) out.push(`${show(total)}\t${label}`);
    return total;
  };
  for (const target of rest.length ? rest : ["."]) {
    const found = reach(sh, who, resolve(sh, target));
    if (found.entry) visit(target, found.entry, true);
    else errors.push(`du: cannot access '${target}': ${REASON[found.why!]}`);
  }
  return { out: out.join("\n"), err: joined(errors), code: errors.length ? 1 : 0 };
};

for (const editor of ["nano", "vi", "vim"])
  core[editor] = () => ({
    err: `${editor}: this practice terminal has no text editor. To put text in a file here, use echo with > for a new file or >> to add a line. On a real system nano is the friendly editor: Ctrl+O saves and Ctrl+X leaves.`,
    code: 1,
  });

// head and tail: the first or last lines of files or of piped input.
function slice(ctx: Ctx, take: (lines: string[], n: number) => string[]): Output {
  const numbered = ctx.args.map((a) => (/^-\d+$/.test(a) ? `-n${a.slice(1)}` : a));
  const { flags, values, rest } = options(numbered, "n");
  const n = values.n === undefined ? 10 : Math.max(0, parseInt(values.n, 10) || 0);
  const { texts, errors } = inputs(ctx, rest);
  if (!rest.length && ctx.stdin === null) return needsInput(ctx.name, `${ctx.name} -n 5 notes.txt`);
  const out: string[] = [];
  texts.forEach(([name, text], i) => {
    if (texts.length > 1) out.push(...(i ? [""] : []), `==> ${name} <==`);
    out.push(...take(linesOf(text), n));
  });
  const show: Line[] = out.map((text) => [{ text }]);
  if (flags.includes("f")) show.push([{ text: "(on a real system tail -f keeps running and prints new lines as they arrive. Ctrl+C stops it.)", tone: "dim" }]);
  return { out: out.join("\n"), show, err: joined(errors), code: errors.length ? 1 : 0 };
}

// cp and mv share everything except whether the original stays.
function transfer({ sh, name, args, who }: Ctx, move: boolean): Output {
  const { flags, rest } = options(args);
  if (!rest.length) return { err: `${name}: missing file operand. For example: ${name} notes.txt backup.txt`, code: 1 };
  if (rest.length === 1) return { err: `${name}: missing destination file operand after '${rest[0]}'`, code: 1 };
  const target = rest[rest.length - 1];
  const targetAbs = resolve(sh, target);
  const targetEntry = lookup(sh, targetAbs);
  const intoDir = targetEntry?.kind === "dir";
  if (rest.length > 2 && !intoDir) return { err: `${name}: target '${target}' is not a directory`, code: 1 };
  const errors: string[] = [];
  for (const source of rest.slice(0, -1)) {
    const fromAbs = resolve(sh, source);
    const found = reach(sh, who, fromAbs);
    const what = move ? "move" : "copy";
    if (!found.entry) {
      errors.push(`${name}: cannot stat '${source}': ${REASON[found.why!]}`);
      continue;
    }
    if (found.entry.kind === "dir" && !move && !/[rRa]/.test(flags)) {
      errors.push(`cp: -r not specified; omitting directory '${source}'`);
      continue;
    }
    if (found.entry.kind === "file" && !move && !can(sh, who, found.entry, "r")) {
      errors.push(`cp: cannot open '${source}' for reading: Permission denied`);
      continue;
    }
    const toAbs = intoDir ? `${targetAbs === "/" ? "" : targetAbs}/${baseName(fromAbs)}` : targetAbs;
    if (toAbs === fromAbs) {
      errors.push(`${name}: '${source}' and '${target}' are the same file`);
      continue;
    }
    if (found.entry.kind === "dir" && (toAbs + "/").startsWith(fromAbs + "/")) {
      errors.push(`${name}: cannot ${what} a directory, '${source}', into itself, '${target}'`);
      continue;
    }
    const to = slot(sh, who, toAbs);
    const from = slot(sh, who, fromAbs);
    if (!to.parent) {
      errors.push(`${name}: cannot ${move ? "move" : "create regular file"} '${target}': ${REASON[to.why!]}`);
      continue;
    }
    if (move && !from.parent) {
      errors.push(`mv: cannot move '${source}': ${REASON[from.why!]}`);
      continue;
    }
    const existing = entryOf(to.parent.items, to.name);
    if (existing?.kind === "dir" && found.entry.kind === "file") {
      errors.push(`${name}: cannot overwrite directory '${target}' with non-directory`);
      continue;
    }
    put(to.parent.items, to.name, move ? found.entry : copyOf(found.entry, who));
    if (move) delete from.parent!.items[from.name];
  }
  return { err: joined(errors), code: errors.length ? 1 : 0 };
}

// Turns "755" or "u+x,go-w" into a function from the old mode to the new one.
function modeChange(spec: string): ((mode: number, isDir: boolean) => number) | undefined {
  if (/^[0-7]{3,4}$/.test(spec)) return () => parseInt(spec, 8) & 0o777;
  const clauses = spec.split(",").map((clause) => /^([ugoa]*)([+\-=])([rwxX]*)$/.exec(clause));
  if (clauses.some((c) => !c)) return undefined;
  return (mode, isDir) => {
    for (const clause of clauses) {
      const [, whom, op, what] = clause!;
      const people = whom && !whom.includes("a") ? whom : "ugo";
      let bits = 0;
      for (const letter of what) bits |= letter === "r" ? 4 : letter === "w" ? 2 : letter === "x" || isDir || mode & 0o111 ? 1 : 0;
      for (const person of people) {
        const shift = { u: 6, g: 3, o: 0 }[person as "u"];
        if (op === "=") mode &= ~(7 << shift);
        mode = op === "-" ? mode & ~(bits << shift) : mode | (bits << shift);
      }
    }
    return mode & 0o777;
  };
}

// ---- Reading a command line ----

type Token = { text: string; op?: true; glob?: boolean };
// when: run always, only if the last command worked (&&), or only if it failed (||).
type Piece = { text: string; when: "always" | "ok" | "fail" };

// Cuts a line at ; and && so that each piece is read just before it runs, the way a real shell does.
function pieces(line: string): Piece[] {
  const out: Piece[] = [];
  let quote = "";
  let nested = 0;
  let start = 0;
  let when: Piece["when"] = "always";
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === "\\" && quote === '"') i++;
      else if (c === quote) quote = "";
    } else if (c === "\\") i++;
    else if (c === "'" || c === '"') quote = c;
    else if (c === "$" && line[i + 1] === "(") nested++;
    else if (c === ")" && nested) nested--;
    else if (!nested && (c === ";" || ((c === "&" || c === "|") && line[i + 1] === c))) {
      out.push({ text: line.slice(start, i), when });
      when = c === ";" ? "always" : c === "&" ? "ok" : "fail";
      if (c !== ";") i++;
      start = i + 1;
    }
  }
  out.push({ text: line.slice(start), when });
  return out;
}

function tokenise(line: string, sh: Shell, substitute: (command: string) => string, typed: boolean): Token[] | string {
  const tokens: Token[] = [];
  let text = "";
  let started = false;
  let glob = false;
  let quote = "";
  let onlyArgs = false; // the word so far is nothing but "$@", which vanishes when there are no arguments
  const push = () => {
    if (started && !(onlyArgs && !text)) tokens.push({ text, glob });
    text = "";
    started = false;
    glob = false;
    onlyArgs = false;
  };
  // A value pasted in from a variable or a $(command). Outside quotes it splits into words, as in a real shell.
  const paste = (value: string) => {
    // NAME=$(command) keeps the whole value, line breaks and all: bash never splits an assignment.
    if (quote || (!tokens.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(text))) text += value;
    else
      value.split(/\s+/).filter(Boolean).forEach((word, n) => {
        if (n) push();
        text += word;
        started = true;
      });
  };
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote === "'") {
      if (c === "'") quote = "";
      else text += c;
      continue;
    }
    // Typed at the prompt, ! outside single quotes means "repeat an old command". It catches everyone once.
    if (typed && c === "!" && /[^\s=("]/.test(line[i + 1] ?? " ")) {
      return `bash: ${/^\S+/.exec(line.slice(i))![0]}: event not found\n(bash reads ! as "repeat an old command" unless it sits inside single quotes: '...')`;
    }
    if (c === "$" && line.startsWith("((", i + 1)) {
      const end = line.indexOf("))", i + 3);
      if (end < 0) return "bash: a $(( was opened and never closed";
      const value = arithmetic(line.slice(i + 3, end), sh);
      if (typeof value === "string") return value;
      paste(String(value));
      i = end + 1;
      continue;
    }
    if (c === "$" && line[i + 1] === "(") {
      let open = 1;
      let end = i + 2;
      for (; end < line.length && open; end++) open += line[end] === "(" ? 1 : line[end] === ")" ? -1 : 0;
      if (open) return "bash: a $( was opened and never closed";
      paste(substitute(line.slice(i + 2, end - 1)).replace(/\n+$/, ""));
      i = end - 1;
      continue;
    }
    if (c === "$" && /[A-Za-z_]/.test(line[i + 1] ?? "")) {
      const name = /^[A-Za-z_][A-Za-z0-9_]*/.exec(line.slice(i + 1))![0];
      if (sh.flags.includes("u") && !unboundOk(sh, name)) return `bash: ${name}: unbound variable`;
      paste(variable(sh, name));
      i += name.length;
      continue;
    }
    if (c === "$" && line[i + 1] === "{") {
      const end = line.indexOf("}", i + 2);
      const inside = end < 0 ? "" : line.slice(i + 2, end);
      // ${name:-fallback} uses the fallback when the variable is empty or was never set.
      const [, name = "", fallback] = inside.match(/^([^:]*)(?::-(.*))?$/) ?? [];
      if (!/^([A-Za-z_][A-Za-z0-9_]*|[0-9]+|[?#@*])$/.test(name)) return `bash: ${line.slice(i, end < 0 ? undefined : end + 1)}: bad substitution`;
      if (fallback !== undefined) {
        const value = /^[A-Za-z_]/.test(name) ? variable(sh, name) : /^\d+$/.test(name) ? sh.params[+name - 1] : special(sh, name);
        paste(value ? value : fallback);
      } else paste(/^[A-Za-z_]/.test(name) ? variable(sh, name) : special(sh, name));
      i = end;
      continue;
    }
    if (c === "$" && line[i + 1] === "@" && quote === '"') {
      // Inside double quotes, "$@" gives each argument as a word of its own, spaces and all.
      if (!text) onlyArgs = true;
      sh.params.forEach((param, n) => {
        if (n) {
          push();
          started = true;
        }
        text += param;
      });
      i++;
      continue;
    }
    if (c === "$" && /[0-9?#@*]/.test(line[i + 1] ?? "")) {
      if (sh.flags.includes("u") && /[1-9]/.test(line[i + 1]) && sh.params.length < +line[i + 1]) return `bash: $${line[i + 1]}: unbound variable`;
      paste(special(sh, line[i + 1]));
      i++;
      continue;
    }
    if (quote === '"') {
      if (c === '"') quote = "";
      else if (c === "\\" && '"\\$'.includes(line[i + 1] ?? "")) text += line[++i];
      else text += c;
      continue;
    }
    if (c === "'" || c === '"') {
      quote = c;
      started = true;
    } else if (c === "\\" && i + 1 < line.length) {
      text += line[++i];
      started = true;
    } else if (/\s/.test(c)) push();
    else if (c === "#" && !started) break; // the rest of the line is a comment
    else if (c === ">" && text === "2" && started && !quote && /(^|\s)2$/.test(line.slice(0, i))) {
      // 2> sends error messages somewhere else, and 2>&1 sends them wherever normal output goes.
      text = "";
      started = false;
      if (line.startsWith("&1", i + 1)) {
        tokens.push({ text: "2>&1", op: true });
        i += 2;
      } else {
        const double = line[i + 1] === ">";
        tokens.push({ text: double ? "2>>" : "2>", op: true });
        if (double) i++;
      }
    } else if (c === ">" && line.startsWith("&2", i + 1)) {
      // >&2 sends normal output to wherever error messages go: how a script reports a problem.
      if (text === "1" && /(^|\s)1$/.test(line.slice(0, i))) {
        text = "";
        started = false;
      } else push();
      tokens.push({ text: ">&2", op: true });
      i += 2;
    } else if (c === "&" && line[i + 1] === ">") {
      push();
      tokens.push({ text: "&>", op: true });
      i++;
    } else if (c === "|" || c === ">") {
      push();
      const double = line[i + 1] === c;
      tokens.push({ text: double ? c + c : c, op: true });
      if (double) i++;
    } else if (c === "&") return "This practice terminal runs one thing at a time, so & (run in the background) is not available.";
    else if (c === "<") return "This practice terminal does not read input with <. Give the file name to the command instead: wc -l notes.txt";
    else if (c === "~" && !started && /^(\/|\s|$|[|>])/.test(line.slice(i + 1))) {
      text += sh.home;
      started = true;
    } else {
      if (c === "*" || c === "?" || (c === "[" && /^\[[^\s\]]+\]/.test(line.slice(i)))) glob = true;
      text += c;
      started = true;
    }
  }
  if (quote) return `bash: a ${quote} quote was opened and never closed`;
  push();
  return tokens;
}

// A word with * or ? in it becomes the names that match, as the real shell does before the command ever runs.
function expand(sh: Shell, word: string): string[] {
  const cut = word.lastIndexOf("/") + 1;
  const pattern = word.slice(cut);
  const folder = lookup(sh, resolve(sh, word.slice(0, cut) || "."));
  if (folder?.kind !== "dir") return [word];
  const test = globToRegex(pattern);
  const names = sorted(Object.keys(folder.items)).filter((name) => (pattern.startsWith(".") || !name.startsWith(".")) && test.test(name));
  return names.length ? names.map((name) => word.slice(0, cut) + name) : [word];
}

const unboundOk = (sh: Shell, name: string) => ["PWD", "HOSTNAME", "RANDOM"].includes(name) || entryOf(sh.env, name) !== undefined;
const variable = (sh: Shell, name: string) => (name === "PWD" ? sh.cwd : name === "HOSTNAME" ? sh.host : name === "RANDOM" ? String(Math.floor(Math.random() * 32768)) : (entryOf(sh.env, name) ?? ""));

// $?, $#, $@ and $1: the last exit status, and the arguments a script or function was given.
function special(sh: Shell, name: string): string {
  if (name === "?") return String(sh.status);
  if (name === "#") return String(sh.params.length);
  if (name === "@" || name === "*") return sh.params.join(" ");
  if (name === "0") return sh.zero ?? "bash";
  return sh.params[+name - 1] ?? "";
}

// Whole-number sums for $(( )): + - * / % and brackets, with variables by name.
function arithmetic(text: string, sh: Shell): number | string {
  const tokens = text.match(/\d+|[A-Za-z_][A-Za-z0-9_]*|\$[A-Za-z_][A-Za-z0-9_]*|[-+*/%()]|\S/g) ?? [];
  let at = 0;
  const fail = `bash: ${text.trim()}: this practice terminal adds, subtracts, multiplies and divides whole numbers`;
  const atom = (): number => {
    const token = tokens[at++];
    if (token === "(") {
      const value = sum();
      if (tokens[at++] !== ")") throw fail;
      return value;
    }
    if (token === "-") return -atom();
    if (token !== undefined && /^\d+$/.test(token)) return parseInt(token, 10);
    if (token !== undefined && /^\$?[A-Za-z_]/.test(token)) return parseInt(variable(sh, token.replace(/^\$/, "")), 10) || 0;
    throw fail;
  };
  const product = (): number => {
    let value = atom();
    while (tokens[at] === "*" || tokens[at] === "/" || tokens[at] === "%") {
      const op = tokens[at++];
      const right = atom();
      if (op !== "*" && right === 0) throw "bash: division by 0";
      value = op === "*" ? value * right : op === "/" ? Math.trunc(value / right) : value % right;
    }
    return value;
  };
  const sum = (): number => {
    let value = product();
    while (tokens[at] === "+" || tokens[at] === "-") value = tokens[at++] === "+" ? value + product() : value - product();
    return value;
  };
  try {
    const value = sum();
    if (at !== tokens.length) throw fail;
    return value;
  } catch (problem) {
    return String(problem);
  }
}

type Target = { path: string; append: boolean };
// err: where error messages go. "out" means the same place as normal output (2>&1).
type Simple = { words: string[]; to?: Target; err?: Target | "out"; toErr?: boolean };

// One pipeline: commands joined by |, each with an optional > file.
function parse(tokens: Token[], sh: Shell): Simple[] | string {
  const pipe: Simple[] = [];
  let current: Simple = { words: [] };
  const near = (what: string) => `bash: syntax error near unexpected token \`${what}'`;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!token.op) current.words.push(...(token.glob ? expand(sh, token.text) : [token.text]));
    else if (token.text === "|") {
      if (!current.words.length) return near("|");
      pipe.push(current);
      current = { words: [] };
    } else if (token.text === "2>&1") current.err = "out";
    else if (token.text === ">&2") current.toErr = true;
    else {
      const next = tokens[++i];
      if (!next || next.op) return near(next?.text ?? "newline");
      const target = { path: next.text, append: token.text.endsWith(">>") };
      if (token.text.startsWith("2")) current.err = target;
      else {
        current.to = target;
        if (token.text === "&>") current.err = "out";
      }
    }
  }
  if (current.words.length || current.to || current.err || current.toErr) pipe.push(current);
  else if (pipe.length) return near("newline");
  return pipe;
}

// ---- Running it ----

const errorLine = (text: string): Line => [{ text, tone: "err" }];
const isError = (line: Line) => line[0]?.tone === "err";
const plainLines = (text: string): Line[] => linesOf(text).map((line) => [{ text: line }]);
const ASSIGN = /^([A-Za-z_][A-Za-z0-9_]*)=([\s\S]*)$/;

// tail: the last part of an && or || list ran, so its status is the list's own (set -e looks at that).
// fatal: an error that stops a script on the spot, such as an unbound variable under set -u.
type Ran = { screen: Line[]; stdout: string; code: number; clear: boolean; stages: Stage[]; tail?: boolean; fatal?: boolean };

// `as` is who the shell itself is running as: the user, or root inside a script started with sudo.
function execute(sh: Shell, line: string, extra: Commands, depth: number, as: string = sh.user): Ran {
  const ran: Ran = { screen: [], stdout: "", code: 0, clear: false, stages: [] };
  const steps = pieces(line);
  const blank = steps.findIndex((step, n) => !step.text.trim() && (step.when !== "always" || n < steps.length - 1));
  const token = (n: number) => (n >= steps.length - 1 ? "newline" : { always: ";", ok: "&&", fail: "||" }[steps[n + 1].when]);
  if (blank >= 0) return { ...ran, screen: [errorLine(`bash: syntax error near unexpected token \`${token(blank)}'`)], code: 2 };

  // $(command) runs first and its output is pasted into the line.
  const substitute = (inner: string) => {
    if (depth > 4) return "";
    const inside = execute(sh, inner, extra, depth + 1, as);
    ran.screen.push(...inside.screen.filter(isError));
    ran.stages.push(...inside.stages);
    return inside.stdout;
  };

  const said: string[] = []; // what every command in the list printed, for $( ) and the exercise checks
  for (const step of steps) {
    ran.stdout = "";
    ran.tail = false;
    if ((step.when === "ok" && ran.code !== 0) || (step.when === "fail" && ran.code === 0)) continue;
    ran.tail = true;
    const tokens = tokenise(step.text, sh, substitute, depth === 0);
    const pipe = typeof tokens === "string" ? tokens : parse(tokens, sh);
    if (typeof pipe === "string") {
      const unbound = pipe.includes("unbound variable");
      ran.screen.push(...linesOf(pipe).map(errorLine));
      ran.code = unbound ? 1 : 2;
      if (unbound) ran.fatal = true;
      continue;
    }
    let stdin: string | null = null;
    let worst = 0; // with set -o pipefail, a pipeline fails if any part of it failed
    pipe.forEach((simple, index) => {
      const piped = index < pipe.length - 1;
      const sudo = simple.words[0] === "sudo";
      const typed = sudo ? simple.words.slice(1) : simple.words;
      // An alias swaps itself for the command it stands for. Only the first word, and only once.
      const alias = !sudo && typed.length ? entryOf(sh.aliases, typed[0]) : undefined;
      const words = alias !== undefined ? [...alias.split(/\s+/).filter(Boolean), ...typed.slice(1)] : typed;
      const who = sudo ? "root" : as;
      const [name = "", ...args] = words;
      const assignment = !sudo && words.length === 1 ? ASSIGN.exec(name) : null;
      if (name || sudo) ran.stages.push({ name: name || "sudo", args, sudo: who === "root" });

      let res: Output;
      if (assignment) {
        sh.env[assignment[1]] = assignment[2]; // NAME=value on its own sets a variable
        res = {};
      } else if (!name && !sudo) res = {};
      else if (sudo && !sh.groups.includes("sudo")) res = { err: `${sh.user} is not in the sudoers file.`, code: 1 };
      else if (!name) res = { err: "usage: sudo COMMAND   for example: sudo cat /etc/shadow", code: 1 };
      else if (sudo && (["-i", "-s", "su"].includes(name) || ((name === "bash" || name === "sh") && !args.length)))
        res = { err: "This practice terminal keeps you as an ordinary user. Put sudo in front of the one command that needs it.", code: 1 };
      else if (sudo && name === "cd") res = { err: "sudo: cd: command not found", code: 1 };
      else {
        if (sudo && !sh.asked) {
          sh.asked = true;
          ran.screen.push([{ text: `[sudo] password for ${sh.user}: (typed for you this once)`, tone: "dim" }]);
        }
        const command = entryOf(extra, name) ?? entryOf(core, name);
        const page = entryOf(manual, name);
        const body = sudo ? undefined : entryOf(sh.funcs, name);
        const onPath = command || body !== undefined ? undefined : findOnPath(sh, who, name);
        if (command && page && args.includes("--help")) res = { out: page.join("\n") };
        else if (body !== undefined) res = call(sh, body, args, extra, depth, as);
        else if (name === "source" || name === ".") res = source(sh, args, who, extra, depth);
        else if (name.includes("/") || name === "bash" || name === "sh") res = script(sh, name, args, who, extra, depth);
        else if (command) res = command({ sh, name, args, stdin, who });
        else if (onPath) res = script(sh, onPath, args, who, extra, depth);
        else res = unknown(sh, name);
        if (name === "help" && !args.length && res.out && Object.keys(extra).length) res = { ...res, out: `${res.out}\n\nThis lesson adds:  ${Object.keys(extra).sort().join("  ")}` };
      }
      if (simple.toErr && (res.out || res.show)) res = { ...res, out: "", show: undefined, err: [res.err, res.out].filter(Boolean).join("\n") };

      if (res.clear) {
        ran.clear = true;
        ran.screen = [];
      }
      // The shell opens the file itself, before sudo is involved. That is why sudo echo x > /etc/file fails on a real system too.
      const writeTo = (target: Target, text: string, append: boolean): boolean => {
        const abs = resolve(sh, target.path);
        if (abs === "/dev/null") return true; // the bin that swallows everything
        const entry = lookup(sh, abs);
        const place = slot(sh, as, abs);
        if (entry?.kind === "dir") {
          ran.screen.push(errorLine(`bash: ${target.path}: Is a directory`));
          return false;
        }
        if (entry ? !can(sh, as, entry, "w") : !place.parent) {
          ran.screen.push(errorLine(`bash: ${target.path}: ${entry ? "Permission denied" : REASON[place.why!]}`));
          return false;
        }
        if (entry) {
          entry.text = append && entry.text ? (text ? `${entry.text}\n${text}` : entry.text) : text;
          if (!append) {
            delete entry.size; // > empties a file, however big it was
            delete entry.archive;
          }
          entry.when = stamp();
        } else put(place.parent!.items, place.name, { ...file(text, 0o644, as), when: stamp() });
        return true;
      };

      // Error messages that 2> or 2>&1 sends away from the screen.
      const errTarget = simple.err === "out" ? simple.to : simple.err;
      let errText = "";
      if (errTarget) {
        errText = [res.err, ...(res.show ?? []).filter(isError).map((line) => line.map((seg) => seg.text).join(""))].filter(Boolean).join("\n");
        res = { ...res, err: undefined, show: res.show?.filter((line) => !isError(line)) };
      }
      if (res.err) ran.screen.push(...linesOf(res.err).map(errorLine));
      let out = res.out ?? "";
      ran.code = res.code ?? (res.err || errText ? (out ? 0 : 1) : 0);

      if (simple.to) {
        const both = errTarget === simple.to && errText ? (out ? `${errText}\n${out}` : errText) : out;
        if (!writeTo(simple.to, both, simple.to.append)) ran.code = 1;
        if (res.show) ran.screen.push(...res.show.filter(isError));
        out = "";
      } else if (!piped) ran.screen.push(...(res.show ?? plainLines(out)));
      else if (res.show) ran.screen.push(...res.show.filter(isError));
      if (errTarget && errTarget !== simple.to && !writeTo(errTarget, errText, errTarget.append)) ran.code = 1;

      stdin = out;
      ran.stdout = out;
      if (ran.code) worst = ran.code;
    });
    if (sh.flags.includes("p") && worst) ran.code = worst;
    sh.status = ran.code;
    if (ran.stdout) said.push(ran.stdout);
  }
  ran.stdout = said.join("\n");
  return ran;
}

// The first runnable file of that name in one of the PATH directories, the way bash finds a command.
function findOnPath(sh: Shell, who: string, name: string): string | undefined {
  if (!name || name.includes("/")) return undefined;
  for (const folder of (sh.env.PATH ?? "").split(":").filter(Boolean)) {
    const abs = `${folder.replace(/\/$/, "")}/${name}`;
    const found = reach(sh, who, abs);
    if (found.entry?.kind === "file" && isScript(found.entry)) return abs;
  }
  return undefined;
}

function unknown(sh: Shell, name: string): Output {
  if (notIncluded.includes(name)) return { err: `${name}: a real command, but not part of this practice terminal. Type help to see what is.`, code: 127 };
  const here = lookup(sh, resolve(sh, name));
  const hint = here?.kind === "file" ? `\n(to run a file in the directory you are in, put ./ in front: ./${name})` : "";
  return { err: `bash: ${name}: command not found${hint}`, code: 127 };
}

// Runs a file as a script: one command per line.
function script(sh: Shell, name: string, args: string[], who: string, extra: Commands, depth: number): Output {
  const direct = name.includes("/");
  const path = direct ? name : args[0];
  if (!path) return { err: `${name}: give it a script to run, for example: ${name} backup.sh`, code: 1 };
  const label = direct ? `bash: ${path}` : `${name}: ${path}`;
  const found = reach(sh, who, resolve(sh, path));
  if (!found.entry) return { err: `${label}: ${REASON[found.why!]}`, code: 127 };
  if (found.entry.kind === "dir") return { err: `${label}: Is a directory`, code: 126 };
  if (!can(sh, who, found.entry, "r") || (direct && !isScript(found.entry))) return { err: `${label}: Permission denied`, code: 126 };
  if (direct && !can(sh, who, found.entry, "x")) return { err: `${label}: Permission denied`, code: 126 };
  if (depth > 4) return { err: `${label}: scripts are calling each other too deeply`, code: 1 };

  // Inside the script, $1, $2 and $# are the words that came after its name.
  const saved = { params: sh.params, flags: sh.flags, zero: sh.zero };
  sh.params = direct ? args : args.slice(1);
  sh.zero = path;
  sh.flags = ""; // a script is a new bash: set -e at the prompt does not reach into it
  // A script runs as whoever started it, so sudo ./script.sh makes every line run as root.
  const ran = block(sh, found.entry.text, extra, depth, who, label);
  sh.params = saved.params;
  sh.flags = saved.flags;
  sh.zero = saved.zero;
  return ranToOutput(ran);
}

const ranToOutput = (ran: Ran & { said: string[] }): Output => ({ out: ran.said.join("\n"), show: ran.screen, code: ran.code, clear: ran.clear || undefined });

// Runs a function's body with its own $1, $2 and so on. return ends it early.
function call(sh: Shell, body: string, args: string[], extra: Commands, depth: number, as: string): Output {
  if (depth > 8) return { err: "bash: functions are calling each other too deeply", code: 1 };
  const saved = sh.params;
  sh.params = args;
  const ran = block(sh, body, extra, depth, as, "bash");
  sh.params = saved;
  return ranToOutput(ran);
}

// source file, or . file: runs the lines in this shell, so the variables and aliases it sets stay.
function source(sh: Shell, args: string[], who: string, extra: Commands, depth: number): Output {
  if (!args[0]) return { err: "bash: source: filename argument required\nsource: usage: source filename", code: 2 };
  const found = reach(sh, who, resolve(sh, args[0]));
  if (!found.entry) return { err: `bash: ${args[0]}: ${REASON[found.why!]}`, code: 1 };
  if (found.entry.kind === "dir") return { err: `bash: source: ${args[0]}: is a directory`, code: 1 };
  if (!can(sh, who, found.entry, "r")) return { err: `bash: ${args[0]}: Permission denied`, code: 1 };
  return ranToOutput(block(sh, found.entry.text, extra, depth, who, "bash"));
}

// ---- Scripts with if, for, while and functions ----

// A script is read in statements: one per line, or several on a line split by ;.
// then, do, else and { start a new statement, so "then echo hi" becomes "then" and "echo hi".
export function statements(text: string): string[] {
  const out: string[] = [];
  let current = "";
  let quote = "";
  let nested = 0;
  const finish = () => {
    let piece = current.trim();
    current = "";
    while (piece) {
      const lead = /^(then|do|else|\{)(\s+|$)/.exec(piece);
      const header = /^((?:function\s+)?[A-Za-z_][A-Za-z0-9_-]*\s*\(\)\s*\{|function\s+[A-Za-z_][A-Za-z0-9_-]*\s*\{)\s*(.*)$/.exec(piece);
      if (lead && lead[0].length < piece.length) {
        out.push(lead[1]);
        piece = piece.slice(lead[0].length).trim();
      } else if (header && header[2]) {
        out.push(header[1]);
        piece = header[2];
      } else {
        out.push(piece);
        piece = "";
      }
    }
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === "\\" && quote === '"') current += c + (text[++i] ?? "");
      else {
        if (c === quote) quote = "";
        current += c;
      }
      continue;
    }
    if (c === "\\" && text[i + 1] === "\n") {
      i++; // a backslash at the end of a line carries on to the next one
      continue;
    }
    if (c === "\\") {
      current += c + (text[++i] ?? "");
      continue;
    }
    if (c === "'" || c === '"') quote = c;
    if (c === "$" && text[i + 1] === "(") nested++;
    else if (c === ")" && nested) nested--;
    if (c === "#" && !nested && (!current || /\s$/.test(current))) {
      while (i < text.length && text[i] !== "\n") i++; // a comment runs to the end of the line
      i--;
      continue;
    }
    // A line that ends in |, && or || carries on to the next line, as in bash.
    if (c === "\n" && !nested && /(\||&&)\s*$/.test(current)) {
      current += " ";
      continue;
    }
    if (!nested && (c === "\n" || (c === ";" && text[i + 1] !== ";"))) {
      finish();
      continue;
    }
    current += c;
  }
  finish();
  return out;
}

type Node =
  | { kind: "cmd"; text: string }
  | { kind: "if"; arms: { cond: string; body: Node[] }[]; other?: Node[] }
  | { kind: "for"; name: string; words: string; body: Node[] }
  | { kind: "while"; cond: string; until: boolean; body: Node[] }
  | { kind: "func"; name: string; body: string };

const ENDS = ["then", "do", "done", "fi", "elif", "else", "}"];
const firstWord = (statement: string) => /^\S*/.exec(statement)![0];
const STARTS = /^(if|for|while|until|case|select)$/;

// Turns statements into a tree. Throws a bash-style message when the blocks do not close.
function parseNodes(list: string[]): Node[] {
  let at = 0;
  const expect = (word: string) => {
    if (list[at] === undefined) throw "syntax error: unexpected end of file";
    if (firstWord(list[at]) !== word || list[at] !== word) throw `syntax error near unexpected token \`${firstWord(list[at])}'`;
    at++;
  };
  const body = (stops: string[]): Node[] => {
    const nodes: Node[] = [];
    while (true) {
      const statement = list[at];
      if (statement === undefined) {
        if (stops.length) throw "syntax error: unexpected end of file";
        return nodes;
      }
      const word = firstWord(statement);
      if (stops.includes(word)) return nodes;
      if (ENDS.includes(word)) throw `syntax error near unexpected token \`${word}'`;
      at++;
      const rest = statement.slice(word.length).trim();
      if (word === "if") {
        const arms = [{ cond: rest, body: [] as Node[] }];
        expect("then");
        arms[0].body = body(["elif", "else", "fi"]);
        let other: Node[] | undefined;
        while (firstWord(list[at]) === "elif") {
          const arm = { cond: list[at++].slice(4).trim(), body: [] as Node[] };
          expect("then");
          arm.body = body(["elif", "else", "fi"]);
          arms.push(arm);
        }
        if (list[at] === "else") {
          at++;
          other = body(["fi"]);
        }
        expect("fi");
        if (arms.some((arm) => !arm.cond)) throw "syntax error near unexpected token `then'";
        nodes.push({ kind: "if", arms, other });
      } else if (word === "for") {
        const head = /^([A-Za-z_][A-Za-z0-9_]*)(?:\s+in\s*(.*))?$/.exec(rest);
        if (!head) throw rest.startsWith("((") ? "this practice terminal writes counting loops as: for i in $(seq 1 5)" : "syntax error near `for'";
        expect("do");
        nodes.push({ kind: "for", name: head[1], words: head[2] ?? '"$@"', body: body(["done"]) });
        expect("done");
      } else if (word === "while" || word === "until") {
        if (!rest) throw `syntax error near unexpected token \`do'`;
        expect("do");
        nodes.push({ kind: "while", cond: rest, until: word === "until", body: body(["done"]) });
        expect("done");
      } else if (word === "case" || word === "select") {
        throw `${word} is a real part of bash, but not of this practice terminal. Use if and elif instead`;
      } else if (/\(\)\s*\{?$|^function\s/.test(statement)) {
        const name = /^(?:function\s+)?([A-Za-z_][A-Za-z0-9_-]*)/.exec(statement)![1];
        if (!statement.endsWith("{")) expect("{");
        const from = at;
        let depth = 1;
        for (; at < list.length; at++) {
          if (/\{$/.test(list[at]) || list[at] === "{") depth++;
          if (list[at] === "}" && !--depth) break;
        }
        if (at >= list.length) throw "syntax error: unexpected end of file";
        nodes.push({ kind: "func", name, body: list.slice(from, at).join("\n") });
        at++;
      } else nodes.push({ kind: "cmd", text: statement });
    }
  };
  return body([]);
}

type Flow = "exit" | "break" | "continue" | "return" | undefined;
const LIMIT = 500; // a while loop that never ends is stopped here, and says so

// Runs a whole script, function body or block typed at the prompt.
// strict: a script or function, where set -e and set -u stop the run. At the prompt they do not.
function block(sh: Shell, text: string, extra: Commands, depth: number, as: string, label: string, strict = true): Ran & { said: string[] } {
  const ran: Ran & { said: string[] } = { screen: [], stdout: "", code: 0, clear: false, stages: [], said: [] };
  let nodes: Node[];
  try {
    nodes = parseNodes(statements(text));
  } catch (problem) {
    ran.screen.push(errorLine(`${label}: ${problem}`));
    ran.code = 2;
    sh.status = 2;
    return ran;
  }
  const take = (inner: Ran) => {
    if (inner.clear) {
      ran.clear = true;
      ran.screen = [];
    }
    ran.screen.push(...inner.screen);
    ran.stages.push(...inner.stages);
    if (inner.stdout) ran.said.push(inner.stdout);
    ran.code = inner.code;
    sh.status = inner.code;
  };
  const test = (cond: string) => {
    const inner = execute(sh, cond, extra, depth + 1, as);
    take(inner);
    return inner.code === 0;
  };
  const words = (text: string): string[] => {
    const tokens = tokenise(text, sh, (inner) => execute(sh, inner, extra, depth + 1, as).stdout, false);
    if (typeof tokens === "string") throw tokens;
    return tokens.filter((t) => !t.op).flatMap((t) => (t.glob ? expand(sh, t.text) : [t.text]));
  };
  const walk = (list: Node[]): Flow => {
    for (const node of list) {
      if (node.kind === "func") {
        put(sh.funcs, node.name, node.body);
        ran.code = 0;
        continue;
      }
      if (node.kind === "cmd") {
        const [word, value] = node.text.split(/\s+/);
        if (word === "exit" || word === "return") {
          ran.code = value === undefined ? sh.status : parseInt(value, 10) & 255;
          sh.status = ran.code;
          return word;
        }
        if (word === "break" || word === "continue") return word;
        if (word === "local") {
          take(execute(sh, node.text.replace(/^local\s*/, "") || "true", extra, depth + 1, as));
          continue;
        }
        const inner = execute(sh, node.text, extra, depth + 1, as);
        take(inner);
        if (strict && (inner.fatal || (sh.flags.includes("e") && inner.code !== 0 && inner.tail !== false))) return "exit";
        continue;
      }
      if (node.kind === "if") {
        const arm = node.arms.find((a) => test(a.cond));
        const flow = arm ? walk(arm.body) : node.other ? walk(node.other) : ((ran.code = 0), undefined);
        if (flow) return flow;
        continue;
      }
      let rounds = 0;
      let items: string[] = [];
      if (node.kind === "for") {
        try {
          items = words(node.words);
        } catch (problem) {
          ran.screen.push(errorLine(String(problem)));
          ran.code = 1;
          return "exit";
        }
      }
      ran.code = 0;
      while (true) {
        if (node.kind === "for") {
          if (rounds >= items.length) break;
          sh.env[node.name] = items[rounds];
        } else if (test(node.cond) === node.until) break;
        if (++rounds > LIMIT) {
          ran.screen.push(errorLine(`${label}: stopped a loop after ${LIMIT} rounds. Check that its condition can become false.`));
          ran.code = 1;
          return "exit";
        }
        const flow = walk(node.body);
        if (flow === "break") break;
        if (flow === "exit" || flow === "return") return flow;
      }
    }
    return undefined;
  };
  walk(nodes);
  ran.stdout = ran.said.join("\n");
  return ran;
}

// Runs one line the learner typed and returns the new state with what to print. The old state is left untouched.
export function run(shell: Shell, line: string, extra: Commands = {}): Result {
  const sh = structuredClone(shell);
  const previous = sh.history[sh.history.length - 1];
  const again = previous !== undefined && /(^|[^'])!!/.test(line);
  if (again) line = line.replace(/!!/g, previous); // !! stands for the previous command, which is what makes `sudo !!` work
  if (line.trim()) sh.history.push(line.trim());
  // A line with if, for, while or a function in it is read as a small script.
  const blocky = statements(line).some((statement) => STARTS.test(firstWord(statement)) || ENDS.includes(firstWord(statement)) || /^[A-Za-z_][A-Za-z0-9_-]*\s*\(\)|^function\s/.test(statement));
  const ran = blocky ? block(sh, line, extra, 0, sh.user, "bash", false) : execute(sh, line, extra, 0);
  const lines = again && !ran.clear ? [[{ text: line }], ...ran.screen] : ran.screen;
  return { shell: sh, lines, clear: ran.clear, ok: ran.code === 0, stages: ran.stages, stdout: ran.stdout };
}

export const prompt = (sh: Shell) => `${sh.user}@${sh.host}:${sh.cwd === sh.home ? "~" : sh.cwd.startsWith(sh.home + "/") ? "~" + sh.cwd.slice(sh.home.length) : sh.cwd}$ `;

// What the Tab key does: finishes the word being typed if there is only one way to finish it.
export function complete(sh: Shell, input: string, extra: Commands = {}): { input: string; choices: string[] } {
  const start = input.search(/\S*$/);
  const word = input.slice(start);
  const before = input.slice(0, start).trim();
  const first = !before || /[|;&]$/.test(before) || before === "sudo";
  let names: string[];
  let prefix = "";
  if (first && !word.includes("/")) {
    if (!word) return { input, choices: [] };
    names = sorted([...new Set([...Object.keys(core), ...Object.keys(extra), "sudo"])]).filter((n) => n.startsWith(word)).map((n) => n + " ");
  } else {
    const cut = word.lastIndexOf("/") + 1;
    prefix = word.slice(0, cut);
    const typed = word.slice(cut);
    const folder = lookup(sh, resolve(sh, prefix.replace(/^~(?=\/|$)/, sh.home) || "."));
    if (folder?.kind !== "dir") return { input, choices: [] };
    names = sorted(Object.keys(folder.items))
      .filter((n) => n.startsWith(typed) && (typed.startsWith(".") || !n.startsWith(".")))
      .map((n) => n + (folder.items[n].kind === "dir" ? "/" : " "));
  }
  if (!names.length) return { input, choices: [] };
  let shared = names[0];
  for (const name of names) while (!name.startsWith(shared)) shared = shared.slice(0, -1);
  if (names.length > 1) shared = shared.trimEnd();
  return { input: input.slice(0, start) + prefix + shared, choices: names.length > 1 ? names.map((n) => n.trim()) : [] };
}

// For the system tools in tools.ts, which act on the same file tree.
export { can, reach, slot, stamp, put, REASON, baseName, copyOf, options, globToRegex };
