// The practice-terminal exercises: a file tree, a list of small tasks, and a check for each task.
// No React in here, so every exercise can be played through by a test.

import { dir, exists, file, isDir, modeOf, own, textOf, type Commands, type DirEntry, type Entry, type Result, type Shell } from "./engine.ts";
import { machine, machineOf, tools, type Machine } from "./tools.ts";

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
      hint: '`find` searches for names. Give it where to start, then `-name` and a pattern in quotes. `*` stands for anything.',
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
        nginx: { about: "A high performance web server and a reverse proxy server", active: false, enabled: false, port: 80, log: ["Dec 12 09:58:02 netlab systemd[1]: Stopped nginx.service - A high performance web server and a reverse proxy server."] },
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

const GUESSES = ["root", "admin", "root", "test", "ubuntu", "root", "oracle", "admin", "postgres", "root", "pi", "guest", "root", "deploy", "admin", "ftpuser", "root", "www", "backup", "root", "backup", "backup", "backup", "backup"];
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
      fw: { on: true, rules: [{ action: "allow", port: "22/tcp" }, { action: "allow", port: "80/tcp" }, { action: "allow", port: "443/tcp" }] },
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

export const scenarios = { firstSteps, files, search, permissions, processes, packages, scripting, firewall, logs };
