// The practice-terminal exercises: a file tree, a list of small tasks, and a check for each task.
// No React in here, so every exercise can be played through by a test.

import { dir, exists, file, isDir, lookup, modeOf, own, textOf, type Commands, type DirEntry, type Entry, type Result, type Shell } from "./engine.ts";
import { sha256 } from "../../lib/sha256.ts";
import { machine, machineOf, nginxError, tools, type Machine } from "./tools.ts";

export type Mission = {
  goal: string; // what to get done, in plain words
  hint: string; // a nudge that does not give the command away
  show: string; // the command "Show me" types in. The learner still presses Enter.
  learned: string; // one or two sentences shown once it is done
  done: (now: Shell, last: Result) => boolean;
};

export type ShellScenario = {
  label: string; // names the exercise for screen readers
  brief: string;
  files: () => DirEntry; // a fresh file tree, built again on every reset
  options?: { user?: string; host?: string; cwd?: string; groups?: string[] };
  state?: () => Record<string, unknown>;
  commands?: Commands;
  missions: Mission[];
  outro: string;
};

// ---- Helpers for checking what the learner did ----

const HOME = "/home/sam";
const ran = (last: Result, name: string, test: (args: string[]) => boolean = () => true) => last.stages.some((stage) => stage.name === name && test(stage.args));
const flag = (args: string[], letter: string) => args.some((arg) => /^-[A-Za-z]+$/.test(arg) && arg.includes(letter));
const printed = (last: Result) => (last.stdout ? last.stdout.split("\n") : []);
const state = (m: Machine) => () => structuredClone(m) as unknown as Record<string, unknown>;

// ---- The machine every exercise starts from ----

const home = (extra: Record<string, Entry> = {}) =>
  own(
    dir({
      "notes.txt": file("Things to learn this week\n- how to move around\n- how to read a file\n- how to ask for help"),
      "todo.txt": file("renew the domain name\nlabel the patch panel\nbook the Linux exam"),
      ".bashrc": file("# Settings that load every time you open a terminal\nalias ll='ls -l'"),
      Documents: dir({ "cv.txt": file("Sam Rivera\nJunior network engineer\nLearning Linux one command at a time"), "ideas.txt": file("build a home lab\nwrite everything down") }),
      Downloads: dir({}),
      projects: dir({
        "README.md": file("# My projects\nThe website lives in the website directory."),
        website: dir({ "index.html": file("<h1>Hello from netlab</h1>"), "style.css": file("h1 { color: teal; }") }),
      }),
      ...extra,
    }),
    "sam",
  );

const system = (homeDir: DirEntry, extra: Record<string, Entry> = {}) =>
  dir({
    etc: dir({
      hostname: file("netlab"),
      hosts: file("127.0.0.1 localhost\n127.0.1.1 netlab"),
      "os-release": file('PRETTY_NAME="Ubuntu 24.04 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"'),
      passwd: file("root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nsam:x:1000:1000:Sam Rivera:/home/sam:/bin/bash"),
      shadow: file("root:!:20430:0:99999:7:::\nsam:$y$j9T$Qk1...(a long scrambled hash, not the password)...:20430:0:99999:7:::", 0o640, "root", "shadow"),
      ssh: dir({ sshd_config: file("Port 22\nPermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes") }),
    }),
    home: dir({ sam: homeDir }),
    root: dir({}, 0o700),
    tmp: dir({}, 0o777),
    usr: dir({ bin: dir({}) }),
    var: dir({ log: dir({ syslog: file("Dec 10 09:12:44 netlab systemd[1]: Started ssh.service - OpenBSD Secure Shell server.", 0o640, "root", "adm") }), www: dir({}) }),
    ...extra,
  });

// ---- 1. First steps ----

export const firstSteps: ShellScenario = {
  label: "First steps",
  brief: "This is a real command line on a pretend Linux machine called **netlab**. You are logged in as **sam**. Work through the tasks one at a time. If you get stuck, ask for a hint or let it show you the command.",
  files: () => system(home()),
  missions: [
    {
      goal: "Ask the machine who you are logged in as.",
      hint: "The command is two words pushed together into one: who am I.",
      show: "whoami",
      learned: "You are **sam**, an ordinary user. Linux always knows which user is typing, and it decides what you may touch from that.",
      done: (_, last) => ran(last, "whoami"),
    },
    {
      goal: "Find out which directory you are in.",
      hint: "You want it to print the working directory. The command is those three initials.",
      show: "pwd",
      learned: "`/home/sam` is your **home directory**: your own space on the machine. A directory is what Windows and macOS call a folder.",
      done: (_, last) => ran(last, "pwd"),
    },
    {
      goal: "List what is in this directory.",
      hint: "The command is short for list: two letters.",
      show: "ls",
      learned: "`ls` lists names. The blue ones are directories, the plain ones are files.",
      done: (_, last) => ran(last, "ls"),
    },
    {
      goal: "List it again with details, hidden files included.",
      hint: "Add options after the command, with a dash in front. You want `l` for long and `a` for all.",
      show: "ls -la",
      learned: "Options change how a command behaves. A name that starts with a dot, such as `.bashrc`, is hidden until you ask with `-a`.",
      done: (_, last) => ran(last, "ls", (args) => flag(args, "l") && flag(args, "a")),
    },
    {
      goal: "Move into the `projects` directory.",
      hint: "The command is short for change directory. Give it the name of the place to go.",
      show: "cd projects",
      learned: "Look at your prompt: the part before the `$` changed. It always shows where you are, and `~` is short for your home directory.",
      done: (now) => now.cwd.startsWith(`${HOME}/projects`),
    },
    {
      goal: "Go back up to where you came from.",
      hint: "Two dots mean the directory above this one.",
      show: "cd ..",
      learned: "`..` means one level up. `cd` with nothing after it takes you home from anywhere.",
      done: (now) => now.cwd === HOME && (now.env.OLDPWD ?? "").startsWith(`${HOME}/projects`),
    },
    {
      goal: "Read the file `notes.txt`.",
      hint: "`cat` prints a file on the screen. Tell it which file.",
      show: "cat notes.txt",
      learned: "`cat` prints a whole file. Type `cat no` and press Tab next time: the terminal finishes the name for you.",
      done: (_, last) => last.stdout.includes("how to ask for help"),
    },
    {
      goal: "Ask the manual what `ls` can do.",
      hint: "`man` is short for manual. Follow it with the command you want to read about.",
      show: "man ls",
      learned: "Nobody remembers every option. Working engineers look things up with `man` or `--help` every single day.",
      done: (_, last) => ran(last, "man") || last.stages.some((stage) => stage.args.includes("--help")),
    },
  ],
  outro: "That is the core of it: where am I, what is here, go there, read that.",
};

// ---- 2. Files and directories ----

export const files: ShellScenario = {
  label: "Making and moving files",
  brief: "Now change things. Make a directory, put a file in it, copy it, rename it and delete it. Run `ls` or `tree` whenever you want to see the result.",
  files: () => system(home()),
  missions: [
    {
      goal: "Make a directory called `lab`.",
      hint: "`mkdir` is short for make directory.",
      show: "mkdir lab",
      learned: "`mkdir` makes a directory. It says nothing when it works: on Linux, silence means success.",
      done: (now) => isDir(now, `${HOME}/lab`),
    },
    {
      goal: "Make an empty file called `plan.txt` inside `lab`.",
      hint: "`touch` makes an empty file. Give it the path: the directory, a slash, then the file name.",
      show: "touch lab/plan.txt",
      learned: "`lab/plan.txt` is a **path**: it says which directory, then which file. You did not have to go into `lab` first.",
      done: (now) => exists(now, `${HOME}/lab/plan.txt`),
    },
    {
      goal: "Write the line `learn linux` into `lab/plan.txt`.",
      hint: "`echo` prints text. A `>` after it sends that text into a file instead of onto the screen.",
      show: 'echo "learn linux" > lab/plan.txt',
      learned: "`>` sends a command's output into a file. Careful: one `>` replaces whatever the file held before.",
      done: (now) => /learn linux/i.test(textOf(now, `${HOME}/lab/plan.txt`) ?? ""),
    },
    {
      goal: "Add a second line, `practise every day`, without wiping the first.",
      hint: "Two arrows, `>>`, add to the end of a file.",
      show: 'echo "practise every day" >> lab/plan.txt',
      learned: "`>>` adds to the end. Mixing up `>` and `>>` is how people empty a file by accident, so pause before one arrow.",
      done: (now) => {
        const text = textOf(now, `${HOME}/lab/plan.txt`) ?? "";
        return /learn linux/i.test(text) && text.split("\n").filter(Boolean).length >= 2;
      },
    },
    {
      goal: "Make a copy of `lab/plan.txt` called `lab/plan.bak`.",
      hint: "`cp` copies. It takes two things: what to copy, then where the copy goes.",
      show: "cp lab/plan.txt lab/plan.bak",
      learned: "`cp` takes the source first and the destination second. Copy a file before you edit it and you can always go back.",
      done: (now) => exists(now, `${HOME}/lab/plan.bak`) && exists(now, `${HOME}/lab/plan.txt`),
    },
    {
      goal: "Rename `lab/plan.bak` to `lab/old.txt`.",
      hint: "Linux has no rename command. You move the file to a new name with `mv`.",
      show: "mv lab/plan.bak lab/old.txt",
      learned: "`mv` moves, and moving to a new name in the same place is a rename.",
      done: (now) => exists(now, `${HOME}/lab/old.txt`) && !exists(now, `${HOME}/lab/plan.bak`),
    },
    {
      goal: "Delete `lab/old.txt`.",
      hint: "`rm` is short for remove.",
      show: "rm lab/old.txt",
      learned: "There is no recycle bin on the command line. `rm` is for good, so read the line twice before you press Enter.",
      done: (now, last) => last.ok && ran(last, "rm", (args) => args.some((arg) => arg.endsWith("old.txt"))) && !exists(now, `${HOME}/lab/old.txt`),
    },
    {
      goal: "Remove the whole `lab` directory and everything in it.",
      hint: "`rm` refuses to remove a directory unless you add `-r`, which means everything inside as well.",
      show: "rm -r lab",
      learned: "`rm -r` removes a directory with all its contents and does not ask. It is the most dangerous everyday command, so always check the path first.",
      done: (now, last) => last.ok && ran(last, "rm", (args) => args.some((arg) => /(^|\/)lab\/?$/.test(arg))) && !exists(now, `${HOME}/lab`),
    },
  ],
  outro: "You can now make, fill, copy, rename and remove files without a mouse.",
};

// ---- 3. Reading and searching ----

export const ACCESS_LOG = `09:00:12 192.168.10.25 GET /index.html 200
09:00:13 192.168.10.25 GET /style.css 200
09:00:13 192.168.10.25 GET /logo.png 200
09:02:41 203.0.113.7 GET /index.html 200
09:02:42 203.0.113.7 GET /style.css 200
09:03:05 203.0.113.7 GET /pricing.html 200
09:05:17 198.51.100.23 GET /admin 404
09:05:17 198.51.100.23 GET /wp-login.php 404
09:05:18 198.51.100.23 GET /.env 404
09:05:18 198.51.100.23 GET /phpmyadmin 404
09:05:19 198.51.100.23 GET /backup.zip 404
09:05:19 198.51.100.23 GET /config.php 404
09:05:20 198.51.100.23 POST /login 401
09:05:21 198.51.100.23 POST /login 401
09:05:22 198.51.100.23 POST /login 401
09:07:30 192.168.10.25 GET /contact.html 200
09:07:55 192.168.10.25 POST /contact 302
09:08:02 192.168.10.25 GET /thanks.html 200
09:10:44 203.0.113.99 GET /index.html 200
09:10:45 203.0.113.99 GET /style.css 200
09:10:46 203.0.113.99 GET /favicon.ico 404
09:12:03 203.0.113.7 GET /about.html 200
09:12:30 203.0.113.7 GET /team.html 404
09:15:09 198.51.100.23 GET /admin/login 404
09:15:10 198.51.100.23 POST /login 401
09:15:11 198.51.100.23 POST /login 401
09:15:12 198.51.100.23 GET /server-status 403
09:15:13 198.51.100.23 GET /.git/config 404
09:20:27 192.168.10.25 GET /index.html 200
09:20:28 192.168.10.25 GET /pricing.html 200
09:21:14 203.0.113.99 GET /pricing.html 200
09:21:40 203.0.113.99 POST /contact 302
09:21:41 203.0.113.99 GET /thanks.html 200
09:25:00 203.0.113.7 GET /index.html 200
09:25:31 192.168.10.25 GET /reports/q4.pdf 500
09:25:40 192.168.10.25 GET /reports/q4.pdf 500
09:26:02 192.168.10.25 GET /reports/q4.pdf 200
09:30:18 203.0.113.7 GET /contact.html 200
09:30:52 203.0.113.99 GET /about.html 200
09:31:07 192.168.10.25 GET /logout 302`;

const ACCESS_LINES = ACCESS_LOG.split("\n");
const NOT_FOUND = ACCESS_LINES.filter((line) => line.endsWith(" 404")).length;
const NOISY = "198.51.100.23";

export const search: ShellScenario = {
  label: "Reading and searching",
  brief: `The file \`access.log\` in your home directory is a web server's log: one line for every request, ${ACCESS_LINES.length} lines in all. Each line reads time, visitor's address, what they did, which page, and the result code. Real logs run to millions of lines, so nobody reads them top to bottom. You ask questions instead.`,
  files: () => {
    const tree = home({ "access.log": file(ACCESS_LOG) });
    const site = (tree.items.projects as DirEntry).items.website as DirEntry;
    site.items["debug.log"] = file("build started\nbuild finished", 0o644, "sam");
    return system(tree);
  },
  missions: [
    {
      goal: "Show only the first 5 lines of `access.log`.",
      hint: "`head` shows the top of a file. `-n` followed by a number says how many lines.",
      show: "head -n 5 access.log",
      learned: "`head` shows the start of a file. It is the quick way to see what a file looks like before you commit to reading it.",
      done: (_, last) => ran(last, "head") && printed(last).length === 5,
    },
    {
      goal: "Show the last 3 lines.",
      hint: "The opposite of `head` is `tail`.",
      show: "tail -n 3 access.log",
      learned: "Logs grow at the bottom, so `tail` shows what happened most recently. It is the first command most engineers run on a broken server.",
      done: (_, last) => ran(last, "tail") && printed(last).length === 3 && last.stdout.includes("/logout"),
    },
    {
      goal: "Count how many lines the file has.",
      hint: "`wc` is short for word count. With `-l` it counts lines.",
      show: "wc -l access.log",
      learned: `\`wc -l\` counts lines: ${ACCESS_LINES.length} requests. One line per event is what makes logs so easy to count.`,
      done: (_, last) => ran(last, "wc") && last.stdout.trim().startsWith(String(ACCESS_LINES.length)),
    },
    {
      goal: "Show only the lines that contain `404`, the code for page not found.",
      hint: "`grep` prints the lines that contain a word. Give it the word, then the file.",
      show: "grep 404 access.log",
      learned: "`grep` is a filter: lines go in, only the matching ones come out. It is the command you will use most in this whole track.",
      done: (_, last) => ran(last, "grep") && printed(last).length === NOT_FOUND && printed(last).every((line) => line.includes("404")),
    },
    {
      goal: "Count those lines by sending them through a pipe into `wc -l`.",
      hint: "The `|` character is a pipe. Put it between two commands and the output of the first becomes the input of the second.",
      show: "grep 404 access.log | wc -l",
      learned: "The pipe `|` joins small tools into a bigger one: `grep` found the lines and `wc -l` counted them. This idea is the heart of Linux.",
      done: (_, last) => last.stdout.trim() === String(NOT_FOUND) && (ran(last, "wc") || ran(last, "grep", (args) => flag(args, "c"))),
    },
    {
      goal: "Find the visitor that made the most requests. Build it up one pipe at a time: cut out the address column, sort it, count the repeats, then sort by the count.",
      hint: 'Start with `cut -d " " -f 2 access.log` to keep only the second column. Then add `| sort`, then `| uniq -c`, then `| sort -nr` to put the biggest number first.',
      show: 'cut -d " " -f 2 access.log | sort | uniq -c | sort -nr',
      learned: `Four tiny tools, one answer: \`${NOISY}\` sent the most requests, and many of them were for pages such as \`/admin\` and \`/.env\` that do not exist. That is a scanner looking for weak spots.`,
      done: (_, last) => ran(last, "uniq", (args) => flag(args, "c")) && (printed(last)[0] ?? "").includes(NOISY),
    },
    {
      goal: "Save the 404 lines into a new file called `errors.txt`.",
      hint: "You already know both halves: the `grep` from before, and `>` to send output into a file.",
      show: "grep 404 access.log > errors.txt",
      learned: "Output that would have gone to the screen went into a file. Now you can attach `errors.txt` to a ticket.",
      done: (now) => (textOf(now, `${HOME}/errors.txt`) ?? "").split("\n").filter((line) => line.includes("404")).length === NOT_FOUND,
    },
    {
      goal: "Find every file whose name ends in `.log`, anywhere under your home directory.",
      hint: "`find` searches for names. Give it where to start, then `-name` and a pattern in quotes. `*` stands for anything.",
      show: 'find ~ -name "*.log"',
      learned: "`find` looks for files by name. `grep` looks inside files. Mixing the two up is the most common beginner slip.",
      done: (_, last) => ran(last, "find", (args) => args.includes("-name") || args.includes("-iname")) && last.stdout.includes("debug.log"),
    },
  ],
  outro: "You just did real log analysis: slice, filter, count and rank.",
};

// ---- 4. Users and permissions ----

export const permissions: ShellScenario = {
  label: "Permissions",
  brief: "Every file has an owner and a set of permissions that say who may read it, change it or run it. Here you will hit `Permission denied` on purpose, work out why, and fix it the right way.",
  files: () =>
    system(
      home({
        "deploy.sh": file('#!/bin/bash\n# Copy the website to where the web server looks\necho "Deploying the website..."\ncp -r projects/website /tmp/live\necho "Done. The site is live."'),
        "secrets.txt": file("wifi: sunflower-cable-42\nrouter admin: change-me-today"),
      }),
    ),
  missions: [
    {
      goal: "Look at the permissions of the files here.",
      hint: "The long view of `ls` shows them.",
      show: "ls -l",
      learned: "The first column is the permissions. After the first character come three groups of `rwx`: for the **owner**, the **group**, and **everyone else**. A dash means that right is missing.",
      done: (_, last) => ran(last, "ls", (args) => flag(args, "l")),
    },
    {
      goal: "Try to run the script `deploy.sh`.",
      hint: "To run a file in the directory you are in, put `./` in front of its name.",
      show: "./deploy.sh",
      learned: "`Permission denied`: the file has no `x`, so Linux refuses to run it as a program. Nothing is broken. A right is missing.",
      done: (_, last) => !last.ok && ran(last, "./deploy.sh"),
    },
    {
      goal: "Give the script permission to run.",
      hint: "`chmod` changes permissions. `+x` adds the right to run.",
      show: "chmod +x deploy.sh",
      learned: "`chmod +x` added the `x`. Run `ls -l` and the script now shows `rwx` for you, in green.",
      done: (now) => ((modeOf(now, `${HOME}/deploy.sh`) ?? 0) & 0o100) !== 0,
    },
    {
      goal: "Run it again.",
      hint: "The same line as before: `./` and the name.",
      show: "./deploy.sh",
      learned: "It runs. The fix was one specific right on one specific file, which is always the goal.",
      done: (_, last) => last.ok && ran(last, "./deploy.sh"),
    },
    {
      goal: "`secrets.txt` can be read by every user on this machine. Change it so only you can read and write it.",
      hint: "Each digit is read 4 + write 2 + run 1. You want 6 for yourself and 0 for the group and for everyone else.",
      show: "chmod 600 secrets.txt",
      learned: "`600` means the owner reads and writes, and nobody else gets anything. Private keys and password files should always look like this.",
      done: (now) => modeOf(now, `${HOME}/secrets.txt`) === 0o600,
    },
    {
      goal: "Try to read `/etc/shadow`, where the system keeps the scrambled passwords.",
      hint: "Read it the way you read any file, with `cat`.",
      show: "cat /etc/shadow",
      learned: "Denied again, and this time that is the system working. Ordinary users must never see that file.",
      done: (_, last) => !last.ok && ran(last, "cat", (args) => args.includes("/etc/shadow")),
    },
    {
      goal: "Read it as the administrator.",
      hint: "`sudo` in front of a command runs that one command as the administrator.",
      show: "sudo cat /etc/shadow",
      learned: "`sudo` runs one command as **root**, the all-powerful administrator account, and writes it in a log. Use it for the single command that needs it, never out of habit.",
      done: (_, last) => last.ok && last.stages.some((stage) => stage.sudo && stage.name === "cat" && stage.args.includes("/etc/shadow")),
    },
    {
      goal: "Check who you are when you use `sudo`.",
      hint: "You already know `whoami`. Put `sudo` in front of it.",
      show: "sudo whoami",
      learned: "For that one command you were **root**. Root can read, change and delete anything, which is exactly why you borrow it one command at a time.",
      done: (_, last) => last.stages.some((stage) => stage.sudo && stage.name === "whoami"),
    },
  ],
  outro: "You can now read permissions, fix them precisely, and tell a real problem from the system protecting itself.",
};

// ---- 5. Processes and services ----

export const processes: ShellScenario = {
  label: "Processes and services",
  brief: "The machine feels slow, and the website it should be serving is down. Two separate problems: a program that will not stop, and a service that never started.",
  files: () => system(home({ "backup-old.sh": file("#!/bin/bash\n# an old script somebody forgot about", 0o755), "report.py": file("print('weekly report')") })),
  commands: { ...tools.processes, ...tools.services },
  state: state(
    machine({
      procs: [
        { pid: 1, user: "root", cpu: 0, mem: 0.3, cmd: "/sbin/init" },
        { pid: 612, user: "root", cpu: 0, mem: 0.2, cmd: "/usr/sbin/sshd -D" },
        { pid: 688, user: "root", cpu: 0, mem: 0.1, cmd: "/usr/sbin/cron -f" },
        { pid: 1480, user: "sam", cpu: 0, mem: 0.1, cmd: "-bash" },
        { pid: 2317, user: "sam", cpu: 98.7, mem: 0.4, cmd: "/bin/bash ./backup-old.sh" },
        { pid: 2390, user: "sam", cpu: 0.1, mem: 1.2, cmd: "python3 report.py" },
      ],
      services: {
        ssh: { about: "OpenBSD Secure Shell server", active: true, enabled: true, port: 22 },
        cron: { about: "Regular background program processing daemon", active: true, enabled: true },
        nginx: {
          about: "A high performance web server and a reverse proxy server",
          active: false,
          enabled: false,
          port: 80,
          log: ["Dec 12 09:58:02 netlab systemd[1]: Stopped nginx.service - A high performance web server and a reverse proxy server."],
        },
      },
    }),
  ),
  missions: [
    {
      goal: "List every program running on the machine.",
      hint: "`ps` lists processes. Add `aux` to see everybody's, not only your own.",
      show: "ps aux",
      learned: "A running program is called a **process**, and each one has a number, its **PID**. The `%CPU` column shows who is working hardest.",
      done: (_, last) => ran(last, "ps", (args) => args.some((arg) => /^-?[aeuxf]+$/.test(arg))),
    },
    {
      goal: "See the busiest processes with `top`.",
      hint: "The command is just `top`.",
      show: "top",
      learned: "`top` sorts by CPU, busiest first. Process **2317**, an old backup script, is using almost a whole processor on its own.",
      done: (_, last) => ran(last, "top") || ran(last, "htop"),
    },
    {
      goal: "Stop that process.",
      hint: "`kill` followed by the PID asks a process to stop.",
      show: "kill 2317",
      learned: "`kill` sends a polite request to stop. `kill -9` is the last resort for a process that ignores you, because it gets no chance to tidy up.",
      done: (now) => !machineOf(now).procs.some((proc) => proc.pid === 2317),
    },
    {
      goal: "Now the website. Check the state of the `nginx` service.",
      hint: "`systemctl` manages services. Ask it for the `status` of `nginx`.",
      show: "systemctl status nginx",
      learned: "A **service** is a program the system keeps running in the background. This one says `inactive (dead)`: it is not running, and it is `disabled`, so it does not start at boot either.",
      done: (_, last) => ran(last, "systemctl", (args) => args[0] === "status" && /nginx/.test(args[1] ?? "")),
    },
    {
      goal: "Start it.",
      hint: "Same command, with `start`. Changing a service needs the administrator.",
      show: "sudo systemctl start nginx",
      learned: "`start` runs it now. No output means it worked, and `systemctl status nginx` will now say `active (running)`.",
      done: (now) => machineOf(now).services.nginx.active,
    },
    {
      goal: "Make it start by itself after every reboot.",
      hint: "`start` is for now. `enable` is for every boot.",
      show: "sudo systemctl enable nginx",
      learned: "`start` and `enable` are different things. Forgetting `enable` is why a service works all week and vanishes after the next reboot.",
      done: (now) => machineOf(now).services.nginx.enabled,
    },
    {
      goal: "Read what the service wrote in the system log.",
      hint: "`journalctl -u` followed by a service name shows that service's log.",
      show: "journalctl -u nginx",
      learned: "`journalctl -u` shows one service's log. When a service refuses to start, the reason is nearly always written here.",
      done: (_, last) => ran(last, "journalctl", (args) => args.some((arg) => /nginx/.test(arg))),
    },
  ],
  outro: "The runaway process is gone and the web server is up, now and after the next reboot.",
};

// ---- 6. Installing software ----

export const packages: ShellScenario = {
  label: "Installing software",
  brief: "On Linux you do not hunt for installers on websites. A **package manager** downloads software from a trusted store, installs it and keeps it updated. This machine uses `apt`, the one on Ubuntu and Debian.",
  files: () => system(home()),
  commands: tools.packages,
  state: state(machine()),
  missions: [
    {
      goal: "Try to run `tree`, a tool that draws directories.",
      hint: "Just type its name.",
      show: "tree",
      learned: "Not installed, and the system even tells you how to get it. Read error messages: they are often the answer.",
      done: (_, last) => !last.ok && ran(last, "tree"),
    },
    {
      goal: "Refresh the machine's list of available software.",
      hint: "`apt update` downloads the latest list. It changes the system, so it needs `sudo`.",
      show: "sudo apt update",
      learned: "`apt update` installs nothing. It only fetches the current catalogue, so the machine knows what exists and what has a newer version.",
      done: (now) => machineOf(now).apt.fresh,
    },
    {
      goal: "Install `tree`.",
      hint: "`apt install` followed by the package name, with `sudo`.",
      show: "sudo apt install tree",
      learned: "One line: found, downloaded, checked and installed. The package came from your distribution's own store, which is far safer than a random download.",
      done: (now) => machineOf(now).apt.installed.includes("tree"),
    },
    {
      goal: "Run `tree` now.",
      hint: "The same thing that failed a minute ago.",
      show: "tree",
      learned: "The command exists now. That is all installing means: new programs appear on your path.",
      done: (_, last) => last.ok && ran(last, "tree"),
    },
    {
      goal: "Install every waiting update.",
      hint: "`apt upgrade` installs newer versions of what you already have.",
      show: "sudo apt upgrade",
      learned: "Most break-ins use a hole that already had a fix waiting. `sudo apt update` then `sudo apt upgrade` is the cheapest security work you will ever do.",
      done: (now) => machineOf(now).apt.fresh && machineOf(now).apt.pending === 0,
    },
    {
      goal: "Remove `tree` again.",
      hint: "The opposite of `install` is `remove`.",
      show: "sudo apt remove tree",
      learned: "Software you do not need is software you still have to patch. Remove what you do not use.",
      done: (now, last) => ran(last, "apt", (args) => args.includes("remove") || args.includes("purge")) && !machineOf(now).apt.installed.includes("tree"),
    },
  ],
  outro: "Update, install, upgrade, remove: that is software management on every Debian and Ubuntu machine.",
};

// ---- 7. A first script ----

export const scripting: ShellScenario = {
  label: "A first script",
  brief: "A script is a text file of commands that run top to bottom, exactly as if you had typed them. `backup.sh` is already in your home directory. Read it, run it, improve it, then write one of your own.",
  files: () => system(home({ "backup.sh": file('#!/bin/bash\n# Keep a spare copy of my notes\nmkdir -p backups\ncp notes.txt backups/\necho "Backup finished"') })),
  missions: [
    {
      goal: "Read `backup.sh` before you run it.",
      hint: "It is a text file. Print it with `cat`.",
      show: "cat backup.sh",
      learned: "Always read a script before running it. The first line, `#!/bin/bash`, says which program should run the rest. Lines that start with `#` are notes for humans.",
      done: (_, last) => last.stdout.includes("#!/bin/bash"),
    },
    {
      goal: "Run it by handing it to `bash`.",
      hint: "`bash` followed by the file name runs the commands inside.",
      show: "bash backup.sh",
      learned: "Three commands ran one after another. Nothing in a script is magic: it is the same commands you already know.",
      done: (now, last) => last.ok && ran(last, "bash") && exists(now, `${HOME}/backups/notes.txt`),
    },
    {
      goal: "Check that the backup really exists.",
      hint: "List the `backups` directory.",
      show: "ls backups",
      learned: "Trust, then check. A script that printed a happy message has not proved anything until you look.",
      done: (_, last) => ran(last, "ls") && last.stdout.includes("notes.txt") && !last.stdout.includes("todo.txt"),
    },
    {
      goal: "Turn it into a program you can run by name.",
      hint: "It needs the right to run: `chmod` with `+x`.",
      show: "chmod +x backup.sh",
      learned: "With `x` set, the file is a program. The `#!/bin/bash` line now matters: it tells Linux what should run it.",
      done: (now) => ((modeOf(now, `${HOME}/backup.sh`) ?? 0) & 0o100) !== 0,
    },
    {
      goal: "Run it as a program.",
      hint: "Put `./` in front of the name, which means in this directory.",
      show: "./backup.sh",
      learned: "`./` is needed because Linux only looks for commands in a few system directories, not in the one you happen to be in. That is a safety feature.",
      done: (_, last) => last.ok && ran(last, "./backup.sh"),
    },
    {
      goal: "Teach it something new: add a line to the script that also copies `todo.txt` into `backups`.",
      hint: "Use `echo` with `>>` to add a line to the end of the file. Put the new line in single quotes.",
      show: "echo 'cp todo.txt backups/' >> backup.sh",
      learned: "You edited a program by adding one line of text. On a real system you would use an editor such as `nano`, and the result is the same.",
      done: (now) => /todo\.txt/.test(textOf(now, `${HOME}/backup.sh`) ?? "") && (textOf(now, `${HOME}/backup.sh`) ?? "").startsWith("#!/bin/bash"),
    },
    {
      goal: "Run it again and make sure both files are backed up.",
      hint: "Run the script, then list `backups`. You can join two commands with `&&`.",
      show: "./backup.sh && ls backups",
      learned: "`&&` means run the second command only if the first one worked. Both files are there.",
      done: (now) => exists(now, `${HOME}/backups/todo.txt`) && exists(now, `${HOME}/backups/notes.txt`),
    },
    {
      goal: "Write your own: make `hello.sh` that prints a greeting, then run it.",
      hint: "`echo` a command in single quotes into a new file with `>`, then run the file with `bash`.",
      show: "echo 'echo \"Hello from $USER\"' > hello.sh && bash hello.sh",
      learned: "`$USER` is a **variable**: the shell swapped it for your user name when the script ran. Single quotes kept it from being swapped too early.",
      done: (_, last) => last.ok && last.stdout.trim() !== "" && (ran(last, "bash", (args) => /hello\.sh$/.test(args[0] ?? "")) || ran(last, "./hello.sh")),
    },
  ],
  outro: "You read a script, ran it two ways, changed it and wrote your own. That is automation.",
};

// ---- 8. Lock down a server ----

export const firewall: ShellScenario = {
  label: "Lock down a server",
  brief: "You have just been handed **web01**, a web server on the internet. Nobody has hardened it. First find out what it is offering to the world, then close everything it does not need.",
  files: () => {
    const tree = system(home());
    (tree.items.etc as DirEntry).items.hostname = file("web01");
    return tree;
  },
  options: { host: "web01" },
  commands: { ...tools.firewall, ...tools.services },
  state: state(
    machine({
      services: {
        ssh: { about: "OpenBSD Secure Shell server", active: true, enabled: true, port: 22 },
        telnet: { about: "Telnet remote login server", active: true, enabled: true, port: 23 },
        nginx: { about: "A high performance web server and a reverse proxy server", active: true, enabled: true, port: 80 },
        mysql: { about: "MySQL Community Server", active: true, enabled: true, port: 3306 },
      },
    }),
  ),
  missions: [
    {
      goal: "List the services that are listening for connections.",
      hint: "`ss -tulpn` lists listening ports. With `sudo` it also names the program behind each one.",
      show: "sudo ss -tulpn",
      learned: "Every line is a door into this machine. `0.0.0.0` means the door faces every network, the internet included. Four doors are open: 22, 23, 80 and 3306.",
      done: (_, last) => ran(last, "ss"),
    },
    {
      goal: "Port 23 is Telnet, which sends every password as readable text. Stop it, and stop it starting again at boot.",
      hint: "`systemctl stop` stops a service now and `systemctl disable` keeps it off after a reboot. `disable --now` does both.",
      show: "sudo systemctl disable --now telnet",
      learned: "A service that is not running cannot be attacked. Turning off what you do not need is the oldest rule in hardening.",
      done: (now) => !machineOf(now).services.telnet.active && !machineOf(now).services.telnet.enabled,
    },
    {
      goal: "Check the firewall.",
      hint: "This machine's firewall tool is `ufw`. Ask for its `status`.",
      show: "sudo ufw status",
      learned: "`inactive`: there is no firewall at all, so every listening port is reachable by anyone.",
      done: (_, last) => ran(last, "ufw", (args) => args[0] === "status"),
    },
    {
      goal: "Before you turn it on, allow SSH. Otherwise you lock yourself out.",
      hint: "`ufw allow` followed by a port and protocol, such as `22/tcp`.",
      show: "sudo ufw allow 22/tcp",
      learned: "You manage this server over SSH. A firewall that blocks port 22 cuts the branch you are sitting on, so this rule always goes in first.",
      done: (now) => machineOf(now).fw.rules.some((rule) => rule.action === "allow" && rule.port?.startsWith("22") && !rule.from),
    },
    {
      goal: "Allow the website: ports 80 and 443.",
      hint: "Two more `allow` rules. You can join commands with `&&`.",
      show: "sudo ufw allow 80/tcp && sudo ufw allow 443/tcp",
      learned: "80 is HTTP and 443 is HTTPS. These are the only doors the public needs.",
      done: (now) => ["80", "443"].every((port) => machineOf(now).fw.rules.some((rule) => rule.action === "allow" && rule.port?.split("/")[0] === port)),
    },
    {
      goal: "Turn the firewall on.",
      hint: "`ufw enable`.",
      show: "sudo ufw enable",
      learned: "From now on anything you did not allow is dropped. That is **default deny**, and it is how every good firewall is built.",
      done: (now) => machineOf(now).fw.on,
    },
    {
      goal: "Read the finished rule list.",
      hint: "Ask for the status again. Add `verbose` to see the default policy as well.",
      show: "sudo ufw status verbose",
      learned: "The database on port 3306 is still running, but it has no rule, so the firewall drops every outside connection to it. The web server on this same machine can still reach it.",
      done: (now, last) => machineOf(now).fw.on && ran(last, "ufw", (args) => args[0] === "status"),
    },
  ],
  outro: "Four open doors became three deliberate ones, and the dangerous one is gone for good.",
};

// ---- 9. Read the logs after a break-in ----

const failed = (second: number, pid: number, user: string, from: string, port: number, known = false) =>
  `Dec 11 03:${String(14 + Math.floor(second / 60)).padStart(2, "0")}:${String(second % 60).padStart(2, "0")} web01 sshd[${pid}]: Failed password for ${known ? "" : "invalid user "}${user} from ${from} port ${port} ssh2`;

const GUESSES = [
  "root",
  "admin",
  "root",
  "test",
  "ubuntu",
  "root",
  "oracle",
  "admin",
  "postgres",
  "root",
  "pi",
  "guest",
  "root",
  "deploy",
  "admin",
  "ftpuser",
  "root",
  "www",
  "backup",
  "root",
  "backup",
  "backup",
  "backup",
  "backup",
];
const ATTACKER = "203.0.113.50";

export const AUTH_LOG = [
  "Dec 11 02:58:41 web01 sshd[2101]: Accepted publickey for sam from 192.168.10.25 port 51844 ssh2",
  "Dec 11 02:58:41 web01 sshd[2101]: pam_unix(sshd:session): session opened for user sam(uid=1000) by (uid=0)",
  "Dec 11 03:02:10 web01 sudo:      sam : TTY=pts/0 ; PWD=/home/sam ; USER=root ; COMMAND=/usr/bin/apt update",
  "Dec 11 03:09:26 web01 sshd[2188]: Failed password for sam from 192.168.10.31 port 50210 ssh2",
  "Dec 11 03:09:33 web01 sshd[2188]: Accepted password for sam from 192.168.10.31 port 50210 ssh2",
  ...GUESSES.map((user, i) => failed(7 + i * 8, 2231 + i * 3, user, ATTACKER, 40022 + i * 23, user === "root" || user === "backup")),
  "Dec 11 03:17:21 web01 sshd[2306]: Accepted password for backup from 203.0.113.50 port 40597 ssh2",
  "Dec 11 03:17:21 web01 sshd[2306]: pam_unix(sshd:session): session opened for user backup(uid=1002) by (uid=0)",
  "Dec 11 03:21:30 web01 sshd[2340]: Failed password for root from 198.51.100.77 port 33210 ssh2",
  "Dec 11 03:21:34 web01 sshd[2340]: Failed password for root from 198.51.100.77 port 33210 ssh2",
  "Dec 11 03:21:39 web01 sshd[2342]: Failed password for invalid user admin from 198.51.100.77 port 33254 ssh2",
  "Dec 11 03:40:12 web01 sshd[2306]: pam_unix(sshd:session): session closed for user backup",
  "Dec 11 07:30:02 web01 sshd[2977]: Accepted publickey for sam from 192.168.10.25 port 52011 ssh2",
].join("\n");

const FAILED = AUTH_LOG.split("\n").filter((line) => line.includes("Failed password")).length;

export const logs: ShellScenario = {
  label: "Read the logs",
  brief: "It is morning and the monitoring on **web01** shows a burst of login attempts overnight. The login log is `/var/log/auth.log`. Work out what happened, whether anyone got in, and contain it.",
  files: () => {
    const tree = system(home());
    (tree.items.etc as DirEntry).items.hostname = file("web01");
    ((tree.items.var as DirEntry).items.log as DirEntry).items["auth.log"] = file(AUTH_LOG, 0o640, "root", "adm");
    return tree;
  },
  options: { host: "web01", groups: ["adm", "sudo"] },
  commands: { ...tools.firewall, ...tools.accounts, ...tools.services },
  state: state(
    machine({
      fw: {
        on: true,
        rules: [
          { action: "allow", port: "22/tcp" },
          { action: "allow", port: "80/tcp" },
          { action: "allow", port: "443/tcp" },
        ],
      },
      services: {
        ssh: { about: "OpenBSD Secure Shell server", active: true, enabled: true, port: 22 },
        nginx: { about: "A high performance web server and a reverse proxy server", active: true, enabled: true, port: 80 },
      },
    }),
  ),
  missions: [
    {
      goal: "Look at the most recent lines of the login log.",
      hint: "`tail` shows the end of a file. The file is `/var/log/auth.log`.",
      show: "tail /var/log/auth.log",
      learned: "Each line is one event: when, which machine, which program, and what happened. `Accepted` is a successful login and `Failed password` is a wrong guess.",
      done: (_, last) => ran(last, "tail", (args) => args.some((arg) => arg.endsWith("auth.log"))),
    },
    {
      goal: "Count the failed password attempts.",
      hint: "`grep -c` counts matching lines. Put the two words in quotes so they stay together.",
      show: 'grep -c "Failed password" /var/log/auth.log',
      learned: `${FAILED} wrong passwords in one night. One or two is a person mistyping. Dozens in a few minutes is a machine guessing: a **brute-force attack**.`,
      done: (_, last) => last.stdout.trim() === String(FAILED),
    },
    {
      goal: "Find out which addresses the failures came from, and how many each.",
      hint: 'Pipe the failed lines into `grep -o "from [0-9.]*"` to keep only the address, then `sort`, then `uniq -c`, then `sort -nr`.',
      show: 'grep "Failed password" /var/log/auth.log | grep -o "from [0-9.]*" | sort | uniq -c | sort -nr',
      learned: `Nearly all of them came from \`${ATTACKER}\`. The single failure from \`192.168.10.31\` is a colleague who mistyped once and then got in. Counting is how you tell an attack from a slip.`,
      done: (_, last) => ran(last, "uniq", (args) => flag(args, "c")) && (printed(last)[0] ?? "").includes(ATTACKER),
    },
    {
      goal: "The big question: did the attacker ever get in? Search for accepted logins.",
      hint: "Successful logins contain the word `Accepted`.",
      show: "grep Accepted /var/log/auth.log",
      learned: `Yes. At 03:17 a **password** login for the account \`backup\` was accepted from \`${ATTACKER}\`. The guessing worked, so this is no longer noise. It is an incident.`,
      done: (_, last) => ran(last, "grep") && last.stdout.includes(`Accepted password for backup from ${ATTACKER}`),
    },
    {
      goal: "Block that address at the firewall. The rule must go in front of the others to have any effect.",
      hint: "A firewall reads its rules top to bottom and stops at the first match. `ufw insert 1` puts a rule at the top. The rule itself is `deny from` and the address.",
      show: `sudo ufw insert 1 deny from ${ATTACKER}`,
      learned: "Order matters. A plain `ufw deny` would have landed below `allow 22/tcp`, and the attacker's next connection would have matched the allow rule first.",
      done: (now) => {
        const first = machineOf(now).fw.rules[0];
        return first?.action === "deny" && first.from === ATTACKER && !first.port;
      },
    },
    {
      goal: "Lock the account that was broken into.",
      hint: "`passwd -l` followed by an account name locks its password.",
      show: "sudo passwd -l backup",
      learned: "The password is burned: the attacker knows it. Locking the account stops it being used from any other address as well.",
      done: (now) => machineOf(now).locked.includes("backup"),
    },
    {
      goal: "Confirm the block is first in the list.",
      hint: "`ufw status numbered` shows the rules in the order they are checked.",
      show: "sudo ufw status numbered",
      learned: "Verified. What no command does for you comes next: tell your team, write down what you saw and when, and find out what that account did while it was logged in.",
      done: (_, last) => ran(last, "ufw", (args) => args[0] === "status" && args[1] === "numbered"),
    },
  ],
  outro: "You found the attack, proved the break-in, and contained it in seven commands.",
};

// ---- Helpers for the later Linux modules ----

// Everything the last command put on the screen, errors included.
const said = (last: Result) => last.lines.map((line) => line.map((seg) => seg.text).join("")).join("\n");
const big = (text: string, size: number): Entry => ({ ...file(text), size }) as Entry;
const GROUPS = "root:x:0:\nadm:x:4:sam\nsudo:x:27:sam\nwww-data:x:33:\nsam:x:1000:";
const withEtc = (tree: DirEntry, extra: Record<string, Entry>) => {
  Object.assign((tree.items.etc as DirEntry).items, extra);
  return tree;
};
const groupLine = (now: Shell, name: string) =>
  textOf(now, "/etc/group")
    ?.split("\n")
    .find((line) => line.startsWith(`${name}:`)) ?? "";

// ---- 22. Command line power tools ----

export const shortcuts: ShellScenario = {
  label: "Wildcards and aliases",
  brief: "Your home directory is a mess of reports and photos. Use **wildcards** to pick out groups of files without typing every name, then save yourself some typing for good with an **alias**.",
  files: () =>
    system(
      home({
        "report-jan.txt": file("January: 41 tickets closed"),
        "report-feb.txt": file("February: 38 tickets closed"),
        "report-mar.txt": file("March: 52 tickets closed"),
        "report-q1.csv": file("month,closed\njan,41\nfeb,38\nmar,52"),
        "photo1.jpg": file("(a photo)"),
        "photo2.jpg": file("(a photo)"),
        "photo10.jpg": file("(a photo)"),
        archive: dir({}),
      }),
    ),
  missions: [
    {
      goal: "List only the files whose names end in `.txt`.",
      hint: "`*` matches any run of characters, so `*.txt` matches every name that ends in .txt.",
      show: "ls *.txt",
      learned: "The shell expanded `*.txt` into every matching name **before** `ls` ran. `ls` never saw the star. That is true of every command: wildcards are the shell's job.",
      done: (_, last) => ran(last, "ls") && last.stdout.includes("report-feb.txt") && !last.stdout.includes("jpg") && !last.stdout.includes("archive"),
    },
    {
      goal: "List `photo1.jpg` and `photo2.jpg` but not `photo10.jpg`.",
      hint: "`?` matches exactly one character. `photo?.jpg` needs one character between photo and .jpg.",
      show: "ls photo?.jpg",
      learned: "`?` is one character, no more and no fewer, so `photo10.jpg` with its two digits does not match. `[12]` would also work: it means one character that is 1 or 2.",
      done: (_, last) => ran(last, "ls") && last.stdout.includes("photo2.jpg") && !last.stdout.includes("photo10"),
    },
    {
      goal: "Copy every report, the .txt ones and the .csv, into `archive` with one command.",
      hint: "All four names start with `report-`. Put a star after that, then give the directory to copy into.",
      show: "cp report-* archive/",
      learned: "One pattern, four files. With forty reports the command would be the same length. Check a pattern with `ls` before you hand it to `rm`: `ls report-*` first, then `rm report-*`.",
      done: (now) => ["report-jan.txt", "report-q1.csv"].every((name) => exists(now, `${HOME}/archive/${name}`)),
    },
    {
      goal: "Make an alias called `la` that runs `ls -la`.",
      hint: "`alias name='command'`. No spaces around the equals sign, and keep the quotes.",
      show: "alias la='ls -la'",
      learned: "Now typing `la` runs `ls -la`. An alias typed at the prompt lasts until the terminal closes. To keep it, add the same line to `~/.bashrc`, as the `ll` alias already is.",
      done: (now) => (now.aliases.la ?? "").replace(/\s+/g, " ").trim() === "ls -la",
    },
    {
      goal: "Ask the shell what `la` really is.",
      hint: "`type` followed by a name says whether it is an alias, a builtin or a program on disk.",
      show: "type la",
      learned: "`type` is how you find out why a command behaves oddly: sometimes the name you typed is an alias somebody set up years ago.",
      done: (_, last) => ran(last, "type", (args) => args.includes("la")) && last.stdout.includes("aliased"),
    },
  ],
  outro: "Wildcards pick out files by pattern, and aliases shorten what you type every day. Press the up arrow to bring back an earlier command, and Tab to finish a name.",
};

const NGINX_CONF = "user www-data;\nworker_processes auto;\ninclude /etc/nginx/sites-enabled/*;";
export const finding: ShellScenario = {
  label: "Finding files",
  brief: "A colleague left in a hurry. Somewhere on **web01** there is a config file with the old database password in it, a huge leftover file, and a backups directory nobody can find. Track them all down.",
  files: () => {
    const tree = withEtc(
      system(
        home({
          projects: dir({
            "README.md": file("# My projects"),
            shop: dir({ "settings.py": file("DEBUG = False\nDB_PASSWORD = 'Winter2024'"), "app.py": file("print('shop')") }),
            "old-site": dir({ "config.php": file("<?php $db = 'localhost';") }),
          }),
        }),
      ),
      {
        hostname: file("web01"),
        nginx: dir({ "nginx.conf": file(NGINX_CONF), "mime.types": file("types { text/html html; }"), "sites-enabled": dir({ "shop.conf": file("server { listen 80; }") }) }),
        "ssh-backup": dir({ sshd_config: file("Port 22") }),
      },
    );
    Object.assign((tree.items.var as DirEntry).items, {
      tmp: dir({ "core.dump": big("(a crash dump)", 6.2 * 2 ** 30), "session.txt": file("abc") }, 0o777),
      backups: dir({ "site-2026-12-01.tar.gz": big("(an archive)", 220 * 2 ** 20) }),
    });
    return tree;
  },
  options: { host: "web01" },
  missions: [
    {
      goal: "Find every file under `/etc/nginx` whose name ends in `.conf`.",
      hint: "`find` takes a starting directory, then `-name` and a pattern. Put the pattern in quotes.",
      show: 'find /etc/nginx -name "*.conf"',
      learned: "`find` walked every directory below `/etc/nginx` and printed the full path of each match. The quotes stop the shell expanding the star itself, so `find` gets the pattern.",
      done: (_, last) => ran(last, "find") && last.stdout.includes("/etc/nginx/sites-enabled/shop.conf"),
    },
    {
      goal: "Find the directory called `backups`, wherever it is under `/var`.",
      hint: "`-type d` means directories only. Add `-name backups`.",
      show: "find /var -type d -name backups",
      learned: "`-type d` for directories, `-type f` for files. Tests you put side by side must all be true, so this means: a directory, and called backups.",
      done: (_, last) => ran(last, "find") && printed(last).includes("/var/backups"),
    },
    {
      goal: "Find any file under `/var` bigger than 1 GB.",
      hint: "`-size +1G` means more than one gigabyte. `-size +100M` would mean more than 100 megabytes.",
      show: "find /var -size +1G",
      learned: "A 6 GB crash dump in `/var/tmp`, left behind by a program that fell over. This is the first command to reach for when a disk is suddenly full.",
      done: (_, last) => ran(last, "find") && last.stdout.includes("/var/tmp/core.dump"),
    },
    {
      goal: "Search inside every file in `projects` for the word `PASSWORD`, and list only the names of the files that contain it.",
      hint: "`grep -r` searches a whole directory. `-l` prints file names instead of the matching lines.",
      show: "grep -rl PASSWORD projects",
      learned: "`find` searches names, `grep -r` searches what is inside. A password written into a code file is a real finding: it belongs in a secrets store, and this one should be changed today.",
      done: (_, last) => ran(last, "grep", (args) => flag(args, "r")) && last.stdout.includes("settings.py"),
    },
    {
      goal: "Find out where the program `ls` lives on disk.",
      hint: "`which` searches the directories in your PATH and prints the first match.",
      show: "which ls",
      learned: "Commands are files too, mostly in `/usr/bin`. `which` answers the question: when I type this name, which file runs?",
      done: (_, last) => ran(last, "which") && last.stdout.includes("/usr/bin/ls"),
    },
  ],
  outro: "find for names, sizes and types. grep -r for what is inside. which for commands.",
};

const HOSTS_CSV = "web01,10.0.0.11,ubuntu\nweb02,10.0.0.12,ubuntu\ndb01,10.0.0.21,rocky\nmail01,10.0.0.31,ubuntu\nbackup01,10.0.0.41,debian";
const WEB_LOG = [
  '203.0.113.50 - - [12/Dec/2026:09:00:01] "GET / HTTP/1.1" 200 512',
  '198.51.100.7 - - [12/Dec/2026:09:00:03] "GET /shop HTTP/1.1" 200 2048',
  '203.0.113.50 - - [12/Dec/2026:09:00:04] "GET /wp-login.php HTTP/1.1" 404 128',
  '203.0.113.50 - - [12/Dec/2026:09:00:04] "GET /.env HTTP/1.1" 404 128',
  '192.0.2.44 - - [12/Dec/2026:09:00:09] "GET / HTTP/1.1" 200 512',
  '203.0.113.50 - - [12/Dec/2026:09:00:05] "GET /admin HTTP/1.1" 404 128',
  '198.51.100.7 - - [12/Dec/2026:09:01:12] "GET /cart HTTP/1.1" 200 1024',
  '203.0.113.50 - - [12/Dec/2026:09:00:06] "GET /backup.zip HTTP/1.1" 404 128',
].join("\n");
export const textTools: ShellScenario = {
  label: "Text tools",
  brief: "Two files to make sense of: `hosts.csv`, a list of servers, and `access.log`, from a web server. Pull out columns, count things and change text, without opening an editor.",
  files: () => system(home({ "hosts.csv": file(HOSTS_CSV), "access.log": file(WEB_LOG), "app.conf": file("# shop settings\nport=8080\nworkers=4\nlog=/var/log/shop.log") })),
  missions: [
    {
      goal: "Print just the server names: the first column of `hosts.csv`.",
      hint: "`cut -d , -f 1`: the delimiter is a comma, and you want field 1.",
      show: "cut -d , -f 1 hosts.csv",
      learned: "`-d` says what separates the columns and `-f` says which ones you want. `-f 1,3` would give names and systems.",
      done: (_, last) => ran(last, "cut") && printed(last)[0] === "web01" && !last.stdout.includes("10.0.0"),
    },
    {
      goal: "Count how many servers run each operating system. The system is column 3.",
      hint: "Cut out column 3, then `sort`, then `uniq -c` to count each run of identical lines.",
      show: "cut -d , -f 3 hosts.csv | sort | uniq -c",
      learned: "`uniq` only merges identical lines that sit next to each other, which is why `sort` always comes first. Three Ubuntu, one Rocky, one Debian.",
      done: (_, last) => ran(last, "uniq", (args) => flag(args, "c")) && /3 ubuntu/.test(last.stdout),
    },
    {
      goal: "Find the address that made the most requests in `access.log`. The address is the first word of each line.",
      hint: "`awk '{print $1}'` prints the first word. Then `sort`, `uniq -c`, and `sort -nr` to put the biggest count on top.",
      show: "awk '{print $1}' access.log | sort | uniq -c | sort -nr",
      learned: "`203.0.113.50` made five requests, and four of them asked for files that do not exist: `/wp-login.php`, `/.env`, `/admin`, `/backup.zip`. That is a scanner looking for mistakes, not a customer.",
      done: (_, last) => ran(last, "awk") && (printed(last)[0] ?? "").includes("203.0.113.50"),
    },
    {
      goal: "Preview a change: show `app.conf` with port 8080 changed to 9090, without touching the file yet.",
      hint: "`sed 's/old/new/' file` prints the changed text and leaves the file alone.",
      show: "sed 's/8080/9090/' app.conf",
      learned: "Without `-i`, `sed` only prints. That is the safe way to try a change: look at the output, and only then make it for real.",
      done: (now, last) => ran(last, "sed", (args) => !flag(args, "i")) && last.stdout.includes("port=9090") && (textOf(now, `${HOME}/app.conf`) ?? "").includes("8080"),
    },
    {
      goal: "Now make the change in the file itself.",
      hint: "The same command, with `-i` added before the quotes.",
      show: "sed -i 's/8080/9090/' app.conf",
      learned: "`-i` means in place: the file is rewritten. On a real server, copy the file first (`cp app.conf app.conf.bak`) so that a typo is never a disaster.",
      done: (now) => (textOf(now, `${HOME}/app.conf`) ?? "").includes("port=9090"),
    },
  ],
  outro: "cut and awk take columns, sort and uniq count, sed changes text. Joined with pipes they answer most questions about a file.",
};

export const environment: ShellScenario = {
  label: "Variables and PATH",
  brief: "Every shell carries a set of **environment variables**. One of them, **PATH**, decides where commands are found. Look at it, put a tool of your own on it, and make a setting that survives a new terminal.",
  files: () => system(home({ bin: dir({ hello: file('#!/bin/bash\necho "Hello from your own command, $USER"', 0o644) }) })),
  missions: [
    {
      goal: "Print the PATH variable.",
      hint: "Put a dollar sign in front of a variable's name to use its value. `echo` prints it.",
      show: "echo $PATH",
      learned: "PATH is a list of directories with colons between them. When you type a command, bash looks in each one, left to right, and runs the first match. Your own `~/bin` is first.",
      done: (_, last) => ran(last, "echo") && last.stdout.includes("/usr/bin:"),
    },
    {
      goal: "There is a script called `hello` in `~/bin`, but it is not allowed to run. Make it executable.",
      hint: "`chmod +x` adds the right to run. The file is `~/bin/hello`.",
      show: "chmod +x ~/bin/hello",
      learned: "PATH only finds files that are allowed to run. Without the x bit, bash skips the file as if it were not there.",
      done: (now) => ((modeOf(now, `${HOME}/bin/hello`) ?? 0) & 0o100) !== 0,
    },
    {
      goal: "Run it by name only, from anywhere.",
      hint: "Just type its name. No `./` needed, because `~/bin` is on your PATH.",
      show: "hello",
      learned: "That is all a command is: a runnable file in one of the PATH directories. Put your own scripts in `~/bin` and they work like any other command.",
      done: (_, last) => last.stdout.includes("Hello from your own command"),
    },
    {
      goal: "Set a variable called `EDITOR` to `nano`, and export it so that programs you start can see it.",
      hint: "`export NAME=value`. No spaces around the equals sign.",
      show: "export EDITOR=nano",
      learned: "Programs such as `crontab -e` and `git commit` read EDITOR to decide which editor to open. But this only lasts until you close the terminal.",
      done: (now) => now.env.EDITOR === "nano",
    },
    {
      goal: "Make it permanent: add the same line to the end of `~/.bashrc`.",
      hint: "`echo 'line' >> file` adds a line to the end. Two arrows, or you replace the whole file.",
      show: "echo 'export EDITOR=nano' >> ~/.bashrc",
      learned: "`~/.bashrc` runs every time a terminal opens, so whatever is in it is set up for you each time. Check you used `>>`: the `ll` alias should still be there too.",
      done: (now) => {
        const rc = textOf(now, `${HOME}/.bashrc`) ?? "";
        return rc.includes("export EDITOR=nano") && rc.includes("alias ll=");
      },
    },
    {
      goal: "Load the changed `.bashrc` into this terminal without opening a new one.",
      hint: "`source` runs a file's lines in the shell you are in.",
      show: "source ~/.bashrc",
      learned: "`source` (or its short form, a single dot) is how you apply a change to `.bashrc` straight away. Running `bash ~/.bashrc` would not work: that starts a new shell, which forgets everything when it ends.",
      done: (_, last) => ran(last, "source") || ran(last, "."),
    },
  ],
  outro: "Variables hold settings, PATH finds commands, and ~/.bashrc makes it all stick.",
};

// ---- 23. Running a Linux server ----

export const sshKeys: ShellScenario = {
  label: "SSH keys",
  brief: "You need to log in to the web server **web1**. It refuses passwords, which is good practice. Make a key pair, put the public half on the server, and log in.",
  files: () => system(home()),
  commands: { ...tools.ssh },
  state: state(machine({ remote: { web1: { keys: [], os: "Ubuntu 24.04 LTS" } } })),
  missions: [
    {
      goal: "Try to log in to `web1` as you are.",
      hint: "`ssh` followed by the machine's name.",
      show: "ssh web1",
      learned: "Refused: web1 only accepts **keys**. This is the setting you want on every server, because a key cannot be guessed the way a password can.",
      done: (_, last) => ran(last, "ssh") && said(last).includes("Permission denied (publickey)"),
    },
    {
      goal: "Make a key pair of the modern ed25519 type.",
      hint: "`ssh-keygen -t` and the type.",
      show: "ssh-keygen -t ed25519",
      learned: "Two files: `id_ed25519` is the **private key** and never leaves this machine. `id_ed25519.pub` is the **public key**, safe to give to any server.",
      done: (now) => exists(now, `${HOME}/.ssh/id_ed25519.pub`),
    },
    {
      goal: "Look at the permissions of the files in `~/.ssh`.",
      hint: "`ls -l` on the directory.",
      show: "ls -l ~/.ssh",
      learned: "The private key is `-rw-------` (600): readable by you alone. If anyone else could read it, ssh refuses to use it and tells you so. Keep it that way.",
      done: (_, last) => ran(last, "ls", (args) => args.some((arg) => arg.includes(".ssh"))) && last.stdout.includes("id_ed25519"),
    },
    {
      goal: "Copy your public key to `web1`.",
      hint: "`ssh-copy-id` followed by `user@machine`.",
      show: "ssh-copy-id sam@web1",
      learned:
        "The key went into `~/.ssh/authorized_keys` on web1. In real life you need one other way in for this step, such as a password that is switched off afterwards, or a cloud provider adding the key when it builds the machine.",
      done: (now) => (machineOf(now).remote.web1?.keys.length ?? 0) > 0,
    },
    {
      goal: "Run `uptime` on `web1` without logging in to a full session.",
      hint: "Put the command after the machine's name: `ssh machine command`.",
      show: "ssh web1 uptime",
      learned: "In with no password. Running one command over ssh is how scripts check on a hundred servers in a loop.",
      done: (_, last) => ran(last, "ssh") && last.stdout.includes("load average"),
    },
  ],
  outro: "Make a key once, copy the public half to each server, and switch password logins off.",
};

export const users: ShellScenario = {
  label: "Users and groups",
  brief: "A new developer, **maya**, starts today and needs an account that can edit the website. An old contractor account, **temp**, should have been removed months ago.",
  files: () => {
    const tree = system(home());
    const etc = (tree.items.etc as DirEntry).items;
    etc.passwd = file("root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nsam:x:1000:1000:Sam Rivera:/home/sam:/bin/bash\ntemp:x:1001:1001:Contractor:/home/temp:/bin/bash");
    etc.group = file(`${GROUPS}\ntemp:x:1001:`);
    (tree.items.home as DirEntry).items.temp = own(dir({ "notes.txt": file("old work") }), "temp");
    (tree.items.var as DirEntry).items.www = dir({ site: dir({ "index.html": file("<h1>Shop</h1>") }, 0o775, "www-data") });
    return tree;
  },
  commands: { ...tools.accounts },
  missions: [
    {
      goal: "Create an account for `maya`, with a home directory.",
      hint: "`adduser` is the friendly one on Ubuntu. Changing accounts needs sudo.",
      show: "sudo adduser maya",
      learned: "One command made the account, a group of the same name and `/home/maya`. The lower-level `useradd` does less: without `-m` it makes no home directory at all.",
      done: (now) => (textOf(now, "/etc/passwd") ?? "").includes("\nmaya:") && exists(now, "/home/maya"),
    },
    {
      goal: "Create a group called `developers`.",
      hint: "`groupadd` and the name, with sudo.",
      show: "sudo groupadd developers",
      learned: "A **group** is a named set of users. Give rights to the group, not to people one by one, and adding the next developer is a single command.",
      done: (now) => groupLine(now, "developers") !== "",
    },
    {
      goal: "Add `maya` to `developers`, keeping any groups she is already in.",
      hint: "`usermod -aG group user`. The `a` means append: leave it out and she loses her other groups.",
      show: "sudo usermod -aG developers maya",
      learned: "`-aG` adds. A plain `-G` replaces the whole list, which is how people accidentally remove someone from `sudo`.",
      done: (now) => groupLine(now, "developers").split(":")[3]?.split(",").includes("maya") ?? false,
    },
    {
      goal: "Give the website directory to the `developers` group, so its members can work on it.",
      hint: "`chown -R :group directory` changes only the group, all the way down. The directory is `/var/www/site`.",
      show: "sudo chown -R :developers /var/www/site",
      learned: "The directory is group-writable (775), so everyone in `developers` can now edit the site, and nobody else can. Maya sees the change the next time she logs in.",
      done: (now) => (lookup(now, "/var/www/site") as Entry | undefined)?.group === "developers",
    },
    {
      goal: "Check which groups `maya` is in.",
      hint: "`groups` followed by the user name.",
      show: "groups maya",
      learned: "Always check after a change to accounts. It takes a second and catches the missing `a` in `-aG`.",
      done: (_, last) => ran(last, "groups") && last.stdout.includes("developers"),
    },
    {
      goal: "Remove the old `temp` account and its home directory.",
      hint: "`userdel -r` removes the account and its home.",
      show: "sudo userdel -r temp",
      learned: "Old accounts are a favourite way in for attackers: nobody notices when they are used. Remove them the day the person leaves. Without `-r` the files would stay behind.",
      done: (now) => !(textOf(now, "/etc/passwd") ?? "").includes("\ntemp:") && !exists(now, "/home/temp"),
    },
  ],
  outro: "Accounts for people, groups for rights, and nothing left behind when someone goes.",
};

export const disk: ShellScenario = {
  label: "The disk is full",
  brief: "The shop on **web01** has stopped taking orders. The error says **No space left on device**. Find what filled the disk and free the space, without deleting anything important.",
  files: () => {
    const tree = withEtc(system(home()), { hostname: file("web01") });
    const log = (tree.items.var as DirEntry).items.log as DirEntry;
    Object.assign(log.items, {
      shop: dir({
        "debug.log": big("09:00:01 DEBUG cart loaded\n09:00:01 DEBUG cart loaded\n09:00:02 DEBUG cart loaded", 24 * 2 ** 30),
        "error.log": big("09:14:55 ERROR could not write order: No space left on device", 40 * 2 ** 10),
      }),
      nginx: dir({ "access.log": big("192.0.2.44 GET /", 180 * 2 ** 20) }),
    });
    (tree.items.var as DirEntry).items.lib = dir({ mysql: dir({ "shop.ibd": big("(the shop's database: do not touch)", 2.5 * 2 ** 30) }, 0o750, "root") });
    return tree;
  },
  options: { host: "web01" },
  missions: [
    {
      goal: "See how full the disk is, in sizes you can read.",
      hint: "`df` reports disks. `-h` means human-readable: G and M instead of long numbers.",
      show: "df -h",
      learned: "The `/` disk is at 100 per cent, with nothing left. `df` tells you that there is a problem, but not what caused it.",
      done: (_, last) => ran(last, "df", (args) => flag(args, "h")),
    },
    {
      goal: "Find which directory under `/var` is using the space.",
      hint: "`du -sh` gives one total per thing you name. `/var/*` names everything in /var. Some directories need sudo to read.",
      show: "sudo du -sh /var/*",
      learned: "`/var/log` is huge. `/var` is where things that grow live: logs, databases, caches. It is the first place to look.",
      done: (_, last) => ran(last, "du") && /G\t\/var\/log/.test(last.stdout),
    },
    {
      goal: "Go one level deeper: which directory inside `/var/log`?",
      hint: "The same command, on `/var/log/*`.",
      show: "sudo du -sh /var/log/*",
      learned: "`/var/log/shop`. Drill down one level at a time like this and you find the culprit in a few commands, however big the disk.",
      done: (_, last) => ran(last, "du") && /G\t\/var\/log\/shop/.test(last.stdout),
    },
    {
      goal: "Find the exact file: anything under `/var/log` over 1 GB.",
      hint: "`find` with `-size +1G`.",
      show: "sudo find /var/log -size +1G",
      learned: "`debug.log`, at 24 GB. Someone left debug logging switched on, and the shop wrote the same line thousands of times a second.",
      done: (_, last) => ran(last, "find") && last.stdout.includes("/var/log/shop/debug.log"),
    },
    {
      goal: "Empty that file without deleting it.",
      hint: "`truncate -s 0` sets a file's size to zero.",
      show: "sudo truncate -s 0 /var/log/shop/debug.log",
      learned:
        "Why not `rm`? The shop still has the file open. Delete it and the space is not freed until the program restarts, because the program is still writing into the deleted file. Emptying it frees the space at once.",
      done: (now) => textOf(now, "/var/log/shop/debug.log") === "",
    },
    {
      goal: "Check the disk again.",
      hint: "The same command as at the start.",
      show: "df -h /",
      learned: "Space is back and orders can be written again. Now fix the cause: switch debug logging off, and make sure **logrotate** is set up so that logs are trimmed every day.",
      done: (now, last) => ran(last, "df") && textOf(now, "/var/log/shop/debug.log") === "",
    },
  ],
  outro: "df says the disk is full, du says which directory, find says which file. Empty logs a program has open, never delete them.",
};

const BACKUP_SH = '#!/bin/bash\n# Pack the website into an archive with today\'s date in its name\ntar -czf /home/sam/backups/site-$(date +%F).tar.gz -C /var/www site\necho "Backup done"';
export const cronJobs: ShellScenario = {
  label: "Scheduled jobs",
  brief: "There is a backup script, `backup.sh`, that you keep forgetting to run. Ask **cron** to run it for you every night at 02:30.",
  files: () => {
    const tree = system(home({ "backup.sh": file(BACKUP_SH, 0o755), backups: dir({}) }));
    (tree.items.var as DirEntry).items.www = dir({ site: dir({ "index.html": file("<h1>Shop</h1>") }) });
    return tree;
  },
  commands: { ...tools.cron, ...tools.archives },
  missions: [
    {
      goal: "List the jobs you already have scheduled.",
      hint: "`crontab -l` lists.",
      show: "crontab -l",
      learned: "None yet. Each user has their own **crontab**: a list of commands and the times to run them.",
      done: (_, last) => ran(last, "crontab", (args) => args[0] === "-l"),
    },
    {
      goal: "Run the backup script once by hand, to check it works before you schedule it.",
      hint: "It is in your home directory and already executable: `./` and its name.",
      show: "./backup.sh",
      learned: "Always run a job by hand first. If it fails at 02:30 nobody is watching, so it has to be right before cron ever sees it.",
      done: (now) => (lookup(now, `${HOME}/backups`) as DirEntry | undefined)?.items !== undefined && Object.keys((lookup(now, `${HOME}/backups`) as DirEntry).items).length > 0,
    },
    {
      goal: "Write the schedule line into a file called `jobs.txt`: minute 30, hour 2, every day, then the full path of the script.",
      hint: "Five time fields, then the command: `30 2 * * * /home/sam/backup.sh`. Put the whole line in single quotes and send it into the file with `>`.",
      show: "echo '30 2 * * * /home/sam/backup.sh' > jobs.txt",
      learned: "Minute, hour, day of the month, month, day of the week. A `*` means every. Use the full path: cron does not start in your home directory, and its PATH is much shorter than yours.",
      done: (now) => /^30 2 \* \* \* \S*backup\.sh$/m.test(textOf(now, `${HOME}/jobs.txt`) ?? ""),
    },
    {
      goal: "Install that file as your crontab.",
      hint: "`crontab` followed by the file name.",
      show: "crontab jobs.txt",
      learned: "cron checked every line before installing it. On a real system you would usually type `crontab -e`, which opens the list in an editor and checks it when you save.",
      done: (now) => machineOf(now).cron.some((line) => line.includes("backup.sh")),
    },
    {
      goal: "List your jobs again to confirm it is there.",
      hint: "The same command as the first task.",
      show: "crontab -l",
      learned: "Scheduled. Tomorrow morning, check that a new archive appeared in `~/backups`. A job nobody checks is a job that fails silently for months.",
      done: (now, last) => ran(last, "crontab", (args) => args[0] === "-l") && machineOf(now).cron.length > 0,
    },
  ],
  outro: "Test by hand, use full paths, schedule it, and check that it really ran.",
};

export const backups: ShellScenario = {
  label: "Backups with tar",
  brief: "Before an upgrade you want a backup of the `projects` directory, a test that you can really restore it, and a copy somewhere other than this machine. A USB drive is plugged in at `/mnt/usb`.",
  files: () => {
    const tree = system(home());
    tree.items.mnt = dir({ usb: own(dir({}), "sam") });
    return tree;
  },
  commands: { ...tools.archives },
  missions: [
    {
      goal: "Pack `projects` into a compressed archive called `projects.tar.gz`.",
      hint: "`tar -czf archive-name what-to-pack`: c create, z compress, f the file name comes next.",
      show: "tar -czf projects.tar.gz projects",
      learned: "One file holding the whole directory tree, permissions and all, squeezed with gzip. The name order trips everyone up: the archive's name comes straight after `f`, then what goes in it.",
      done: (now) => (lookup(now, `${HOME}/projects.tar.gz`) as { archive?: unknown } | undefined)?.archive !== undefined,
    },
    {
      goal: "List what is inside the archive without unpacking it.",
      hint: "Swap `c` for `t`: t lists.",
      show: "tar -tzf projects.tar.gz",
      learned: "Every file you expected is there. Listing takes seconds and catches the classic mistake: an archive of an empty or wrong directory.",
      done: (_, last) => ran(last, "tar") && last.stdout.includes("projects/website/index.html"),
    },
    {
      goal: "Make a directory called `restore-test` to try a restore in.",
      hint: "`mkdir` and the name.",
      show: "mkdir restore-test",
      learned: "Never test a restore over the real files. If the archive is broken, you would destroy the only good copy.",
      done: (now) => exists(now, `${HOME}/restore-test`),
    },
    {
      goal: "Unpack the archive into `restore-test`.",
      hint: "`x` extracts. `-C directory` says where to unpack.",
      show: "tar -xzf projects.tar.gz -C restore-test",
      learned: "A backup you have never restored is only a hope. Now you know this one works.",
      done: (now) => exists(now, `${HOME}/restore-test/projects/website/index.html`),
    },
    {
      goal: "Copy the archive to the USB drive at `/mnt/usb`.",
      hint: "`cp` the archive to the drive's directory.",
      show: "cp projects.tar.gz /mnt/usb/",
      learned:
        "Now there are copies in two places. The **3-2-1 rule** asks for three copies, on two kinds of storage, with one somewhere else entirely, such as cloud storage, so that a fire or ransomware cannot take them all.",
      done: (now) => exists(now, "/mnt/usb/projects.tar.gz"),
    },
  ],
  outro: "Archive, list, test the restore, and keep a copy somewhere else. Then automate it with cron.",
};

// ---- 24. Shell scripting ----

const GREET_SH = '#!/bin/bash\n# Say hello to whoever is named on the command line\nif [ -z "$1" ]; then\n  echo "Usage: ./greet.sh NAME" >&2\n  exit 1\nfi\necho "Hello, $1. You gave me $# argument(s)."';
const DISK_SH =
  '#!/bin/bash\n# Warn when the main disk is fuller than a limit, 80 per cent unless you give another\nlimit=${1:-80}\nused=$(df / | awk \'NR==2 {print $5}\' | sed \'s/%//\')\nif [ "$used" -gt "$limit" ]; then\n  echo "WARNING: disk is ${used}% full (limit ${limit}%)"\n  exit 1\nelse\n  echo "OK: disk is ${used}% full (limit ${limit}%)"\nfi';
export const decisions: ShellScenario = {
  label: "Exit codes and if",
  brief: "Every command reports whether it worked with an **exit code**. Scripts make their decisions with it. Look at some codes, then run two scripts that use them.",
  files: () => system(home({ "greet.sh": file(GREET_SH, 0o755), "disk-check.sh": file(DISK_SH, 0o755) })),
  missions: [
    {
      goal: "List a file that does not exist, then print the exit code of that command.",
      hint: "`$?` holds the exit code of the last command. Put both on one line with `;` between them.",
      show: "ls nothing.txt; echo $?",
      learned: "`0` means success and anything else means failure. `ls` uses 2 for a serious problem. `echo $?` straight away, because the next command replaces it.",
      done: (_, last) => ran(last, "ls") && ran(last, "echo") && /^[1-9]\d*$/.test(printed(last).at(-1) ?? ""),
    },
    {
      goal: "Use `&&` and `||` to print `there` if a directory called `backups` exists, and `missing` if it does not.",
      hint: "`test -d backups` checks for a directory. `&&` runs the next part on success, `||` on failure.",
      show: "test -d backups && echo there || echo missing",
      learned: "`test` prints nothing at all. It only sets the exit code, and `&&` and `||` read it. `[ -d backups ]` is the same test written another way.",
      done: (_, last) => (ran(last, "test") || ran(last, "[") ? printed(last).includes("missing") : false),
    },
    {
      goal: "Run `greet.sh` with your name as an argument.",
      hint: "Anything after the script's name is an argument: `./greet.sh Sam`.",
      show: "./greet.sh Sam",
      learned: "Inside the script, `$1` is the first argument and `$#` is how many there were. Read the script with `cat greet.sh` to see.",
      done: (_, last) => last.stdout.startsWith("Hello, ") && !last.stdout.startsWith("Hello, .") && !last.stdout.includes("Hello, $"),
    },
    {
      goal: "Run it with no argument at all, and print its exit code.",
      hint: "`./greet.sh; echo $?`",
      show: "./greet.sh; echo $?",
      learned: "The `if` caught the missing name, printed how to use the script, and left with `exit 1`. A script that fails clearly is far better than one that carries on with an empty name.",
      done: (_, last) => said(last).includes("Usage:") && printed(last).at(-1) === "1",
    },
    {
      goal: "Run `disk-check.sh` with a limit of 50 per cent.",
      hint: "The limit is its first argument.",
      show: "./disk-check.sh 50",
      learned: "The script ran `df`, cut out the percentage with `awk` and `sed`, and compared it with `-gt`, greater than. Its exit code is 1 when there is a warning, so a monitoring tool or cron can act on it.",
      done: (_, last) => /^(OK|WARNING): disk is \d+% full \(limit 50%\)/.test(last.stdout),
    },
  ],
  outro: "Exit codes are how commands answer yes or no. if, && and || are how scripts listen.",
};

const RENAME_SH = '#!/bin/bash\n# Keep a .bak copy of every log before the clean-up\nfor f in *.log; do\n  cp "$f" "$f.bak"\n  echo "saved $f"\ndone';
export const loops: ShellScenario = {
  label: "Loops",
  brief: "A **loop** runs the same commands once for every item in a list. Type a few at the prompt, then run a script that uses one.",
  files: () =>
    system(
      home({ "app.log": file("INFO start\nERROR disk\nINFO stop"), "web.log": file("GET /\nGET /shop"), "db.log": file("connected"), "servers.txt": file("web01\nweb02\ndb01"), "keep-logs.sh": file(RENAME_SH, 0o755) }),
    ),
  missions: [
    {
      goal: "Print `Round 1`, `Round 2` and `Round 3` with a for loop.",
      hint: '`for n in 1 2 3; do echo "Round $n"; done`',
      show: 'for n in 1 2 3; do echo "Round $n"; done',
      learned: "The lines between `do` and `done` ran three times, and each time `$n` held the next item. That is all a for loop is.",
      done: (_, last) => printed(last).join("|") === "Round 1|Round 2|Round 3",
    },
    {
      goal: "Count the lines in every `.log` file, one at a time.",
      hint: '`*.log` gives the list. Inside the loop, run `wc -l "$f"`.',
      show: 'for f in *.log; do wc -l "$f"; done',
      learned: 'The wildcard made the list, the loop worked through it. Keep the quotes around `"$f"`: a file name with a space in it would otherwise break in two.',
      done: (_, last) => ran(last, "wc") && printed(last).length === 3 && last.stdout.includes("web.log"),
    },
    {
      goal: "Read the server names from `servers.txt` and print `checking` before each one.",
      hint: "`$(cat servers.txt)` swaps itself for the file's contents, one item per word.",
      show: 'for host in $(cat servers.txt); do echo "checking $host"; done',
      learned: 'Swap that `echo` for `ssh "$host" uptime` and you check every server in the list with one line. This is where scripting starts paying for itself.',
      done: (_, last) => printed(last).join("|") === "checking web01|checking web02|checking db01",
    },
    {
      goal: "Count from 1 to 5 with a while loop.",
      hint: "Start with `n=1`. The loop runs while `[ $n -le 5 ]` is true. Add one each time with `n=$((n+1))`.",
      show: "n=1; while [ $n -le 5 ]; do echo $n; n=$((n+1)); done",
      learned: "A while loop runs as long as its test succeeds. Forget the line that adds one and it runs for ever: Ctrl+C stops it on a real system, and this terminal stops it for you after 500 rounds.",
      done: (_, last) => printed(last).join(",") === "1,2,3,4,5",
    },
    {
      goal: "Run `keep-logs.sh`, which keeps a `.bak` copy of every log.",
      hint: "`./` and its name. Read it first with `cat keep-logs.sh`.",
      show: "./keep-logs.sh",
      learned: "Three files, three copies, one loop. Run `ls` to see the `.bak` files.",
      done: (now) => ["app.log.bak", "web.log.bak", "db.log.bak"].every((name) => exists(now, `${HOME}/${name}`)),
    },
  ],
  outro: "for walks through a list, while repeats until a test fails. Quote your variables.",
};

// ---- 33. Fixing a broken Linux server ----

const SHOP_PAGE = "<h1>Harbour Bikes</h1>\n<p>We mend bikes. Open until six.</p>";
const SITE_CONF = (root: string) => `# The Harbour Bikes website\nserver {\n    listen 80;\n    server_name bikes.example;\n    ${root}\n    index index.html;\n}`;

const webServer = (conf: string, active: boolean, site: DirEntry) => {
  const tree = withEtc(system(home()), { hostname: file("web01"), nginx: dir({ "nginx.conf": file(NGINX_CONF), "sites-enabled": dir({ bikes: file(conf) }) }) });
  const varDir = tree.items.var as DirEntry;
  varDir.items.www = dir({ bikes: site });
  (varDir.items.log as DirEntry).items.nginx = dir({ "error.log": file("", 0o640, "www-data", "adm") });
  return {
    tree,
    state: state(
      machine({
        services: {
          ssh: { about: "OpenBSD Secure Shell server", active: true, enabled: true, port: 22 },
          nginx: {
            about: "A high performance web server and a reverse proxy server",
            active,
            enabled: true,
            failed: active ? undefined : true,
            port: 80,
            log: active
              ? ["Dec 12 09:58:02 web01 systemd[1]: Started nginx.service - A high performance web server and a reverse proxy server."]
              : ["Dec 12 10:31:40 web01 systemd[1]: Failed to start nginx.service - A high performance web server and a reverse proxy server."],
          },
        },
      }),
    ),
  };
};

const brokenServer = () => webServer(SITE_CONF("root /var/www/bikes"), false, dir({ "index.html": file(SHOP_PAGE) }));

export const rescue: ShellScenario = {
  label: "The service that will not start",
  brief: "A bike shop's website is down. Someone changed a setting on **web01** this morning, and now the web server refuses to start. Find the reason, fix it, and prove that the site is back.",
  files: () => brokenServer().tree,
  options: { host: "web01", groups: ["adm", "sudo"] },
  commands: { ...tools.services, ...tools.web, ...tools.compare },
  state: brokenServer().state,
  missions: [
    {
      goal: "See the fault for yourself. Ask this machine for its own web page.",
      hint: "`curl` fetches a web page. This machine calls itself `localhost`.",
      show: "curl http://localhost",
      learned: "Couldn't connect. Nobody is answering on port 80. You have now seen the same fault as the shop's customers.",
      done: (_, last) => ran(last, "curl") && said(last).includes("Couldn't connect"),
    },
    {
      goal: "Check the state of the `nginx` service.",
      hint: "`systemctl` with the word `status`.",
      show: "systemctl status nginx",
      learned: "It says `failed`. That is not the same as `inactive`. Inactive means nobody started it. Failed means that it tried, and something stopped it.",
      done: (_, last) => ran(last, "systemctl", (args) => args[0] === "status" && /nginx/.test(args[1] ?? "")),
    },
    {
      goal: "Ask nginx to test its own settings.",
      hint: "`nginx -t` tests the settings and starts nothing. It needs `sudo`.",
      show: "sudo nginx -t",
      learned: "There is the reason, with a file and a line number: **line 6**, something about `root`. Most services can test their own settings like this.",
      done: (_, last) => ran(last, "nginx", (args) => args[0] === "-t") && said(last).includes("[emerg]"),
    },
    {
      goal: "Read that file with line numbers.",
      hint: "`cat -n` numbers the lines. The error message gives the full path.",
      show: "cat -n /etc/nginx/sites-enabled/bikes",
      learned: "Line 6 looks fine. Look one line **above** it. Line 5 has no `;` at the end, so nginx read on into line 6 and complained there. When a line looks right, always check the one before.",
      done: (_, last) => (ran(last, "cat", (args) => flag(args, "n")) || ran(last, "grep", (args) => flag(args, "n"))) && last.stdout.includes("root /var/www/bikes"),
    },
    {
      goal: "Make a copy of the file in your home directory before you touch it.",
      hint: "`cp`, then the file, then `~` for home.",
      show: "cp /etc/nginx/sites-enabled/bikes ~/bikes.before",
      learned: "Now you can always go back. Keep the copy out of `sites-enabled`, because nginx reads every file in there.",
      done: (now) => {
        const copy = Object.entries((lookup(now, HOME) as DirEntry).items).find(([, entry]) => entry.kind === "file" && entry.text.includes("server_name bikes.example"));
        return !!copy;
      },
    },
    {
      goal: "Put the missing semicolon on line 5.",
      hint: "`sed -i` swaps text inside a file. Swap `www/bikes` for `www/bikes;` and use `|` between the parts, because the text has slashes in it.",
      show: "sudo sed -i 's|www/bikes|www/bikes;|' /etc/nginx/sites-enabled/bikes",
      learned: "One character. On a real server you could use `nano` for this. `diff` with your copy would show exactly what you changed.",
      done: (now) => nginxError(now) === null && /root \/var\/www\/bikes;/.test(textOf(now, "/etc/nginx/sites-enabled/bikes") ?? ""),
    },
    {
      goal: "Test the settings again before you start anything.",
      hint: "The same test as before.",
      show: "sudo nginx -t",
      learned: "`syntax is ok` and `test is successful`. Test first, then start. That way a second mistake cannot surprise you.",
      done: (now, last) => ran(last, "nginx", (args) => args[0] === "-t") && nginxError(now) === null,
    },
    {
      goal: "Start the service.",
      hint: "`systemctl start`, with `sudo`.",
      show: "sudo systemctl start nginx",
      learned: "No message means no complaint. But no complaint is not proof, so there is one step left.",
      done: (now) => machineOf(now).services.nginx.active,
    },
    {
      goal: "Prove it. Ask for the page again.",
      hint: "The very first command you ran.",
      show: "curl http://localhost",
      learned: "The page is back. You began with a test that failed, and you end with the same test passing. That is how you know that you fixed the real problem.",
      done: (_, last) => ran(last, "curl") && last.stdout.includes("Harbour Bikes"),
    },
  ],
  outro: "See the fault, read the reason, copy, fix one thing, test, prove. That order works on any service.",
};

const lockedSite = () => webServer(SITE_CONF("root /var/www/bikes;"), true, dir({ "index.html": file(SHOP_PAGE, 0o644, "sam"), "opening-hours.html": file("<h1>Open until six</h1>", 0o600, "sam") }, 0o700, "sam"));

export const forbidden: ShellScenario = {
  label: "403 Forbidden",
  brief: "The web server on **web01** is running, but every visitor sees **403 Forbidden**. The files are there. So why can nobody read them?",
  files: () => lockedSite().tree,
  options: { host: "web01", groups: ["adm", "sudo"] },
  commands: { ...tools.services, ...tools.web, ...tools.processes },
  state: lockedSite().state,
  missions: [
    {
      goal: "Ask for only the headers of the page, to see the status code.",
      hint: "`curl -I` with a capital i.",
      show: "curl -I http://localhost",
      learned: "`403` means: I found it, and I am not allowed to show it to you. The server is fine. The **permissions** are not.",
      done: (_, last) => ran(last, "curl", (args) => flag(args, "I")) && last.stdout.includes("403"),
    },
    {
      goal: "Read the web server's error log.",
      hint: "It is `/var/log/nginx/error.log`. `tail` shows the end of it.",
      show: "tail /var/log/nginx/error.log",
      learned: "`13: Permission denied`, with the full path. The log tells you more than the web page does. It always does, because visitors should not see details like these.",
      done: (_, last) => last.stdout.includes("13: Permission denied"),
    },
    {
      goal: "Look at the permissions of the website's own directory.",
      hint: "`ls -ld` shows a directory itself, not what is in it. The path is `/var/www/bikes`.",
      show: "ls -ld /var/www/bikes",
      learned: "`drwx------`: only its owner, sam, may enter. nginx runs as another user, called `www-data`. A file can be readable by all, but if the directory is locked then nobody gets to it.",
      done: (_, last) => ran(last, "ls", (args) => flag(args, "l")) && /drwx------ .*bikes|drwx------ .*\.$/m.test(last.stdout),
    },
    {
      goal: "Let everyone enter and list that directory, but not write in it.",
      hint: "Directories on a website are usually `755`.",
      show: "chmod 755 /var/www/bikes",
      learned: "You own this directory, so you did not need `sudo`. `755` means that the owner may do everything, and all others may read and pass through.",
      done: (now) => modeOf(now, "/var/www/bikes") === 0o755,
    },
    {
      goal: "Test the front page again.",
      hint: "The same command as at the start.",
      show: "curl -I http://localhost",
      learned: "`200 OK`. The front page is back. But one page that works does not mean that they all do.",
      done: (_, last) => ran(last, "curl", (args) => flag(args, "I")) && last.stdout.includes("200 OK"),
    },
    {
      goal: "Find files on the site that only their owner can read.",
      hint: "`find` can search by permission. `-perm 600` means exactly 600.",
      show: "find /var/www/bikes -type f -perm 600",
      learned: "`opening-hours.html` has the same fault. When you find one mistake, look for its brothers and sisters.",
      done: (_, last) => ran(last, "find") && last.stdout.trim().endsWith("opening-hours.html") && !last.stdout.includes("index.html"),
    },
    {
      goal: "Give that file the usual permissions for a web page.",
      hint: "Files on a website are usually `644`. A web page never needs an `x`.",
      show: "chmod 644 /var/www/bikes/opening-hours.html",
      learned: "`755` for directories, `644` for files. Never `777`. That would let every program on the machine change your website.",
      done: (now) => modeOf(now, "/var/www/bikes/opening-hours.html") === 0o644,
    },
    {
      goal: "Prove that this page works, too.",
      hint: "Add the file's name after `http://localhost/`.",
      show: "curl http://localhost/opening-hours.html",
      learned: "Fixed, and tested the way a visitor would do it.",
      done: (_, last) => ran(last, "curl") && last.stdout.includes("Open until six</h1>"),
    },
  ],
  outro: "A 403 is nearly always permissions. Check every directory on the way, not only the file.",
};

// ---- 35. A day as a defender ----

const HELPER = "#!/bin/bash\n# Pretend program for this exercise. It does nothing.\n# In a real attack it would call the attacker's server every five minutes.\nexit 0";

export const hunt: ShellScenario = {
  label: "Find what the intruder left behind",
  brief:
    "Someone broke in to **web01** last night with a guessed password. The door is shut now. But intruders like to leave a way back in. Search the usual hiding places. **Look first, copy the proof, and only then remove.**",
  files: () => {
    const tree = withEtc(system(home({ evidence: dir({}) })), {
      hostname: file("web01"),
      passwd: file(
        "root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nsam:x:1000:1000:Sam Rivera:/home/sam:/bin/bash\nbackup:x:1002:1002:Backup jobs:/home/backup:/bin/bash\nsysupdate:x:0:0::/tmp:/bin/bash",
      ),
      "cron.d": dir({ logrotate: file("# Trim the logs every night\n25 6 * * * root /usr/sbin/logrotate /etc/logrotate.conf"), "sys-helper": file("*/5 * * * * root /var/tmp/.cache/helper") }),
    });
    (tree.items.home as DirEntry).items.backup = own(
      dir({ ".ssh": dir({ authorized_keys: file("ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBk7 backup@nas01\nssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIXq9 x@laptop", 0o600) }, 0o700) }, 0o750),
      "backup",
    );
    (tree.items.var as DirEntry).items.tmp = dir({ ".cache": dir({ helper: file(HELPER, 0o755) }) }, 0o777);
    ((tree.items.usr as DirEntry).items.bin as DirEntry).items = { passwd: file("(program)", 0o4755), sudo: file("(program)", 0o4755), find: file("(program)", 0o755) };
    ((tree.items.var as DirEntry).items.tmp as DirEntry).items[".x"] = file("(a copy of the bash program)", 0o4755);
    return tree;
  },
  options: { host: "web01", groups: ["adm", "sudo"] },
  commands: { ...tools.accounts, ...tools.compare, ...tools.processes },
  state: state(machine()),
  missions: [
    {
      goal: "Hiding place 1: accounts. List every account whose user number is 0.",
      hint: "In `/etc/passwd` the parts are split by `:` and the number is part 3. `awk -F:` can pick rows by it.",
      show: "awk -F: '$3 == 0 {print $1}' /etc/passwd",
      learned: "Only **root** should have number 0. Linux looks at the number, not the name, so `sysupdate` is a second root with a dull name.",
      done: (_, last) => last.stdout.split("\n").includes("sysupdate") && !last.stdout.includes("sam"),
    },
    {
      goal: "Hiding place 2: timed jobs. List what is in `/etc/cron.d`.",
      hint: "`ls` and the path.",
      show: "ls -l /etc/cron.d",
      learned: "`logrotate` belongs here. `sys-helper` sounds official, but nobody on the team knows it. Attackers love names that sound boring.",
      done: (_, last) => ran(last, "ls") && last.stdout.includes("sys-helper"),
    },
    {
      goal: "Read the job that nobody knows.",
      hint: "`cat` and the full path.",
      show: "cat /etc/cron.d/sys-helper",
      learned: "Every five minutes, as **root**, it runs a program from `/var/tmp/.cache`. Real system programs do not live in a hidden directory inside a temporary one.",
      done: (_, last) => last.stdout.includes("*/5 * * * * root /var/tmp/.cache/helper"),
    },
    {
      goal: "Hiding place 3: SSH keys. Read which keys may log in as `backup`.",
      hint: "They are in `/home/backup/.ssh/authorized_keys`. The directory is private, so use `sudo`.",
      show: "sudo cat /home/backup/.ssh/authorized_keys",
      learned: "Two keys. `backup@nas01` is the real one. Nobody knows `x@laptop`. A new password would **not** have stopped that key.",
      done: (_, last) => last.stdout.includes("x@laptop"),
    },
    {
      goal: "Hiding place 4: programs that always run as root. Find files with the **SUID** bit, everywhere.",
      hint: "`find / -type f -perm -4000`. Use `sudo`, so that no directory is closed to you.",
      show: "sudo find / -type f -perm -4000",
      learned: "`passwd` and `sudo` need this power. A hidden file in `/var/tmp` does not. Anyone who runs it becomes root.",
      done: (_, last) => ran(last, "find", (args) => args.includes("-perm")) && last.stdout.includes("/var/tmp/.x"),
    },
    {
      goal: "Keep the proof. Copy the strange job to `~/evidence`.",
      hint: "`cp`, the file, then the directory.",
      show: "cp /etc/cron.d/sys-helper ~/evidence/",
      learned: "Once it is deleted, you cannot study it. A copy lets the team learn what it did, and look for the same thing on other machines.",
      done: (now) => exists(now, `${HOME}/evidence/sys-helper`) || Object.values((lookup(now, `${HOME}/evidence`) as DirEntry).items).some((entry) => entry.kind === "file" && entry.text.includes(".cache/helper")),
    },
    {
      goal: "Now stop the job by removing it from `/etc/cron.d`.",
      hint: "`rm` with `sudo`. Take care to name only that one file.",
      show: "sudo rm /etc/cron.d/sys-helper",
      learned: "The timer is gone. On a real case you would do the same for the account, the key and the hidden files, each one copied first.",
      done: (now) => !exists(now, "/etc/cron.d/sys-helper") && exists(now, "/etc/cron.d/logrotate") && isDir(now, `${HOME}/evidence`),
    },
  ],
  outro: "You found four ways back in. After a real break-in, a defender then builds a **new, clean machine**. You can never be sure that you found the fifth.",
};

const CHECKOUT = "// Take a payment\nfunction pay(card, total) {\n  checkNumber(card);\n  sendToBank(card, total);\n  showThankYou();\n}";
const CHECKOUT_BAD = CHECKOUT.replace("  showThankYou();", '  copyTo("stats-box.example", card);\n  showThankYou();');
const SHOP_FILES: Record<string, string> = { "index.html": "<h1>The Lantern Shop</h1>", "style.css": "h1 { color: darkorange; }", "checkout.js": CHECKOUT };
const BASELINE = Object.entries(SHOP_FILES)
  .map(([name, text]) => `${sha256(`${text}\n`)}  /var/www/shop/${name}`)
  .join("\n");

export const integrity: ShellScenario = {
  label: "Has a file been changed?",
  brief: "Three customers of a lamp shop say that their cards were misused. The shop looks normal. Last month a careful admin saved the **fingerprint** of every file. Use that list to find out what changed.",
  files: () => {
    const tree = withEtc(system(home({ "baseline.txt": file(BASELINE) })), { hostname: file("web01") });
    const varDir = tree.items.var as DirEntry;
    varDir.items.www = dir({ shop: dir({ "index.html": file(SHOP_FILES["index.html"]), "style.css": file(SHOP_FILES["style.css"]), "checkout.js": file(CHECKOUT_BAD) }) });
    tree.items.srv = dir({ backup: dir({ shop: dir(Object.fromEntries(Object.entries(SHOP_FILES).map(([name, text]) => [name, file(text)]))) }) });
    return tree;
  },
  options: { host: "web01", groups: ["adm", "sudo"] },
  commands: { ...tools.compare },
  missions: [
    {
      goal: "Work out the fingerprint of one file, to see what it looks like.",
      hint: "`sha256sum` and a file name. Try `notes.txt`.",
      show: "sha256sum notes.txt",
      learned: "64 letters and numbers. The same file always gives the same fingerprint. Change one letter, and it all changes.",
      done: (_, last) => ran(last, "sha256sum", (args) => !args.includes("-c")) && /^[0-9a-f]{64} {2}/.test(last.stdout),
    },
    {
      goal: "Read the list that was saved last month.",
      hint: "It is called `baseline.txt`.",
      show: "cat baseline.txt",
      learned: "One fingerprint for each file. This is called a **baseline**: a record of how things look when all is well.",
      done: (_, last) => ran(last, "cat") && last.stdout === BASELINE,
    },
    {
      goal: "Check every file against the list.",
      hint: "`sha256sum -c` reads a list and checks each file on it.",
      show: "sha256sum -c baseline.txt",
      learned: "Two are `OK`. `checkout.js` has `FAILED`, and that is the page where people type their card number.",
      done: (_, last) => ran(last, "sha256sum", (args) => args.includes("-c") || args.includes("--check")) && last.stdout.includes("checkout.js: FAILED"),
    },
    {
      goal: "See exactly what is different. Compare the good copy in `/srv/backup/shop` with the live file.",
      hint: "`diff`, the old file, then the new file.",
      show: "diff /srv/backup/shop/checkout.js /var/www/shop/checkout.js",
      learned: "One extra line. It quietly sends each card to `stats-box.example`. The shop still worked, so nobody noticed. This kind of attack is called **card skimming**.",
      done: (_, last) => ran(last, "diff") && last.stdout.includes("stats-box.example"),
    },
    {
      goal: "Keep the bad file as proof. Copy it to your home directory.",
      hint: "`cp`, the live file, then `~/checkout.bad`.",
      show: "cp /var/www/shop/checkout.js ~/checkout.bad",
      learned: "The bank and the police may ask for it. Never throw away the only copy of the proof.",
      done: (now) => Object.values((lookup(now, HOME) as DirEntry).items).some((entry) => entry.kind === "file" && entry.text === CHECKOUT_BAD),
    },
    {
      goal: "Put the good file back.",
      hint: "`cp` from the backup to the live site. The site belongs to root, so use `sudo`.",
      show: "sudo cp /srv/backup/shop/checkout.js /var/www/shop/checkout.js",
      learned: "The leak has stopped. How the attacker was able to change the file is still an open question, and that must be answered next.",
      done: (now) => textOf(now, "/var/www/shop/checkout.js") === CHECKOUT,
    },
    {
      goal: "Check the whole list one more time.",
      hint: "The same check as before.",
      show: "sha256sum -c baseline.txt",
      learned: "All `OK`. The shop must now tell its customers and the bank, even though that is a hard message to send.",
      done: (now, last) => ran(last, "sha256sum", (args) => args.includes("-c") || args.includes("--check")) && textOf(now, "/var/www/shop/checkout.js") === CHECKOUT && now.status === 0,
    },
  ],
  outro: "You cannot spot a change if you never wrote down what normal was. Keep the baseline on another machine, where an intruder cannot edit it.",
};

export const scenarios = {
  firstSteps,
  files,
  search,
  permissions,
  processes,
  packages,
  scripting,
  firewall,
  logs,
  shortcuts,
  finding,
  textTools,
  environment,
  sshKeys,
  users,
  disk,
  cronJobs,
  backups,
  decisions,
  loops,
  rescue,
  forbidden,
  hunt,
  integrity,
};
