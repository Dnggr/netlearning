import type { Module } from "./types";

export const module19: Module = {
  slug: "linux-basics",
  title: "Linux from zero",
  summary: "The system behind servers, clouds, routers and security tools. Start from nothing and learn the terminal, files, permissions, services and your first script, in a practice terminal you cannot break.",
  lessons: [
    {
      slug: "what-is-linux",
      title: "What Linux is, and why you need it",
      body: [
        "**Linux** is an operating system, like Windows or macOS: the software that starts when a computer is switched on and lets every other program run. The difference is where you find it. Windows lives on office desks. Linux lives almost everywhere else.",
        { visual: "linux-where" },
        "Linux is **open source**: anyone may read its code, change it and share it, free of charge. That is how it ended up inside so many things. A company building a router or a cloud does not have to pay for each copy or ask anybody's permission.",
        "Nobody installs plain Linux. Strictly speaking, Linux is only the **kernel**: the core that talks to the hardware. A **distribution**, or distro, wraps that kernel together with tools, an installer and a way to add software. You will meet the same few families again and again.",
        {
          head: ["Family", "What to know"],
          rows: [
            ["Debian and Ubuntu", "The most common choice for servers and for learning. Software is installed with `apt`. This course uses Ubuntu."],
            ["Red Hat, Rocky and Fedora", "Common in large companies. Software is installed with `dnf`. Nearly everything else works the same way."],
            ["Kali", "Built on Debian, with security testing tools already installed. It is a toolbox for professionals, not a first system."],
          ],
        },
        "The differences between distributions are small. Every command in this module works on all of them, apart from the one that installs software.",
        "On a server there is usually no desktop at all: no windows, no mouse, no menus. You connect from somewhere else and type commands into a **terminal**. That sounds like a step backwards until you have used it. A typed command can be saved, repeated, sent to a colleague and run on a hundred machines at once. A mouse click cannot.",
        {
          real: "Job adverts for network engineers, cloud engineers and security analysts nearly all ask for Linux. The job is rarely called Linux administrator. It is that the firewall, the monitoring server, the automation tools and the cloud machines all run it. Linux is the floor everything else stands on.",
        },
        {
          tip: "You do not need to install anything for this module. Every lesson has a practice terminal that runs in the page. When you want the real thing, install WSL from the Microsoft Store on Windows, or run Ubuntu in the free VirtualBox on any computer. After this module, module 22 makes you fast at the command line, module 23 teaches you to run a server, and module 14 covers Linux networking.",
        },
      ],
      tricks: [
        "If you remember one thing: Linux is the kernel, and a **distribution** is the whole package built around it.",
        "Do not agonise over which distribution to pick. Start with Ubuntu because most guides assume it. The skills carry over.",
        "Servers have no desktop. Getting comfortable in the terminal is the whole point of this module.",
      ],
      check: {
        q: "A colleague says the new server runs Ubuntu. What is Ubuntu?",
        options: ["A Linux distribution: the Linux kernel packaged with tools and a way to install software", "A separate operating system that has nothing to do with Linux", "A program you install on Windows to speed it up", "The name of the Linux kernel"],
        answer: 0,
        why: "Linux itself is the kernel. A distribution such as Ubuntu, Debian or Rocky bundles it with everything else you need. They differ in details, mostly in how software is installed.",
      },
    },
    {
      slug: "the-terminal",
      title: "Your first commands",
      body: [
        "The **terminal** is a window where you type commands. The program inside it that reads what you type and runs it is the **shell**. On most Linux systems the shell is called **bash**. People say terminal, shell, console and command line for the same thing, and so can you.",
        "It waits for you with a **prompt**:",
        { code: "sam@netlab:~$", title: "The prompt" },
        {
          rows: [
            ["`sam`", "The user you are logged in as."],
            ["`netlab`", "The name of the machine. This matters when you have terminals open on ten servers at once."],
            ["`~`", "Where you are. `~` is short for your home directory."],
            ["`$`", "You are an ordinary user. A `#` here means you are the all-powerful root user, so take care."],
          ],
        },
        "You type a command and press Enter. The shell prints the result and shows the prompt again. That is the whole conversation.",
        "Every command has the same shape: the **command** itself, then **options** that change how it behaves, then **arguments** that say what to work on.",
        { visual: "command-anatomy" },
        {
          warn: "Linux cares about capital letters. `ls` is a command and `LS` is not. `Notes.txt` and `notes.txt` are two different files. Spaces matter as well: `ls -l` works and `ls-l` does not.",
        },
        "Four habits will save you more time than anything else in this module:",
        {
          rows: [
            ["**Tab**", "Type the first letters of a command or a file name and press Tab. The shell finishes it for you. If nothing happens, more than one name fits: press Tab again to see them."],
            ["**Up arrow**", "Brings back your previous command, ready to run again or to fix."],
            ["`man`", "`man ls` opens the manual for `ls`. Most commands also answer to `--help`."],
            ["**Ctrl + C**", "Stops whatever is running and gives you the prompt back. It is the emergency exit."],
          ],
        },
        "Now try it. Nothing you type here can damage anything.",
        { visual: "shell-first-steps" },
        {
          real: "When an error appears, read it. Linux error messages are short and literal. `No such file or directory` means the name is wrong or you are in the wrong place. `Permission denied` means you are not allowed. `command not found` means a typing mistake, or a program that is not installed. Most beginners skip the message and start guessing. The people who read it look like experts.",
        },
      ],
      tricks: [
        "Lost? `pwd` says where you are, `ls` shows what is there, and `cd` on its own takes you home.",
        "Press **Tab** constantly. If Tab will not finish a name, the name is wrong. That one fact prevents most typing mistakes.",
        "**Ctrl + C** stops a running command. **Ctrl + L**, or `clear`, wipes the screen.",
        "Silence means success. Most commands print nothing at all when they work.",
      ],
      check: {
        q: "In the prompt `priya@web01:/var/log$`, what does `/var/log` tell you?",
        options: ["The directory you are in right now", "The name of the machine", "The user you are logged in as", "The last command that ran"],
        answer: 0,
        why: "A prompt reads: user, at, machine, colon, where you are. priya is the user, web01 is the machine and /var/log is the current directory.",
      },
    },
    {
      slug: "files-and-folders",
      title: "Files, directories and paths",
      body: [
        "Everything on a Linux system lives in one tree of **directories**. Directory is the Linux word for folder. The tree starts at a single point called the **root**, written as one forward slash: `/`. There are no drive letters.",
        { visual: "fs-tree" },
        "A **path** is the route to a file through that tree, with a slash between each step. There are two ways to write one.",
        {
          head: ["Kind", "How it works"],
          rows: [
            ["**Absolute path**", "Starts with `/` and spells out the whole route from the root: `/home/sam/notes.txt`. It means the same thing wherever you are."],
            ["**Relative path**", "Does not start with `/`, so it begins from where you are now. If you are in `/home/sam`, then `projects/site.html` means `/home/sam/projects/site.html`."],
          ],
        },
        "Three shortcuts turn up in paths all the time:",
        {
          rows: [
            ["`~`", "Your home directory. For the user sam, `~/notes.txt` is `/home/sam/notes.txt`."],
            ["`.`", "The directory you are in. You will see it in `./script.sh`, which means the script right here."],
            ["`..`", "The directory one level up. `cd ..` goes up once, and `cd ../..` goes up twice."],
          ],
        },
        "The commands that change things are short, because people type them all day:",
        {
          head: ["Command", "What it does"],
          rows: [
            ["`mkdir lab`", "Make a directory."],
            ["`touch plan.txt`", "Make an empty file."],
            ["`cp a.txt b.txt`", "Copy. The source comes first, the destination second."],
            ["`mv a.txt b.txt`", "Move, which is also how you rename."],
            ["`rm a.txt`", "Remove a file."],
            ["`rm -r lab`", "Remove a directory and everything inside it."],
          ],
        },
        {
          warn: "There is no recycle bin. `rm` deletes at once and for good, and it does not ask first. Before you press Enter on any `rm`, read the path one more time. `rm -r` on the wrong directory has ended careers.",
        },
        { visual: "shell-files" },
        {
          real: "Engineers copy a configuration file before they change it: `cp sshd_config sshd_config.bak`. It takes two seconds. When the change breaks something at two in the morning, the way back is one `cp` in the other direction.",
        },
      ],
      tricks: [
        "A path that starts with `/` is absolute. Anything else starts from where you are standing.",
        "`cd -` takes you back to the directory you were in a moment ago.",
        "Before a risky `rm`, run `ls` with the same path. If `ls` shows the right things, press the up arrow and swap `ls` for `rm`.",
        "Type paths with **Tab**. If Tab completes it, the path exists.",
      ],
      check: {
        q: "You are in `/home/sam/projects`. Which command takes you to `/home/sam`?",
        options: ["`cd ..`", "`cd /`", "`cd .`", "`cd projects`"],
        answer: 0,
        why: "Two dots mean one level up. `cd /` goes to the very top of the tree, and a single dot means stay where you are.",
      },
    },
    {
      slug: "reading-and-searching",
      title: "Reading files and searching with pipes",
      body: [
        "Most of Linux is plain text: settings, logs and scripts. So a great deal of the work is reading text and finding the one line that matters.",
        {
          head: ["Command", "Use it to"],
          rows: [
            ["`cat file`", "Print a whole file. Fine for short ones."],
            ["`less file`", "Read a long file one screen at a time. Space for the next screen, `/word` to search, `q` to leave."],
            ["`head -n 20 file`", "See the first 20 lines."],
            ["`tail -n 20 file`", "See the last 20 lines. Logs grow at the bottom, so this shows the newest events."],
            ["`tail -f file`", "Keep watching a file and print new lines as they arrive. Ctrl + C stops it."],
            ["`grep word file`", "Print only the lines that contain a word."],
            ["`wc -l file`", "Count the lines."],
          ],
        },
        "`grep` is the one you will use most. A few of its options are worth knowing by heart: `-i` ignores upper and lower case, `-v` shows the lines that do not match, `-c` counts the matches, `-n` adds line numbers and `-r` searches every file in a directory.",
        "Now for the idea that makes Linux powerful. Each command does one small job. The **pipe**, written `|`, connects them: it takes what one command prints and hands it to the next as input. Small tools become big ones.",
        { code: '$ grep "Failed password" auth.log | wc -l\n28', title: "A pipeline reads left to right" },
        "Read it as a sentence: find the lines that say Failed password, then count them. The first command never prints to the screen, because its output goes down the pipe instead.",
        { visual: "pipe-builder" },
        "Two more symbols send output into a file instead of onto the screen. `>` writes a file, replacing anything that was in it. `>>` adds to the end.",
        { code: '$ grep 404 access.log > errors.txt\n$ echo "checked by sam" >> errors.txt' },
        { visual: "shell-search" },
        {
          real: "This is daily work in a security team. The firewall log has four million lines from last night, and nobody is going to read it. Someone types a pipeline that pulls out the blocked connections, cuts out the source address, counts each one and sorts by the count. Thirty seconds later there is a top ten of who is knocking hardest.",
        },
      ],
      tricks: [
        "Build a pipeline one piece at a time. Run the first command and look at the output, then add `|` and the next piece. Never type five stages blind.",
        "`sort | uniq -c | sort -nr` is the most useful three-step in Linux: it turns a messy list into a ranked count. `uniq` only merges neighbours, so the first `sort` is not optional.",
        "`>` empties the file before it writes. If you meant `>>`, the old contents are already gone.",
        "Put quotes around a search that has a space in it: `grep \"Failed password\" auth.log`.",
      ],
      check: {
        q: "What does `grep error app.log | wc -l` print?",
        options: ["The number of lines in app.log that contain error", "Every line in app.log that contains error", "The total number of lines in app.log", "The word error, once for each time it appears"],
        answer: 0,
        why: "`grep` finds the matching lines and passes them down the pipe. `wc -l` counts the lines it is given and prints only the number.",
      },
    },
    {
      slug: "users-and-permissions",
      title: "Users, permissions and sudo",
      body: [
        "Linux was built for many people sharing one machine. So every file has an **owner**, and the system checks who you are before it lets you touch anything. This is the root of Linux security, and the cause of the error you will meet most often: `Permission denied`.",
        "Run `ls -l` and every line starts with ten characters:",
        { code: "-rwxr-x---  1  sam  web  512  Dec 10 09:12  deploy.sh", title: "One line of ls -l" },
        {
          rows: [
            ["`-`", "The first character is the type: `-` for a file, `d` for a directory."],
            ["`rwx`", "What the **owner** may do. Here: read, write and run."],
            ["`r-x`", "What members of the file's **group** may do. Here: read and run, but not change."],
            ["`---`", "What **everyone else** may do. Here: nothing."],
            ["`sam  web`", "The owner is sam. The group is web."],
          ],
        },
        "The three rights mean slightly different things for a file and for a directory:",
        {
          head: ["Right", "What it allows"],
          rows: [
            ["`r` read", "Open a file and look at it. On a directory: list what is inside."],
            ["`w` write", "Change a file. On a directory: create and delete files inside it."],
            ["`x` run", "Run a file as a program. On a directory: go into it with `cd`."],
          ],
        },
        "Permissions are often written as three digits. Each digit is a sum: read is 4, write is 2, run is 1. So 7 is everything, 6 is read and write, 5 is read and run, 4 is read only and 0 is nothing. `chmod 640 report.txt` gives the owner read and write, the group read, and everyone else nothing.",
        { visual: "permission-builder" },
        "One user stands above all of this: **root**, the administrator. Root can read, change and delete anything, which makes it far too dangerous for everyday work. So you stay an ordinary user and borrow root's power for one command at a time with **sudo**.",
        { code: "$ apt install nginx\nE: Could not open lock file - open (13: Permission denied)\n$ sudo apt install nginx\n[sudo] password for sam:" },
        {
          warn: "When something says `Permission denied`, do not reach for `chmod 777`, and do not put `sudo` in front out of habit. Both make the error go away, and both can open a hole or break the system. First ask who owns this and who ought to be allowed. Then grant exactly that.",
        },
        { visual: "shell-permissions" },
        {
          real: "Giving each person and each program only the rights its job needs is called **least privilege**. It is why the web server runs as its own user that cannot read your home directory, and why a break-in through the website does not hand over the whole machine. You will meet this idea in every security lesson that follows.",
        },
      ],
      tricks: [
        "Read 4, write 2, run 1. Add them up for each of the three: **644** for normal files, **600** for private ones, **755** for programs and directories.",
        "`chmod +x file` is the quick way to make a script runnable.",
        "`sudo !!` runs your previous command again with sudo in front. Handy when you forgot it.",
        "If you catch yourself typing `chmod 777`, stop. It is almost never the fix, and auditors search for it.",
      ],
      check: {
        q: "A file shows `-rw-r-----`. Who can read it?",
        options: ["The owner and members of the file's group", "Only the owner", "Everyone on the machine", "Nobody, until someone runs chmod"],
        answer: 0,
        why: "The first `rw-` belongs to the owner, who can read and write. The second, `r--`, lets the group read. The last three dashes mean everyone else gets nothing. As a number this is 640.",
      },
    },
    {
      slug: "processes-and-services",
      title: "Programs, processes and services",
      body: [
        "A program sitting on the disk is only a file. When it runs it becomes a **process**: a living copy in memory, with an owner and a number called its **PID**. A Linux server is running a hundred or more of them right now.",
        {
          head: ["Command", "What it does"],
          rows: [
            ["`ps aux`", "Lists every process, who owns it, and how much CPU and memory it is using."],
            ["`top`", "The same list, live, with the busiest at the top. Press `q` to leave."],
            ["`kill 2317`", "Asks process 2317 to stop."],
            ["`kill -9 2317`", "Forces it to stop, with no chance to save its work. The last resort."],
          ],
        },
        "Some programs are meant to run all the time in the background: the web server, the SSH server, the firewall. These are **services**. On modern Linux they are managed by a system called **systemd**, and you talk to it with one command, `systemctl`.",
        {
          rows: [
            ["`systemctl status nginx`", "Is it running? Since when? What did it last say?"],
            ["`sudo systemctl start nginx`", "Start it now."],
            ["`sudo systemctl stop nginx`", "Stop it now."],
            ["`sudo systemctl restart nginx`", "Stop and start it, usually after changing its settings."],
            ["`sudo systemctl enable nginx`", "Start it automatically at every boot."],
            ["`sudo systemctl disable nginx`", "Do not start it at boot."],
          ],
        },
        {
          warn: "`start` and `enable` are different things. `start` runs the service now and is forgotten at the next reboot. `enable` makes it start at boot and does nothing right now. A new service usually needs both.",
        },
        "When a service will not start, it says why in its log. `journalctl -u nginx` shows the log of one service, newest at the bottom. Add `-f` to follow it live while you try again in another terminal.",
        { visual: "linux-process" },
        {
          real: "The most common outage after planned maintenance: a server is rebooted for updates and one service does not come back, because someone started it by hand months ago and never ran `enable`. After any reboot, check that the services you care about say `active`.",
        },
      ],
      tricks: [
        "The loop for fixing any service: `systemctl status`, read the last lines, `journalctl -u name`, fix it, `systemctl restart`.",
        "Try `kill` before `kill -9`. The polite version lets a program save its work and close its files.",
        "`systemctl status` shows **enabled** or **disabled** on the Loaded line, and **active** or **inactive** on the Active line. Read both.",
      ],
      check: {
        q: "You run `sudo systemctl start nginx` and the website works. After a reboot a week later it is down again. What was missed?",
        options: ["`sudo systemctl enable nginx`, so that it starts at every boot", "`sudo systemctl restart nginx`, to make the start permanent", "`kill -9` on the old process", "Nothing. Services never survive a reboot"],
        answer: 0,
        why: "`start` only affects the present. `enable` is what tells systemd to start the service at boot.",
      },
    },
    {
      slug: "installing-software",
      title: "Installing and updating software",
      body: [
        "On Linux you rarely download an installer from a website. Each distribution keeps a huge, checked collection of software called a **repository**, and a tool called a **package manager** fetches from it. One command installs a program together with everything it depends on. One more updates every program on the machine.",
        "On Ubuntu and Debian the package manager is `apt`:",
        {
          head: ["Command", "What it does"],
          rows: [
            ["`sudo apt update`", "Downloads the latest list of what is available. It installs nothing."],
            ["`sudo apt upgrade`", "Installs newer versions of everything you already have."],
            ["`sudo apt install tree`", "Installs a package."],
            ["`sudo apt remove tree`", "Removes it."],
            ["`apt search keyword`", "Looks for a package by name or description."],
          ],
        },
        "On Red Hat, Rocky and Fedora the tool is `dnf` and the idea is identical: `sudo dnf install tree`, `sudo dnf upgrade`.",
        { visual: "linux-packages" },
        "Updating is not housekeeping. It is security. When a flaw is found in a program, the fix arrives as an update, and the flaw becomes public knowledge on the same day. From then on, attackers scan the internet for machines that have not installed it.",
        {
          warn: "Be wary of instructions that tell you to paste a long command starting with `curl` and ending in `| sudo bash`. That downloads a script from a stranger and runs it as the administrator before you have seen a line of it. Install from your distribution's repository whenever you can. If you really must run a script, download it and read it first.",
        },
        {
          real: "Servers are usually set to install security updates by themselves. On Ubuntu the package that does it is called unattended-upgrades. A person still plans the larger upgrades and the reboots. When an auditor asks how you patch, the answer that ends the conversation is: automatically, every night, and here is the log.",
        },
      ],
      tricks: [
        "`sudo apt update && sudo apt upgrade` is the pair to remember. The `&&` runs the second command only if the first one worked.",
        "If `apt install` cannot find a package, run `sudo apt update` first, then check the spelling.",
        "Remove what you do not use. Every installed program is one more thing to keep patched.",
      ],
      check: {
        q: "What does `sudo apt update` do?",
        options: ["Downloads the latest list of available packages, without installing anything", "Installs the newest version of every package", "Updates only the apt program itself", "Restarts the machine to apply updates"],
        answer: 0,
        why: "`update` refreshes the catalogue, so the machine knows what is new. `upgrade` is the command that installs the newer versions. They are normally run one after the other.",
      },
    },
    {
      slug: "your-first-script",
      title: "Your first shell script",
      body: [
        "When you notice yourself typing the same commands in the same order for the third time, put them in a file. That file is a **shell script**: commands, one per line, run from top to bottom. It is the first step into automation, and it needs nothing you do not already know.",
        { code: '#!/bin/bash\n# Keep a spare copy of my notes\nmkdir -p backups\ncp notes.txt backups/\necho "Backup finished"', title: "backup.sh" },
        {
          rows: [
            ["`#!/bin/bash`", "Always the first line. It tells Linux to run this file with bash."],
            ["`# Keep a spare copy`", "A comment. Everything after `#` is a note for people and is ignored."],
            ["The rest", "Ordinary commands, exactly as you would type them."],
          ],
        },
        "There are two ways to run it. `bash backup.sh` hands the file to bash. Or make it a program once with `chmod +x backup.sh`, and from then on run it as `./backup.sh`.",
        "Scripts become useful when they stop being fixed. A **variable** holds a value under a name. You set it with `NAME=value`, with no spaces around the equals sign, and you use it with a dollar sign in front: `$NAME`. The shell already keeps some for you, such as `$USER` and `$HOME`.",
        { code: '$ SITE=example.com\n$ echo "Checking $SITE"\nChecking example.com' },
        {
          warn: "Quotes matter. Inside double quotes the shell still swaps `$NAME` for its value. Inside single quotes it leaves everything exactly as written. When a script does something strange with a file name that has a space in it, missing quotes are nearly always the reason.",
        },
        { visual: "shell-script" },
        "Real scripts add two more ideas: a **loop**, to repeat something for every item in a list, and **if**, to choose what to do. You do not have to write these yet. Being able to read them is enough for now.",
        { visual: "code-bash" },
        "One last check before you leave this module. Which command would you reach for?",
        { visual: "linux-basics-match" },
        {
          real: "Module 24 takes scripting much further, with arguments, if, loops and functions, and module 16 moves on to Python and Ansible for jobs that outgrow a page. The humble shell script never goes away, though. Every engineer has a folder of ten-line scripts that save them an hour a week.",
        },
      ],
      tricks: [
        "Start every script with `#!/bin/bash` and a comment saying what it is for. You will thank yourself in six months.",
        "Test a new script with `bash -x script.sh`. It prints each command as it runs, so you can see exactly where things go wrong.",
        "Read a script before you run it, always. Especially one you did not write.",
        "No spaces around `=` when you set a variable. `NAME = sam` fails and `NAME=sam` works.",
      ],
      check: {
        q: "Your own script will not start: `./check.sh` says Permission denied. What is the usual fix?",
        options: ["`chmod +x check.sh`", "`sudo ./check.sh`", "`chmod 777 check.sh`", "Rename it to check.exe"],
        answer: 0,
        why: "The file lacks the right to run, and `chmod +x` adds it. Using sudo would run an unchecked script as the administrator, and 777 would let every user on the machine rewrite it.",
      },
    },
  ],
  quiz: [
    { q: "Which command prints the directory you are in?", options: ["`pwd`", "`ls`", "`cd`", "`whoami`"], answer: 0, why: "`pwd` is short for print working directory. `ls` lists what is in it, `cd` moves, and `whoami` names your user." },
    { q: "What does `ls -la` show that plain `ls` does not?", options: ["Details such as permissions and sizes, and hidden files too", "Only the largest files", "The contents of every file", "Files in every directory on the machine"], answer: 0, why: "`-l` is the long view with permissions, owner, size and date. `-a` adds the hidden names that start with a dot." },
    { q: "Which of these is an absolute path?", options: ["`/etc/ssh/sshd_config`", "`projects/site.html`", "`../logs/app.log`", "`./run.sh`"], answer: 0, why: "An absolute path starts at the root, `/`, and means the same from anywhere. The others all start from the directory you are in." },
    { q: "What does the pipe do in `ps aux | grep nginx`?", options: ["It sends the output of `ps aux` into `grep` as its input", "It runs both commands at the same moment and prints both results", "It saves the output of `ps aux` in a file called grep", "It runs `grep` only if `ps aux` fails"], answer: 0, why: "A pipe connects the output of the command on its left to the input of the command on its right." },
    { q: "A private key must be readable and writable by its owner and by nobody else. Which mode is that?", options: ["600", "644", "755", "777"], answer: 0, why: "6 is read plus write for the owner. The two zeros give the group and everyone else nothing." },
    { q: "Why use `sudo` for single commands instead of logging in as root?", options: ["Mistakes and break-ins do less damage, and every privileged command is logged under your name", "Root is slower than a normal user", "Root cannot use the network", "`sudo` commands do not need a password"], answer: 0, why: "Working as an ordinary user limits what an accident or an attacker can do. sudo raises your rights for one command and leaves a record." },
    { q: "What is the difference between `systemctl start` and `systemctl enable`?", options: ["`start` runs the service now, `enable` makes it start at every boot", "`start` is for programs and `enable` is for users", "`enable` runs it now, `start` runs it at boot", "There is none. They are two names for one thing"], answer: 0, why: "They solve different problems, and a new service usually needs both." },
    { q: "You only want the newest 50 lines of a very large log file. Which command?", options: ["`tail -n 50 app.log`", "`head -n 50 app.log`", "`cat app.log`", "`grep 50 app.log`"], answer: 0, why: "Logs grow at the bottom, so `tail` shows the most recent lines. `head` would show the oldest." },
    { q: "What happens to notes.txt when you run `echo hello > notes.txt`?", options: ["Its old contents are replaced by the single line hello", "The line hello is added to the end", "Nothing, because the file already exists", "The file is deleted"], answer: 0, why: "One `>` overwrites. To add to the end of a file, use `>>`." },
    { q: "What is the safest way to install a program on Ubuntu?", options: ["`sudo apt install` from the distribution's repository", "Paste a command from a forum that ends in `| sudo bash`", "Download an installer from the first search result", "Copy the program file from a colleague's USB stick"], answer: 0, why: "Packages in the distribution's repository are checked and signed, and they are updated along with everything else." },
  ],
  tips: [
    "Type along. Reading about a command teaches a little. Typing it ten times teaches a lot.",
    "Break things on purpose in the practice terminals. Start over is one click away.",
    "Read the error message before you do anything else. It is usually the answer.",
    "Keep your own cheat sheet of the commands you had to look up twice.",
    "When you are ready for a real machine, use WSL on Windows or Ubuntu in VirtualBox, and take a snapshot before every experiment.",
  ],
};
