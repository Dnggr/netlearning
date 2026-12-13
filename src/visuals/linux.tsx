"use client";
import { useState } from "react";
import { rich } from "@/lib/rich";
import { CodeWalk } from "./CodeWalk";
import { SortGame } from "./SortGame";
import { createShell, dir, file, own, run } from "./shell/engine";

// ---- Where Linux runs ----

const places = [
  { name: "Web servers", fact: "Most of the servers behind the websites and apps you use every day run Linux. When you fix a website problem at work, you will almost always be typing into a Linux machine." },
  { name: "The cloud", fact: "Linux is the most common system on every big cloud. Start a virtual machine on AWS, Azure or Google Cloud and the default choices are Linux distributions." },
  { name: "Phones", fact: "Android is built on the Linux kernel. That makes Linux the most widely used operating system on the planet, running on billions of phones." },
  { name: "Network gear", fact: "Home routers, firewalls and many switches run Linux inside. Cisco IOS XE and NX-OS sit on a Linux kernel, and systems such as SONiC and Arista EOS are Linux through and through." },
  { name: "Supercomputers", fact: "Every one of the world's 500 fastest supercomputers runs Linux, and has done since 2017." },
  { name: "Security tools", fact: "Almost every security tool is built for Linux first: packet sniffers, scanners, log collectors and forensic kits. Security work without Linux is not really possible." },
  { name: "Small devices", fact: "Smart TVs, cars, cameras and the Raspberry Pi run Linux. It is free and it can be cut down to fit tiny hardware." },
  { name: "Your own PC", fact: "You do not need to replace Windows. WSL runs real Linux inside Windows, a virtual machine works on any computer, and a USB stick can start Linux without installing anything." },
];

export function LinuxWhere() {
  const [picked, setPicked] = useState(0);
  return (
    <div>
      <p className="font-bold">Linux is everywhere you cannot see it. Pick a place.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {places.map((place, i) => (
          <button
            key={place.name}
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className={`cursor-pointer rounded-lg border-2 border-ink px-3 py-3 text-left font-bold transition-transform hover:-translate-y-0.5 ${picked === i ? "bg-pair-green text-on-green" : "bg-surface"}`}
          >
            {place.name}
          </button>
        ))}
      </div>
      <p key={picked} role="status" className="pop mt-3 min-h-[6em] border-l-8 border-pair-green bg-panel px-4 py-3">
        <strong>{places[picked].name}.</strong> {places[picked].fact}
      </p>
    </div>
  );
}

// ---- The parts of a command ----

type Kind = "command" | "option" | "argument" | "sudo";
const KIND: Record<Kind, { label: string; style: string }> = {
  sudo: { label: "Run as administrator", style: "bg-pair-brown text-on-brown" },
  command: { label: "Command", style: "bg-pair-orange text-on-orange" },
  option: { label: "Option", style: "bg-pair-blue text-on-blue" },
  argument: { label: "Argument", style: "bg-pair-green text-on-green" },
};

const commands: { say: string; parts: { text: string; kind: Kind; note: string }[] }[] = [
  {
    say: "List the directory /var/log, in the long detailed view.",
    parts: [
      { text: "ls", kind: "command", note: "The **command** is always the first word: the program you want to run. `ls` lists what is in a directory." },
      { text: "-l", kind: "option", note: "An **option** changes how the command behaves. It starts with a dash. `-l` asks for the long view with sizes, dates and permissions." },
      { text: "/var/log", kind: "argument", note: "An **argument** is the thing to work on. Here it is the directory to list. Leave it out and `ls` lists wherever you are." },
    ],
  },
  {
    say: "Find the lines containing error in app.log, ignoring upper and lower case.",
    parts: [
      { text: "grep", kind: "command", note: "`grep` searches text and prints the lines that match." },
      { text: "-i", kind: "option", note: "`-i` means ignore case, so error, Error and ERROR all match. Options are single letters you pick up over time. Nobody learns them all." },
      { text: "error", kind: "argument", note: "The first argument of `grep` is the word to look for." },
      { text: "app.log", kind: "argument", note: "The second argument is the file to look in. A command can take several arguments, and their order matters." },
    ],
  },
  {
    say: "Copy notes.txt into the backup directory.",
    parts: [
      { text: "cp", kind: "command", note: "`cp` copies a file." },
      { text: "notes.txt", kind: "argument", note: "First argument: the source, the file to copy." },
      { text: "backup/", kind: "argument", note: "Second argument: the destination. Source first, destination second is the rule for `cp` and `mv`." },
    ],
  },
  {
    say: "Install the web server nginx.",
    parts: [
      { text: "sudo", kind: "sudo", note: "`sudo` runs the rest of the line as the administrator. Installing software changes the whole system, so an ordinary user is not allowed to do it alone." },
      { text: "apt", kind: "command", note: "`apt` is the package manager on Ubuntu and Debian: the program that installs software." },
      { text: "install", kind: "argument", note: "Some commands take a sub-command as their first argument. Here it tells `apt` what to do." },
      { text: "nginx", kind: "argument", note: "And this is what to install." },
    ],
  },
];

export function CommandAnatomy() {
  const [example, setExample] = useState(0);
  const [picked, setPicked] = useState(0);
  const parts = commands[example].parts;
  return (
    <div>
      <p className="font-bold">Every command has the same shape. Select a part to see what it is.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {commands.map((command, i) => (
          <button
            key={i}
            aria-pressed={example === i}
            onClick={() => {
              setExample(i);
              setPicked(0);
            }}
            className={`cursor-pointer rounded-md border-2 border-ink px-3 py-1 font-mono text-sm ${example === i ? "bg-ink text-on-ink" : "bg-surface"}`}
          >
            {command.parts.map((part) => part.text).join(" ")}
          </button>
        ))}
      </div>
      <p className="mt-4 text-base text-muted">In plain words: {commands[example].say}</p>
      <div className="mt-2 flex flex-wrap items-end gap-x-3 gap-y-4 rounded-lg border-2 border-ink bg-[#0b1220] px-4 pt-4 pb-5">
        <span aria-hidden className="pb-1 font-mono text-xl text-[#7ee0a1]">
          $
        </span>
        {parts.map((part, i) => (
          <button key={`${example}-${i}`} aria-pressed={picked === i} onClick={() => setPicked(i)} className={`pop cursor-pointer rounded-md px-2 py-1 font-mono text-xl font-bold transition-transform hover:-translate-y-1 ${KIND[part.kind].style} ${picked === i ? "ring-4 ring-white" : "opacity-80"}`}>
            {part.text}
          </button>
        ))}
      </div>
      <p key={`${example}-${picked}`} role="status" className="pop mt-3 min-h-[6.5em] border-l-8 border-pair-green bg-panel px-4 py-3">
        <span className={`mr-2 rounded px-2 py-0.5 text-sm font-bold ${KIND[parts[picked].kind].style}`}>{KIND[parts[picked].kind].label}</span>
        {rich(parts[picked].note)}
      </p>
    </div>
  );
}

// ---- The directory tree ----

const tree = [
  { path: "/", depth: 0, name: "root of everything", about: "The top of the tree. Linux has no C: or D: drives. Every disk, USB stick and network share hangs somewhere under this single slash." },
  { path: "/home", depth: 1, name: "people's own files", about: "One directory per user: `/home/sam`, `/home/priya`. Your documents, downloads and personal settings live in yours. The nearest thing on Windows is `C:\\Users`." },
  { path: "/etc", depth: 1, name: "settings", about: "Configuration for the whole system, as plain text files you can read. The SSH server's settings are in `/etc/ssh`, the machine's name is in `/etc/hostname`. When someone says check the config, they mean here." },
  { path: "/var", depth: 1, name: "things that change", about: "Data that grows and changes while the system runs: logs, mail queues, websites, databases." },
  { path: "/var/log", depth: 2, name: "logs", about: "Where the system and its services write down what happened. When something breaks, this is the first place to look." },
  { path: "/tmp", depth: 1, name: "scratch space", about: "Temporary files. Anyone can write here, and the system is free to empty it, usually at every reboot. Never keep anything you care about in it." },
  { path: "/usr", depth: 1, name: "installed software", about: "Programs and their supporting files, put there by the package manager. You rarely change anything in here by hand." },
  { path: "/usr/bin", depth: 2, name: "the commands", about: "The program files for the commands you type. `ls` is the file `/usr/bin/ls`. Run `which ls` and Linux tells you so." },
  { path: "/root", depth: 1, name: "the administrator's home", about: "The home directory of the root user. Ordinary users cannot even look inside. Do not confuse it with `/`, which is also called root." },
  { path: "/dev", depth: 1, name: "devices", about: "Hardware shown as files. A disk appears as a file such as `/dev/sda`, and `/dev/null` is a bin that swallows whatever you send it. In Linux nearly everything is a file." },
];

const hunts = [
  { ask: "The web server will not start, and you want to read its error messages.", path: "/var/log", why: "Services write what went wrong into their logs, under `/var/log`." },
  { ask: "You need to change which port the SSH server listens on.", path: "/etc", why: "System-wide settings are text files under `/etc`. This one is `/etc/ssh/sshd_config`." },
  { ask: "You are looking for the report you saved yesterday.", path: "/home", why: "Your own files live in your home directory, `/home/` and your user name." },
  { ask: "A script needs somewhere to drop a file it will only use for a minute.", path: "/tmp", why: "`/tmp` is for short-lived files. The system clears it out for you." },
  { ask: "You want to know where the `grep` program itself is stored.", path: "/usr/bin", why: "Commands are program files, and most of them sit in `/usr/bin`." },
];

export function FsTree() {
  const [picked, setPicked] = useState(0);
  const [hunt, setHunt] = useState<number | null>(null); // which question the learner is on, or null while exploring
  const [wrong, setWrong] = useState<string | null>(null);
  const [found, setFound] = useState(false);
  const question = hunt !== null && hunt < hunts.length ? hunts[hunt] : null;

  const choose = (i: number) => {
    setPicked(i);
    if (!question || found) return;
    if (tree[i].path === question.path) {
      setFound(true);
      setWrong(null);
    } else setWrong(tree[i].path);
  };

  return (
    <div>
      <p className="font-bold">{question ? `Question ${hunt! + 1} of ${hunts.length}: where would you go?` : "Linux keeps everything in one tree. Select a directory to see what lives there."}</p>
      {question && <p className="mt-1 text-lg">{question.ask}</p>}
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,15rem)_1fr]">
        <ul className="grid gap-1.5">
          {tree.map((node, i) => (
            <li key={node.path} style={{ paddingLeft: `${node.depth * 1.25}rem` }}>
              <button
                aria-pressed={picked === i}
                onClick={() => choose(i)}
                className={`flex w-full cursor-pointer items-baseline gap-2 rounded-md border-2 border-ink px-3 py-1.5 text-left transition-transform hover:translate-x-1 ${picked === i ? (question && wrong === node.path ? "shake bg-pair-brown text-on-brown" : "bg-pair-blue text-on-blue") : "bg-surface"}`}
              >
                <span className="font-mono font-bold">{node.path}</span>
                {!question && <span className={`text-sm ${picked === i ? "" : "text-muted"}`}>{node.name}</span>}
              </button>
            </li>
          ))}
        </ul>
        <div role="status">
          {!question && hunt === null && (
            <div key={picked} className="pop border-l-8 border-pair-blue bg-panel px-4 py-3">
              <p className="font-mono text-xl font-bold">{tree[picked].path}</p>
              <p className="mt-1">{rich(tree[picked].about)}</p>
            </div>
          )}
          {question && found && (
            <div className="pop border-l-8 border-pair-green bg-panel px-4 py-3">
              <p>
                <strong>Yes, {question.path}.</strong> {rich(question.why)}
              </p>
              <button
                className="btn mt-3"
                onClick={() => {
                  setHunt(hunt! + 1);
                  setFound(false);
                }}
              >
                {hunt === hunts.length - 1 ? "Finish" : "Next question"}
              </button>
            </div>
          )}
          {question && !found && wrong && (
            <p key={wrong} className="pop border-l-8 border-pair-brown bg-panel px-4 py-3">
              <strong>Not {wrong}.</strong> {rich(tree.find((node) => node.path === wrong)!.about)}
            </p>
          )}
          {hunt !== null && !question && (
            <p className="pop border-l-8 border-pair-green bg-panel px-4 py-3 font-bold">
              <span className="led led-on mr-2" aria-hidden />
              All five found. You now know your way around a system you have never seen.
            </p>
          )}
          <button
            className="btn btn-quiet mt-4 text-base"
            onClick={() => {
              setHunt(hunt === null ? 0 : null);
              setFound(false);
              setWrong(null);
            }}
          >
            {hunt === null ? "Test me: where does it live?" : "Back to exploring"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Building a pipeline ----

const LOGINS = "sam\npriya\nroot\nsam\nlee\nroot\nroot\nsam\npriya\nroot\nguest\nsam\nroot\nlee";
const stages = [
  { command: "grep -v guest", does: "drops every line that says guest" },
  { command: "sort", does: "puts the names in A to Z order, so the same names sit next to each other" },
  { command: "uniq -c", does: "squeezes repeated neighbours into one line with a count in front" },
  { command: "sort -nr", does: "sorts by that number, biggest first" },
  { command: "head -n 2", does: "keeps only the first two lines" },
];

const pipeShell = createShell(dir({ home: dir({ sam: own(dir({ "logins.txt": file(LOGINS) }), "sam") }) }));

export function PipeBuilder() {
  const [on, setOn] = useState(stages.map(() => false));
  const [last, setLast] = useState<number | null>(null);
  const parts = ["cat logins.txt", ...stages.filter((_, i) => on[i]).map((stage) => stage.command)];
  const output = run(pipeShell, parts.join(" | ")).stdout;
  const count = output ? output.split("\n").length : 0;
  // uniq only merges neighbours, so counting before sorting gives a wrong answer. Worth pointing out.
  const unsorted = on[2] && !on[1];

  return (
    <div>
      <p className="font-bold">The file logins.txt holds one name for every login today. Switch filters on, in any combination, and watch what comes out the far end.</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-2">
        <span className="rounded-md border-2 border-ink bg-ink px-3 py-1.5 font-mono text-sm font-bold text-on-ink">cat logins.txt</span>
        {stages.map((stage, i) => (
          <span key={stage.command} className="flex items-center gap-1">
            <span aria-hidden className={`font-mono text-xl font-bold ${on[i] ? "text-pair-orange" : "text-line"}`}>
              |
            </span>
            <button
              aria-pressed={on[i]}
              onClick={() => {
                setOn(on.map((value, n) => (n === i ? !value : value)));
                setLast(i);
              }}
              className={`cursor-pointer rounded-md border-2 px-3 py-1.5 font-mono text-sm font-bold transition-transform hover:-translate-y-0.5 ${on[i] ? "border-ink bg-pair-orange text-on-orange" : "border-dashed border-line bg-surface text-muted"}`}
            >
              {stage.command}
            </button>
          </span>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-base font-bold">What goes in: 14 lines</p>
          <pre tabIndex={0} role="region" aria-label="What goes in" className="mt-1 h-56 overflow-auto rounded-lg border-2 border-ink bg-[#0b1220] p-3 font-mono text-sm text-[#a9b6c9]">{LOGINS}</pre>
        </div>
        <div>
          <p className="text-base font-bold">
            What comes out: {count} line{count === 1 ? "" : "s"}
          </p>
          <pre key={output} tabIndex={0} role="region" aria-label="What comes out" className="pop mt-1 h-56 overflow-auto rounded-lg border-2 border-ink bg-[#0b1220] p-3 font-mono text-sm text-white">
            {output}
          </pre>
        </div>
      </div>
      <p className="mt-3 overflow-x-auto rounded-md border-2 border-line bg-surface px-3 py-2 font-mono text-sm whitespace-nowrap">
        <span className="text-muted">$ </span>
        {parts.join(" | ")}
      </p>
      <p role="status" className="mt-2 min-h-[4.5em] border-l-8 border-pair-green bg-panel px-4 py-3">
        {unsorted ? (
          <>
            <strong>Look at the counts: they are wrong.</strong> {rich("`uniq` only merges lines that sit next to each other, and the names are still scattered. Switch `sort` on in front of it.")}
          </>
        ) : last === null ? (
          "Each filter does one small job. The | between them is a pipe: it hands the output of one command to the next."
        ) : (
          <>
            <strong>{stages[last].command}</strong> {on[last] ? stages[last].does : "is off again, so those lines flow through untouched"}.{on.every(Boolean) && " All five together answer a real question: who logged in most today?"}
          </>
        )}
      </p>
    </div>
  );
}

// ---- Building a permission ----

const WHO = ["Owner", "Group", "Everyone else"];
const RIGHTS = [
  { letter: "r", name: "Read", value: 4, file: "read" },
  { letter: "w", name: "Write", value: 2, file: "change" },
  { letter: "x", name: "Run", value: 1, file: "run" },
];
const presets = [
  { mode: 0o644, name: "A normal file", note: "You can change it. Everybody else can only read it. The default for documents and web pages." },
  { mode: 0o600, name: "Private", note: "Only you can read or change it. Use this for private keys and anything holding a password." },
  { mode: 0o755, name: "A program", note: "You can change it, and everybody can read and run it. The usual setting for scripts and for directories." },
  { mode: 0o640, name: "Shared with a team", note: "You change it, your group reads it, and nobody else sees it. Log files often look like this." },
  { mode: 0o777, name: "Open to all", note: "Anyone on the machine can change or replace this file. It makes errors go away, and that is exactly why it is dangerous. Almost never the right fix." },
];

export function PermissionBuilder() {
  const [mode, setMode] = useState(0o644);
  const digits = [(mode >> 6) & 7, (mode >> 3) & 7, mode & 7];
  const letters = digits.map((digit) => RIGHTS.map((right) => (digit & right.value ? right.letter : "-")).join(""));
  const preset = presets.find((p) => p.mode === mode);
  const say = (digit: number) => {
    const can = RIGHTS.filter((right) => digit & right.value).map((right) => right.file);
    return can.length ? `can ${can.length === 3 ? "read, change and run" : can.join(" and ")} it` : "cannot touch it";
  };

  return (
    <div>
      <p className="font-bold">Tick the rights and watch the letters and the number build themselves.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[22rem] border-separate border-spacing-y-1.5">
          <thead>
            <tr className="text-left text-sm text-muted">
              <th className="font-normal">Who</th>
              {RIGHTS.map((right) => (
                <th key={right.letter} className="px-1 text-center font-normal">
                  {right.name} <span className="font-mono">({right.value})</span>
                </th>
              ))}
              <th className="pl-2 font-normal">Letters</th>
              <th className="font-normal">Digit</th>
            </tr>
          </thead>
          <tbody>
            {WHO.map((who, row) => (
              <tr key={who}>
                <th scope="row" className="pr-2 text-left font-bold">
                  {who}
                </th>
                {RIGHTS.map((right) => {
                  const bit = right.value << ((2 - row) * 3);
                  return (
                    <td key={right.letter} className="text-center">
                      <input type="checkbox" aria-label={`${who}: ${right.name}`} checked={(mode & bit) !== 0} onChange={() => setMode(mode ^ bit)} className="h-6 w-6 cursor-pointer accent-[#2e9b57]" />
                    </td>
                  );
                })}
                <td className="pl-2 font-mono text-lg font-bold tracking-widest">{letters[row]}</td>
                <td>
                  <span key={digits[row]} className="pop inline-block min-w-8 rounded-md bg-ink px-2 text-center font-mono text-lg font-bold text-on-ink">
                    {digits[row]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 grid gap-2 rounded-lg border-2 border-ink bg-[#0b1220] p-4 font-mono text-white sm:grid-cols-2">
        <p>
          <span className="block text-xs text-[#a9b6c9]">what ls -l shows</span>
          <span className="text-xl font-bold">-{letters.join("")}</span>
        </p>
        <p>
          <span className="block text-xs text-[#a9b6c9]">the command that sets it</span>
          <span className="text-xl font-bold text-[#f0a35e]">chmod {digits.join("")} file</span>
        </p>
      </div>

      <p role="status" className={`mt-3 min-h-[5.5em] border-l-8 bg-panel px-4 py-3 ${mode === 0o777 || mode & 0o002 ? "border-pair-brown" : "border-pair-green"}`}>
        The owner {say(digits[0])}. The group {say(digits[1])}. Everyone else {say(digits[2])}.{" "}
        {preset ? <strong>{preset.note}</strong> : mode & 0o002 ? <strong>Everyone else can change this file. That is rarely what you want.</strong> : null}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((p) => (
          <button key={p.mode} aria-pressed={mode === p.mode} onClick={() => setMode(p.mode)} className={`cursor-pointer rounded-md border-2 border-ink px-3 py-1.5 text-base font-bold transition-transform hover:-translate-y-0.5 ${mode === p.mode ? "bg-ink text-on-ink" : "bg-surface"}`}>
            <span className="font-mono">{p.mode.toString(8)}</span> {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---- Reading a real script ----

export const CodeBash = () => (
  <CodeWalk
    title="check-hosts.sh: a script that tells you which machines answer"
    lines={[
      ["#!/bin/bash", "The first line of every script. It tells Linux which program should run the rest. Here that is bash, the standard shell."],
      ["# Check that the important machines answer", "A comment. Anything after # is for humans and is ignored when the script runs. Say why the script exists, not what each command does."],
      ["", ""],
      ['HOSTS="192.168.10.1 192.168.10.5 8.8.8.8"', "A variable: a name that holds a value. No spaces around the equals sign. To add a machine to the check, you change this one line and nothing else."],
      ["", ""],
      ["for host in $HOSTS; do", "A loop. It runs the lines down to done once for each address in the list, and each time the variable host holds the current address."],
      ['  if ping -c 1 -W 1 "$host" > /dev/null; then', "Send one ping and wait at most one second. The output is thrown away into /dev/null, because the script only cares whether ping succeeded. if checks exactly that."],
      ['    echo "$host is up"', "This line runs when the ping got an answer. $host is swapped for the address."],
      ["  else", "Otherwise..."],
      ['    echo "$host is DOWN"', "...this line runs: the machine did not answer within a second."],
      ["  fi", "The end of the if block. It is if written backwards."],
      ["done", "The end of the loop. Three addresses in the list means the block ran three times. With three hundred addresses, the script would be exactly the same length."],
    ]}
  />
);

// ---- Which command? ----

export const LinuxBasicsMatch = () => (
  <SortGame
    prompt="Which command do you reach for?"
    choices={["pwd", "ls -la", "cd ..", "grep", "chmod +x", "sudo", "man"]}
    items={[
      { name: "You are lost and want to know which directory you are in", answer: 0, why: "pwd prints the working directory: the full path of where you are right now." },
      { name: "You want to see every file here, hidden ones included, with sizes and owners", answer: 1, why: "ls lists, -l gives the long view and -a includes the hidden names that start with a dot." },
      { name: "You want to go up one level", answer: 2, why: "Two dots always mean the directory above the one you are in." },
      { name: "A log has 80,000 lines and you only want the ones that say timeout", answer: 3, why: "grep filters text: lines go in and only the matching ones come out." },
      { name: "Your script says Permission denied when you try to run it", answer: 4, why: "The file is missing the right to run. chmod +x adds it." },
      { name: "A command that changes the system says you are not allowed", answer: 5, why: "sudo runs one command as the administrator. Use it for the command that needs it, not for everything." },
      { name: "You have forgotten what an option does", answer: 6, why: "man opens the manual for a command. Looking things up is normal, even after twenty years." },
    ]}
  />
);
