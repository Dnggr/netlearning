// A small Unix shell that runs in the page: a file tree held in memory, the everyday
// commands, pipes, redirection and permissions. There is no React in this file, so it
// can be tested with plain Node. Nothing here touches the real computer.

import { manual, notIncluded } from "./manual.ts";

export type FileEntry = { kind: "file"; text: string; mode: number; owner: string; group: string; when: string };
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
  return {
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
    state: options.state ?? {},
  };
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

export function modeText(entry: Entry): string {
  let bits = "";
  for (let i = 8; i >= 0; i--) bits += entry.mode & (1 << i) ? "rwx"[(8 - i) % 3] : "-";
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

const globToRegex = (pattern: string, flags = "") =>
  new RegExp("^" + pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", flags);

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

  date: () => ({ out: new Date().toString().replace(/ \(.*\)$/, "") }),

  uname: ({ sh, args }) => ({ out: args.includes("-a") ? `Linux ${sh.host} 6.8.0-generic #1 SMP x86_64 GNU/Linux` : "Linux" }),

  uptime: () => ({ out: " 10:42:07 up 12 days,  3:18,  1 user,  load average: 0.08, 0.03, 0.01" }),

  df: () => ({
    out: ["Filesystem      Size  Used Avail Use% Mounted on", "/dev/sda1        40G   12G   26G  32% /", "tmpfs           2.0G     0  2.0G   0% /dev/shm"].join("\n"),
  }),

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

  which: ({ args }) => {
    const found = args.filter((name) => entryOf(core, name) && !["cd", "history", "exit", "help"].includes(name));
    return { out: found.map((name) => `/usr/bin/${name}`).join("\n"), code: found.length === args.length && args.length ? 0 : 1 };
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
      "  The machine    hostname  uname  date  uptime  df  free  ps",
      "  The terminal   clear  history  man  help",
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
      const size = entry.kind === "dir" ? 4096 : entry.text.length + (entry.text ? 1 : 0);
      return [{ text: `${modeText(entry)} ${links} ${entry.owner} ${entry.group} ${pad(size, width)} ${entry.when} ` }, { text: name, tone: toneOf(entry) }];
    };
    const list = (entries: [string, Entry][], total: boolean) => {
      if (long) {
        const width = Math.max(1, ...entries.map(([, e]) => String(e.kind === "dir" ? 4096 : e.text.length + 1).length));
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
    const { flags, rest } = options(ctx.args);
    const { texts, errors } = inputs(ctx, rest);
    if (!rest.length && ctx.stdin === null) return needsInput("sort", "sort names.txt");
    let lines = texts.flatMap(([, text]) => linesOf(text));
    lines.sort(flags.includes("n") ? (a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0) || a.localeCompare(b, "en") : (a, b) => a.localeCompare(b, "en"));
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
        if (flags.includes("c")) return;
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
      if (flags.includes("c")) {
        plain.push(prefix + count);
        show.push([{ text: prefix + count }]);
      }
    }
    return { out: plain.join("\n"), show, err: joined(errors), code: errors.length ? 2 : hits ? 0 : 1 };
  },

  find: ({ sh, args, who }) => {
    const starts: string[] = [];
    let name: RegExp | undefined;
    let type: string | undefined;
    for (let i = 0; i < args.length; i++) {
      if (args[i] === "-name" || args[i] === "-iname") name = globToRegex(args[i + 1] ?? "*", args[i++] === "-iname" ? "i" : "");
      else if (args[i] === "-type") type = args[++i];
      else if (args[i].startsWith("-")) return { err: `find: this practice terminal knows -name and -type, not ${args[i]}`, code: 1 };
      else starts.push(args[i]);
    }
    const out: string[] = [];
    const errors: string[] = [];
    const visit = (label: string, entry: Entry) => {
      if ((!name || name.test(baseName(label))) && (!type || type === (entry.kind === "dir" ? "d" : "f"))) out.push(label);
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
type Piece = { text: string; onlyIfOk: boolean };

// Cuts a line at ; and && so that each piece is read just before it runs, the way a real shell does.
function pieces(line: string): Piece[] {
  const out: Piece[] = [];
  let quote = "";
  let nested = 0;
  let start = 0;
  let onlyIfOk = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === "\\" && quote === '"') i++;
      else if (c === quote) quote = "";
    } else if (c === "\\") i++;
    else if (c === "'" || c === '"') quote = c;
    else if (c === "$" && line[i + 1] === "(") nested++;
    else if (c === ")" && nested) nested--;
    else if (!nested && (c === ";" || (c === "&" && line[i + 1] === "&"))) {
      out.push({ text: line.slice(start, i), onlyIfOk });
      onlyIfOk = c === "&";
      if (onlyIfOk) i++;
      start = i + 1;
    }
  }
  out.push({ text: line.slice(start), onlyIfOk });
  return out;
}

function tokenise(line: string, sh: Shell, substitute: (command: string) => string, typed: boolean): Token[] | string {
  const tokens: Token[] = [];
  let text = "";
  let started = false;
  let glob = false;
  let quote = "";
  const push = () => {
    if (started) tokens.push({ text, glob });
    text = "";
    started = false;
    glob = false;
  };
  // A value pasted in from a variable or a $(command). Outside quotes it splits into words, as in a real shell.
  const paste = (value: string) => {
    if (quote) text += value;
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
      paste(name === "PWD" ? sh.cwd : name === "HOSTNAME" ? sh.host : (entryOf(sh.env, name) ?? ""));
      i += name.length;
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
    else if (c === "|" || c === ">") {
      push();
      const double = line[i + 1] === c;
      if (c === "|" && double) return "This practice terminal knows | (pipe), && (and then) and ; but not ||.";
      tokens.push({ text: double ? c + c : c, op: true });
      if (double) i++;
    } else if (c === "&") return "This practice terminal runs one thing at a time, so & (run in the background) is not available.";
    else if (c === "<") return "This practice terminal does not read input with <. Give the file name to the command instead: wc -l notes.txt";
    else if (c === "~" && !started && /^(\/|\s|$|[|>])/.test(line.slice(i + 1))) {
      text += sh.home;
      started = true;
    } else {
      if (c === "*" || c === "?") glob = true;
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

type Simple = { words: string[]; to?: { path: string; append: boolean } };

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
    } else {
      const next = tokens[++i];
      if (!next || next.op) return near(next?.text ?? "newline");
      current.to = { path: next.text, append: token.text === ">>" };
    }
  }
  if (current.words.length || current.to) pipe.push(current);
  else if (pipe.length) return near("newline");
  return pipe;
}

// ---- Running it ----

const KEYWORDS = ["for", "while", "until", "if", "then", "else", "elif", "fi", "do", "done", "case", "esac", "function"];
const errorLine = (text: string): Line => [{ text, tone: "err" }];
const isError = (line: Line) => line[0]?.tone === "err";
const plainLines = (text: string): Line[] => linesOf(text).map((line) => [{ text: line }]);
const ASSIGN = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/;

type Ran = { screen: Line[]; stdout: string; code: number; clear: boolean; stages: Stage[] };

// `as` is who the shell itself is running as: the user, or root inside a script started with sudo.
function execute(sh: Shell, line: string, extra: Commands, depth: number, as: string = sh.user): Ran {
  const ran: Ran = { screen: [], stdout: "", code: 0, clear: false, stages: [] };
  const steps = pieces(line);
  const blank = steps.findIndex((step, n) => !step.text.trim() && (step.onlyIfOk || n < steps.length - 1));
  if (blank >= 0) return { ...ran, screen: [errorLine(`bash: syntax error near unexpected token \`${blank < steps.length - 1 && steps[blank + 1].onlyIfOk ? "&&" : blank < steps.length - 1 ? ";" : "newline"}'`)], code: 2 };

  // $(command) runs first and its output is pasted into the line.
  const substitute = (inner: string) => {
    if (depth > 4) return "";
    const inside = execute(sh, inner, extra, depth + 1, as);
    ran.screen.push(...inside.screen.filter(isError));
    ran.stages.push(...inside.stages);
    return inside.stdout;
  };

  for (const step of steps) {
    if (step.onlyIfOk && ran.code !== 0) continue;
    const tokens = tokenise(step.text, sh, substitute, depth === 0);
    const pipe = typeof tokens === "string" ? tokens : parse(tokens, sh);
    if (typeof pipe === "string") {
      ran.screen.push(...linesOf(pipe).map(errorLine));
      ran.code = 2;
      continue;
    }
    let stdin: string | null = null;
    pipe.forEach((simple, index) => {
      const piped = index < pipe.length - 1;
      const sudo = simple.words[0] === "sudo";
      const words = sudo ? simple.words.slice(1) : simple.words;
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
        if (command && page && args.includes("--help")) res = { out: page.join("\n") };
        else if (name.includes("/") || name === "bash" || name === "sh") res = script(sh, name, args, who, extra, depth);
        else if (command) res = command({ sh, name, args, stdin, who });
        else res = unknown(sh, name);
      }

      if (res.clear) {
        ran.clear = true;
        ran.screen = [];
      }
      if (res.err) ran.screen.push(...linesOf(res.err).map(errorLine));
      let out = res.out ?? "";
      ran.code = res.code ?? (res.err && !out ? 1 : 0);

      if (simple.to) {
        // The shell opens the file itself, before sudo is involved. That is why sudo echo x > /etc/file fails on a real system too.
        const abs = resolve(sh, simple.to.path);
        const entry = lookup(sh, abs);
        const place = slot(sh, as, abs);
        if (entry?.kind === "dir") {
          ran.screen.push(errorLine(`bash: ${simple.to.path}: Is a directory`));
          ran.code = 1;
        } else if (entry ? !can(sh, as, entry, "w") : !place.parent) {
          ran.screen.push(errorLine(`bash: ${simple.to.path}: ${entry ? "Permission denied" : REASON[place.why!]}`));
          ran.code = 1;
        } else if (entry) {
          entry.text = simple.to.append && entry.text ? `${entry.text}\n${out}` : out;
          entry.when = stamp();
        } else put(place.parent!.items, place.name, { ...file(out, 0o644, as), when: stamp() });
        if (res.show) ran.screen.push(...res.show.filter(isError));
        out = "";
      } else if (!piped) ran.screen.push(...(res.show ?? plainLines(out)));
      else if (res.show) ran.screen.push(...res.show.filter(isError));

      stdin = out;
      ran.stdout = out;
    });
  }
  return ran;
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

  const show: Line[] = [];
  const out: string[] = [];
  let code = 0;
  for (const raw of linesOf(found.entry.text)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    if (KEYWORDS.includes(line.split(/\s+/)[0])) {
      show.push(errorLine(`${label}: this practice terminal runs simple scripts only: one command on each line.`));
      code = 1;
      break;
    }
    // A script runs as whoever started it, so sudo ./script.sh makes every line run as root.
    const ran = execute(sh, line, extra, depth + 1, who);
    show.push(...ran.screen);
    if (ran.stdout) out.push(ran.stdout);
    code = ran.code;
  }
  return { out: out.join("\n"), show, code };
}

// Runs one line the learner typed and returns the new state with what to print. The old state is left untouched.
export function run(shell: Shell, line: string, extra: Commands = {}): Result {
  const sh = structuredClone(shell);
  const previous = sh.history[sh.history.length - 1];
  const again = previous !== undefined && /(^|[^'])!!/.test(line);
  if (again) line = line.replace(/!!/g, previous); // !! stands for the previous command, which is what makes `sudo !!` work
  if (line.trim()) sh.history.push(line.trim());
  const ran = execute(sh, line, extra, 0);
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
