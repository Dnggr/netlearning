"use client";
// Diagrams and games for the later Linux modules: power tools, running a server, and scripting.
import { useState, type KeyboardEvent } from "react";
import { rich } from "@/lib/rich";
import { CodeWalk } from "./CodeWalk";
import { OrderGame } from "./OrderGame";
import { SortGame } from "./SortGame";
import { createShell, dir, file, globToRegex, own, run, type Entry, type Line } from "./shell/engine";
import { describe, nextRuns } from "./shell/cron";

const screen = "rounded-lg border-2 border-ink bg-[#0b1220] p-3 font-mono text-sm text-[#e6edf6]";
const chip = (on: boolean) =>
  `cursor-pointer rounded-md border-2 px-3 py-1.5 font-mono text-sm font-bold transition-transform hover:-translate-y-0.5 ${on ? "border-ink bg-pair-orange text-on-orange" : "border-line bg-surface"}`;
const TONE: Record<string, string> = { err: "text-[#ff9b9b]", dim: "text-[#a9b6c9]", dir: "font-bold text-[#8ab4ff]", exec: "font-bold text-[#7ee0a1]", hit: "font-bold text-[#f0a35e]" };

// ---- Which names does a wildcard match? ----

const NAMES = ["notes.txt", "notes.bak", "report-jan.txt", "report-feb.txt", "report-q1.csv", "photo1.jpg", "photo2.jpg", "photo10.jpg", "backup.sh", "deploy.sh", "README.md", ".bashrc"];
const PATTERNS = ["*.txt", "report-*", "photo?.jpg", "photo*.jpg", "*.[ct]sv", "[a-m]*", "*", "*.sh"];
const PATTERN_NOTES: Record<string, string> = {
  "*.txt": "`*` matches any run of characters, even none. So this is: anything, then .txt at the very end.",
  "report-*": "Everything that starts with report-, whatever comes after.",
  "photo?.jpg": "`?` is exactly one character, so photo10.jpg, with two digits, is left out.",
  "photo*.jpg": "With a star instead, photo10.jpg matches too.",
  "*.[ct]sv": "`[ct]` is one character that must be c or t: .csv or .tsv.",
  "[a-m]*": "A name that starts with a letter from a to m. Capital letters do not count: R is not in a to m.",
  "*": "Everything, apart from hidden names that start with a dot. The shell leaves those out unless the pattern starts with a dot too.",
  "*.sh": "Every shell script here. Try `rm *.sh` in your head: this is the list it would delete.",
};

export function GlobTester() {
  const [pattern, setPattern] = useState("*.txt");
  const safe = pattern.trim() || "*";
  const matcher = (() => {
    try {
      return globToRegex(safe);
    } catch {
      return null;
    }
  })();
  const hits = NAMES.filter((name) => matcher && matcher.test(name) && (!name.startsWith(".") || safe.startsWith(".")));
  return (
    <div>
      <p className="font-bold">Type a pattern, or pick one, and see which of these names it matches.</p>
      <label className="mt-3 flex items-center gap-2 font-mono">
        <span className="text-muted">$ ls</span>
        <input value={pattern} onChange={(e) => setPattern(e.target.value)} aria-label="Wildcard pattern" spellCheck={false} className="w-48 rounded-md border-2 border-ink bg-surface px-2 py-1 font-mono" />
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        {PATTERNS.map((p) => (
          <button key={p} aria-pressed={p === pattern} onClick={() => setPattern(p)} className={chip(p === pattern)}>
            {p}
          </button>
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-3" aria-label="Names in the directory">
        {NAMES.map((name) => {
          const hit = hits.includes(name);
          return (
            <li key={name} className={`rounded-md border-2 px-2 py-1 font-mono text-sm transition-colors ${hit ? "border-ink bg-pair-green text-on-green font-bold" : "border-dashed border-line text-muted"}`}>
              {hit ? "✓ " : ""}
              {name}
            </li>
          );
        })}
      </ul>
      <p role="status" className="mt-3 min-h-[3.5em] border-l-8 border-pair-green bg-panel px-4 py-3">
        <strong>
          {hits.length} of {NAMES.length} match.
        </strong>{" "}
        {PATTERN_NOTES[pattern] ? rich(PATTERN_NOTES[pattern]) : hits.length ? "The shell swaps the pattern for these names before the command even starts." : "Nothing matches. bash would then pass the pattern itself to the command, stars and all, which is why you sometimes see an error naming a file called *.xyz."}
      </p>
    </div>
  );
}

// ---- Picking columns with cut and awk ----

const CSV = ["web01,10.0.0.11,ubuntu,24.04", "web02,10.0.0.12,ubuntu,22.04", "db01,10.0.0.21,rocky,9", "mail01,10.0.0.31,ubuntu,24.04"];
const LOG = ["10:02 203.0.113.50 GET /admin 404", "10:02 198.51.100.7 GET /shop 200", "10:03 203.0.113.50 GET /.env 404", "10:04 192.0.2.44 GET / 200"];

export function FieldPicker() {
  const [kind, setKind] = useState<"csv" | "log">("csv");
  const [field, setField] = useState(1);
  const rows = (kind === "csv" ? CSV : LOG).map((line) => (kind === "csv" ? line.split(",") : line.split(" ")));
  const width = rows[0].length;
  const command = kind === "csv" ? `cut -d , -f ${field} servers.csv` : `awk '{print $${field}}' access.log`;
  return (
    <div>
      <p className="font-bold">Pick a file, then a column. The command that pulls out that column is written for you.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button aria-pressed={kind === "csv"} onClick={() => (setKind("csv"), setField(1))} className={chip(kind === "csv")}>
          servers.csv (commas)
        </button>
        <button aria-pressed={kind === "log"} onClick={() => (setKind("log"), setField(2))} className={chip(kind === "log")}>
          access.log (spaces)
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="font-bold">Column:</span>
        {Array.from({ length: width }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-pressed={n === field} onClick={() => setField(n)} className={chip(n === field)}>
            {n}
          </button>
        ))}
      </div>
      <div tabIndex={0} role="region" aria-label="The file, with the chosen column lit up" className={`${screen} mt-3 overflow-x-auto whitespace-pre`}>
        {rows.map((cells, r) => (
          <div key={r}>
            {cells.map((cell, c) => (
              <span key={c}>
                {c > 0 && <span className="text-[#a9b6c9]">{kind === "csv" ? "," : " "}</span>}
                <span className={c + 1 === field ? "rounded bg-[#f0a35e] px-0.5 font-bold text-[#0b1220]" : undefined}>{cell}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="mt-3 overflow-x-auto rounded-md border-2 border-line bg-surface px-3 py-2 font-mono text-sm whitespace-nowrap">
        <span className="text-muted">$ </span>
        {command}
      </p>
      <p role="status" className="mt-2 min-h-[3.5em] border-l-8 border-pair-green bg-panel px-4 py-3">
        {kind === "csv"
          ? rich("`cut` splits on one character you name with `-d`, here a comma. It is quick, but it cannot cope with columns separated by a varying number of spaces.")
          : rich("`awk` splits on any run of spaces and tabs, which suits logs. `$1` is the first column, `$NF` the last. Add `| sort | uniq -c` to count what you pulled out.")}
      </p>
    </div>
  );
}

// ---- Editing with nano ----

const CONF = "# shop settings\nport=8080\nworkers=4\nlog=/var/log/shop.log";

export function NanoTrainer() {
  const [text, setText] = useState(CONF);
  const [saved, setSaved] = useState(CONF);
  const [asking, setAsking] = useState(false);
  const [closed, setClosed] = useState(false);
  const [message, setMessage] = useState("");
  const changed = text !== saved;
  const edited = /^port=9090$/m.test(saved);

  const save = () => {
    setSaved(text);
    setMessage(`[ Wrote ${text.split("\n").length} lines ]`);
  };
  const exit = () => {
    if (changed) setAsking(true);
    else setClosed(true);
  };
  const keys = (e: KeyboardEvent) => {
    if (!e.ctrlKey) return;
    const key = e.key.toLowerCase();
    if (key === "o" || key === "s") {
      e.preventDefault();
      save();
    } else if (key === "x") {
      e.preventDefault();
      exit();
    }
  };
  const reset = () => {
    setText(CONF);
    setSaved(CONF);
    setAsking(false);
    setClosed(false);
    setMessage("");
  };

  if (closed)
    return (
      <div>
        <div className={screen}>
          <span className="text-[#7ee0a1]">sam@netlab:~$</span> cat app.conf
          <pre className="mt-1 whitespace-pre-wrap">{saved}</pre>
        </div>
        <p role="status" className="mt-3 border-l-8 border-pair-green bg-panel px-4 py-3">
          {edited ? (
            <>
              <strong>Done.</strong> You changed the file, saved it and left nano. That is the whole cycle: edit, Ctrl+O and Enter, Ctrl+X.
            </>
          ) : (
            <>
              <strong>You are out, but the port still says 8080.</strong> Leaving without saving throws the changes away. Open it again and save before you exit.
            </>
          )}
        </p>
        <button onClick={reset} className="mt-3 cursor-pointer rounded-md border-2 border-ink bg-surface px-3 py-1.5 font-bold">
          Open app.conf again
        </button>
      </div>
    );

  return (
    <div>
      <p className="font-bold">
        Change the port from 8080 to 9090, then save and leave. Use the keys inside the editor, or the buttons.
      </p>
      <div className="mt-3 overflow-hidden rounded-lg border-2 border-ink bg-[#0b1220] font-mono text-sm text-[#e6edf6]">
        <div className="flex justify-between bg-[#e6edf6] px-2 py-0.5 text-[#0b1220]">
          <span>GNU nano 7.2</span>
          <span>app.conf{changed ? " *" : ""}</span>
          <span aria-hidden>{changed ? "Modified" : ""}</span>
        </div>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setMessage("");
          }}
          onKeyDown={keys}
          aria-label="app.conf, open in nano"
          spellCheck={false}
          rows={6}
          className="block w-full resize-none bg-transparent p-2 font-mono text-sm text-[#e6edf6] outline-none focus-visible:ring-2 focus-visible:ring-[#f0a35e]"
        />
        <div role="status" className="min-h-[1.6em] px-2 text-center">
          {asking ? (
            <span>
              Save modified buffer?{" "}
              <button onClick={() => (save(), setAsking(false), setClosed(true))} className="mx-1 cursor-pointer rounded bg-[#e6edf6] px-2 font-bold text-[#0b1220]">
                Y Yes
              </button>
              <button onClick={() => (setAsking(false), setClosed(true))} className="mx-1 cursor-pointer rounded bg-[#e6edf6] px-2 font-bold text-[#0b1220]">
                N No
              </button>
              <button onClick={() => setAsking(false)} className="mx-1 cursor-pointer rounded bg-[#e6edf6] px-2 font-bold text-[#0b1220]">
                ^C Cancel
              </button>
            </span>
          ) : (
            message
          )}
        </div>
        <div className="grid grid-cols-2 gap-1 border-t border-[#a9b6c9]/40 p-2 sm:grid-cols-4">
          <button onClick={save} className="cursor-pointer rounded px-1 text-left hover:bg-white/10">
            <span className="bg-[#e6edf6] px-1 font-bold text-[#0b1220]">^O</span> Write Out
          </button>
          <button onClick={exit} className="cursor-pointer rounded px-1 text-left hover:bg-white/10">
            <span className="bg-[#e6edf6] px-1 font-bold text-[#0b1220]">^X</span> Exit
          </button>
          <span className="px-1 text-[#a9b6c9]">
            <span className="bg-[#a9b6c9] px-1 font-bold text-[#0b1220]">^W</span> Where Is
          </span>
          <span className="px-1 text-[#a9b6c9]">
            <span className="bg-[#a9b6c9] px-1 font-bold text-[#0b1220]">^K</span> Cut
          </span>
        </div>
      </div>
      <p className="mt-2 text-base text-muted">The ^ means the Ctrl key: ^O is Ctrl+O. On a real server nano also asks for the file name when you save. Press Enter to keep it.</p>
    </div>
  );
}

// ---- Variables, PATH and .bashrc ----

export const CodeBashrc = () => (
  <CodeWalk
    title="~/.bashrc: what runs every time you open a terminal"
    lines={[
      ["# ~/.bashrc", "A plain text file in your home directory. Every new interactive bash shell reads it from top to bottom before showing you the prompt."],
      ['export PATH="$HOME/bin:$PATH"', "Put your own bin directory in front of the usual list. Note the old $PATH at the end: leave it out and every normal command vanishes."],
      ["export EDITOR=nano", "The editor that crontab -e, git and friends should open."],
      ["", ""],
      ["alias ll='ls -la'", "A short name for a long command."],
      ["alias rm='rm -i'", "rm now asks before deleting each file. A cheap safety net while you learn."],
      ["", ""],
      ["HISTSIZE=10000", "Remember the last ten thousand commands instead of five hundred. History is the best notebook you will ever have."],
      ["", ""],
      ["# Changes apply to new terminals. To load them now: source ~/.bashrc", "A comment to your future self. A typo in this file can break every new terminal, so keep one open while you test a change."],
    ]}
  />
);

export const CommandLineMatch = () => (
  <SortGame
    prompt="Which tool would you reach for?"
    choices={["find", "grep -r", "cut or awk", "sort | uniq -c", "sed", "alias"]}
    items={[
      { name: "Somewhere under /etc there is a file called ntp.conf", answer: 0, why: "find searches names, types and sizes, starting from the directory you give it." },
      { name: "Which of these 300 config files mention the old server address?", answer: 1, why: "grep -r searches inside every file below a directory. Add -l to list only the file names." },
      { name: "You only want the third column of a spreadsheet saved as CSV", answer: 2, why: "cut -d , -f 3 for a single-character separator, awk '{print $3}' for columns separated by spaces." },
      { name: "How many times does each IP address appear in this log?", answer: 3, why: "Sort first so that identical lines sit together, then uniq -c counts each group." },
      { name: "Change every http:// to https:// in a file", answer: 4, why: "sed 's|http://|https://|g'. Try it without -i first, then add -i to change the file." },
      { name: "You type docker compose logs --tail 50 twenty times a day", answer: 5, why: "Give it a short name in ~/.bashrc, and it is there in every terminal." },
    ]}
  />
);

// ---- SSH keys ----

export const SshOrder = () => (
  <OrderGame
    prompt="Setting up key logins for a new server. Put the steps in order."
    steps={[
      { name: "Make a key pair on your own computer", why: "ssh-keygen -t ed25519. The private half stays here, protected by a passphrase." },
      { name: "Copy the public key to the server", why: "ssh-copy-id user@server, using the password one last time." },
      { name: "Log in with the key", why: "ssh user@server. No password prompt means the key worked." },
      { name: "Keep that session open and test from a second terminal", why: "If anything goes wrong in the next step, the open session is your way back in." },
      { name: "Switch password logins off", why: "PasswordAuthentication no in /etc/ssh/sshd_config, then sudo systemctl reload ssh. Guessing passwords is now useless." },
    ]}
    done="That order matters. Switching passwords off before the key works is how people lock themselves out of their own servers."
  />
);

// ---- Building a cron schedule ----

const CRON_PRESETS: { name: string; fields: string[] }[] = [
  { name: "Every night at 02:30", fields: ["30", "2", "*", "*", "*"] },
  { name: "Every 15 minutes", fields: ["*/15", "*", "*", "*", "*"] },
  { name: "Weekdays at 08:00", fields: ["0", "8", "*", "*", "1-5"] },
  { name: "Sunday at 03:00", fields: ["0", "3", "*", "*", "0"] },
  { name: "First of the month", fields: ["0", "6", "1", "*", "*"] },
];
const CRON_LABELS = ["Minute (0-59)", "Hour (0-23)", "Day of month (1-31)", "Month (1-12)", "Day of week (0-6, 0 is Sunday)"];
// Short names under each box, so that five fit side by side on a phone. The full name is the box's label.
const CRON_SHORT: [string, string][] = [["Minute", "0-59"], ["Hour", "0-23"], ["Day", "1-31"], ["Month", "1-12"], ["Weekday", "0 = Sun"]];
// A fixed starting moment, so the page is the same on the server and in the browser.
const CRON_FROM = new Date(2026, 11, 14, 9, 41);
const when = (date: Date) => date.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function CronBuilder() {
  const [fields, setFields] = useState(CRON_PRESETS[0].fields);
  const runs = nextRuns(fields, CRON_FROM, 3);
  const line = `${fields.join(" ")} /home/sam/backup.sh`;
  return (
    <div>
      <p className="font-bold">Build a schedule. Pick a common one, or change the five fields yourself.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {CRON_PRESETS.map((preset) => {
          const on = preset.fields.join(" ") === fields.join(" ");
          return (
            <button key={preset.name} aria-pressed={on} onClick={() => setFields(preset.fields)} className={chip(on)}>
              {preset.name}
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-3">
        {fields.map((value, i) => (
          <label key={i} className="flex flex-col gap-1 text-sm">
            <input
              value={value}
              onChange={(e) => setFields(fields.map((f, n) => (n === i ? e.target.value.replace(/\s/g, "") : f)))}
              aria-label={CRON_LABELS[i]}
              spellCheck={false}
              className="w-full rounded-md border-2 border-ink bg-surface px-1 py-1.5 text-center font-mono text-lg font-bold"
            />
            <span aria-hidden className="text-center text-xs leading-tight text-muted sm:text-sm">
              <span className="block font-bold">{CRON_SHORT[i][0]}</span>
              <span className="block whitespace-nowrap">{CRON_SHORT[i][1]}</span>
            </span>
          </label>
        ))}
      </div>
      <p className="mt-3 overflow-x-auto rounded-md border-2 border-line bg-surface px-3 py-2 font-mono text-sm whitespace-nowrap">{line}</p>
      <div role="status" className="mt-2 min-h-[6em] border-l-8 border-pair-green bg-panel px-4 py-3">
        {runs.length ? (
          <>
            <p>
              <strong>Runs {describe(fields)}.</strong>
            </p>
            <p className="mt-1 text-base">
              If it were {when(CRON_FROM)} now, the next three runs would be: {runs.map(when).join("; ")}.
            </p>
          </>
        ) : (
          <p>
            <strong>cron would refuse this line.</strong> Each field must be *, a number in its range, a list such as 1,15, a range such as 1-5, or a step such as */10.
          </p>
        )}
      </div>
    </div>
  );
}

export const AdminMatch = () => (
  <SortGame
    prompt="Which command fixes it?"
    choices={["ssh-copy-id", "usermod -aG", "userdel -r", "du -sh", "truncate -s 0", "crontab -e", "tar -tzf"]}
    items={[
      { name: "You want to log in to a new server with your key instead of a password", answer: 0, why: "It puts your public key into the server's authorized_keys file." },
      { name: "A colleague needs to join the developers group without leaving the others", answer: 1, why: "The a means append. Without it, -G replaces every group they are in." },
      { name: "A contractor left last week and their account still works", answer: 2, why: "Remove the account and its home directory. Old accounts are a favourite way in." },
      { name: "df says the disk is 97% full and you need to know which directory did it", answer: 3, why: "One total per directory, in sizes you can read. Then go one level deeper." },
      { name: "A log file that the web server still has open has grown to 30 GB", answer: 4, why: "Emptying it frees the space at once. Deleting it would not, while the program holds it open." },
      { name: "A report script should run every Monday at 07:00", answer: 5, why: "Add the line 0 7 * * 1 and the full path of the script." },
      { name: "Before an upgrade you want to be sure last night's backup has the files in it", answer: 6, why: "List the archive's contents. Better still, restore it into a test directory." },
    ]}
  />
);

// ---- A script you can edit and run ----

type LabProps = { name: string; script: string; args: string; task: string; files?: Record<string, Entry> };

function ScriptLab({ name, script, args: firstArgs, task, files = {} }: LabProps) {
  const [text, setText] = useState(script);
  const [args, setArgs] = useState(firstArgs);
  const [out, setOut] = useState<{ lines: Line[]; code: number } | null>(null);
  const go = () => {
    const shell = createShell(dir({ home: dir({ sam: own(dir({ ...structuredClone(files), [name]: file(text, 0o755) }), "sam") }), tmp: dir({}, 0o777), etc: dir({ hostname: file("netlab") }) }));
    const result = run(shell, `./${name} ${args}`.trim());
    setOut({ lines: result.lines, code: result.shell.status });
  };
  return (
    <div>
      <p className="font-bold">{task}</p>
      <div className="mt-3 overflow-hidden rounded-lg border-2 border-ink">
        <div className="bg-ink px-3 py-1 font-mono text-sm font-bold text-on-ink">{name}</div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label={`The script ${name}. You can change it.`}
          spellCheck={false}
          rows={Math.min(16, text.split("\n").length + 1)}
          wrap="off"
          className="block w-full resize-y overflow-x-auto bg-[#0b1220] p-3 font-mono text-sm text-[#e6edf6] outline-none focus-visible:ring-2 focus-visible:ring-[#f0a35e]"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 font-mono">
        <span className="text-muted">$ ./{name}</span>
        <input value={args} onChange={(e) => setArgs(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} aria-label="Arguments for the script" spellCheck={false} className="min-w-0 flex-1 rounded-md border-2 border-ink bg-surface px-2 py-1 font-mono" />
        <button onClick={go} className="cursor-pointer rounded-md border-2 border-ink bg-pair-green px-4 py-1.5 font-sans font-bold text-on-green transition-transform hover:-translate-y-0.5">
          Run it
        </button>
        <button onClick={() => (setText(script), setArgs(firstArgs), setOut(null))} className="cursor-pointer rounded-md border-2 border-line bg-surface px-3 py-1.5 font-sans font-bold">
          Start over
        </button>
      </div>
      <div role="status" aria-live="polite" className="mt-3">
        {out && (
          <div key={JSON.stringify(out)} className={`${screen} pop max-h-72 overflow-auto`} tabIndex={0} aria-label="What the script printed">
            {out.lines.length ? (
              out.lines.map((line, i) => (
                <div key={i} className="whitespace-pre-wrap">
                  {line.map((seg, n) => (
                    <span key={n} className={seg.tone ? TONE[seg.tone] : undefined}>
                      {seg.text}
                    </span>
                  ))}
                </div>
              ))
            ) : (
              <div className="text-[#a9b6c9]">(it printed nothing)</div>
            )}
            <div className={`mt-2 border-t border-[#a9b6c9]/40 pt-1 ${out.code ? "text-[#ff9b9b]" : "text-[#7ee0a1]"}`}>exit code {out.code}: {out.code ? "something failed" : "success"}</div>
          </div>
        )}
      </div>
    </div>
  );
}

const ARGS_SH = `#!/bin/bash
# Show what the script was given
echo "Script name: $0"
echo "First argument: $1"
echo "Second argument: $2"
echo "Number of arguments: $#"
for arg in "$@"; do
  echo "  one argument: [$arg]"
done`;

export const ScriptArgs = () => (
  <ScriptLab
    name="args.sh"
    script={ARGS_SH}
    args={'web01 "my notes.txt"'}
    task="Run it, then try changing the arguments. Take the quotes off my notes.txt and run it again: count the arguments."
  />
);

const SAFE_SH = `#!/bin/bash
set -euo pipefail

backup_dir="$HOME/backups"

log() {
  echo "$(date +%H:%M) $1"
}

copy_one() {
  local name="$1"
  if [ ! -f "$name" ]; then
    log "missing: $name"
    return 1
  fi
  cp "$name" "$backup_dir/"
  log "saved $name"
}

mkdir -p "$backup_dir"
copy_one notes.txt
copy_one todo.txt
log "all done"`;

export const ScriptSafe = () => (
  <ScriptLab
    name="save.sh"
    script={SAFE_SH}
    args=""
    files={{ "notes.txt": file("buy milk") }}
    task="todo.txt does not exist, so copy_one fails and set -e stops the script before all done. Delete the set line and run it again to see the difference."
  />
);

const HEALTH_SH = `#!/bin/bash
# health.sh: a quick check of this machine. Exit code 1 if anything needs attention.
set -uo pipefail

limit=\${1:-80}
problems=0

check() {
  if [ "$2" = ok ]; then
    printf "%-8s OK    %s\\n" "$1" "$3"
  else
    printf "%-8s FIX   %s\\n" "$1" "$3"
    problems=$((problems + 1))
  fi
}

used=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ "$used" -lt "$limit" ]; then state=ok; else state=bad; fi
check disk "$state" "$used% used, limit $limit%"

if [ -f /etc/hostname ]; then state=ok; else state=bad; fi
check name "$state" "$(hostname)"

errors=$(grep -c ERROR app.log || true)
if [ "$errors" -eq 0 ]; then state=ok; else state=bad; fi
check logs "$state" "$errors errors in app.log"

echo "$problems problem(s) found"
[ "$problems" -eq 0 ]`;

export const ScriptHealth = () => (
  <ScriptLab
    name="health.sh"
    script={HEALTH_SH}
    args="80"
    files={{ "app.log": file("INFO start\nERROR payment timeout\nINFO retry ok") }}
    task="Run the finished project with a limit of 80, then 20. Then add a check of your own: is there a file called backup.tar.gz?"
  />
);

export const CodeSafeScript = () => (
  <CodeWalk
    title="The top of a careful script"
    lines={[
      ["#!/bin/bash", "Run this file with bash."],
      ["set -euo pipefail", "Three safety switches. -e: stop at the first command that fails. -u: a variable that was never set is an error, not an empty string. pipefail: a pipeline fails if any part of it fails, not only the last."],
      ["", ""],
      ['backup_dir="$HOME/backups"', "Settings at the top, in one place, with quotes so that a space in the path cannot split it in two."],
      ["", ""],
      ["log() {", "A function: a name for a group of commands. Define it before you use it."],
      ['  echo "$(date +%H:%M) $1"', "Inside a function, $1 is the function's own first argument, not the script's."],
      ["}", "The end of the function."],
      ["", ""],
      ['log "starting"', "Call it like any command. Now every message has a time on it, and changing the format means changing one line."],
    ]}
  />
);

export const ScriptingMatch = () => (
  <SortGame
    prompt="What does each one mean in a script?"
    choices={["$1", "$#", '"$@"', "$?", "-z", "-gt", "set -e"]}
    items={[
      { name: "The first argument the script was given", answer: 0, why: "$2 is the second, and so on. $0 is the script's own name." },
      { name: "How many arguments there were", answer: 1, why: "Check it at the top: if [ $# -lt 1 ] means nothing was given." },
      { name: "Every argument, each kept whole even with spaces in it", answer: 2, why: 'for f in "$@" loops over them safely. Without the quotes, my notes.txt would become two words.' },
      { name: "The exit code of the command that just ran", answer: 3, why: "0 is success. Read it straight away: the next command replaces it." },
      { name: "A test for empty text", answer: 4, why: '[ -z "$name" ] is true when name is empty or unset. -n is the opposite.' },
      { name: "Greater than, for numbers", answer: 5, why: "Also -lt, -eq, -ne, -ge and -le. Inside [ ], > would mean redirect to a file instead." },
      { name: "Stop the script at the first failure", answer: 6, why: "Without it a script carries on after an error, often doing damage with half-finished results." },
    ]}
  />
);
