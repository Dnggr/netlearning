import type { Module } from "./types";

export const module22: Module = {
  slug: "linux-command-line",
  title: "Command line power tools",
  summary: "Work faster and smarter at the prompt: wildcards, history and aliases, finding any file, slicing text with cut, awk and sed, editing files in nano, and the variables that shape your shell.",
  lessons: [
    {
      slug: "shortcuts",
      title: "Wildcards, history and aliases",
      body: [
        "Linux from zero taught you the commands. This module is about using them quickly. The people who look fast at a terminal are not typing faster than you. They are typing less.",
        "The first trick is the **wildcard**: a character that stands for other characters in a file name. Instead of naming five files, you describe them.",
        {
          head: ["Pattern", "Matches"],
          rows: [
            ["`*`", "Any number of characters, even none. `*.log` is every name ending in .log."],
            ["`?`", "Exactly one character. `photo?.jpg` matches photo1.jpg but not photo10.jpg."],
            ["`[abc]`", "One character from the list. `report-[jf]*` matches report-jan and report-feb."],
            ["`[0-9]`", "One character from a range. `[!0-9]` means anything that is not a digit."],
          ],
        },
        "The important part: the **shell** expands the pattern, not the command. When you type `rm *.log`, bash first swaps `*.log` for the list of matching names, and `rm` receives an ordinary list. That is why every command understands wildcards without doing anything special.",
        { visual: "glob-tester" },
        {
          warn: "A wildcard with `rm` deletes everything it matches, at once, with no bin to fish it out of. Before `rm` with a pattern, run `ls` with the same pattern and read the list. A stray space, as in `rm * .log`, means delete everything here, then a file called .log.",
        },
        "The second trick is the **history**. bash remembers what you typed. Press the up arrow to step back through earlier commands, change one and press Enter. `history` lists them with numbers, and a few shortcuts save more typing.",
        {
          rows: [
            ["Up and down arrows", "Step through earlier commands."],
            ["`!!`", "The whole previous command. `sudo !!` reruns it with sudo when you forgot."],
            ["Ctrl+R", "Search the history: type part of a command and the latest match appears."],
            ["Tab", "Finish a file or command name. Press it twice to see all the choices."],
            ["Ctrl+C", "Give up on the line you are typing, or stop a running command."],
          ],
        },
        "The third trick is the **alias**: a short name for a longer command. `alias ll='ls -la'` means typing `ll` runs `ls -la`. Aliases typed at the prompt last until the terminal closes. The last lesson of this module shows how to keep them for good.",
        { visual: "shell-shortcuts" },
      ],
      tricks: [
        "Press Tab all the time. It saves typing, and when it refuses to complete a name, that name is wrong.",
        "`sudo !!` is the quickest fix for a Permission denied you did not expect.",
        "Before `rm` with a star in it, swap `rm` for `ls` and look at what it would delete.",
        "`type` tells you whether a name is an alias. Use it when a command behaves strangely on someone else's machine.",
      ],
      check: {
        q: "Which names does `ls file?.txt` match?",
        options: ["file1.txt and fileA.txt, but not file10.txt", "Every name that starts with file", "Only a file literally called file?.txt", "file.txt, file1.txt and file10.txt"],
        answer: 0,
        why: "`?` stands for exactly one character. file10.txt has two characters there, and file.txt has none.",
      },
    },
    {
      slug: "finding-files",
      title: "Finding any file",
      body: [
        "Servers hold hundreds of thousands of files. Sooner or later you need one and have no idea where it is: a config file, a log that filled the disk, a script someone mentioned. Two commands cover nearly every search.",
        "**find** searches by name, type and size. You give it a place to start, and it walks every directory below.",
        {
          rows: [
            ['`find /etc -name "*.conf"`', "Names that end in .conf, anywhere under /etc."],
            ['`find . -iname "readme*"`', "The same idea, ignoring upper and lower case. The dot means start here."],
            ["`find /var -type d -name logs`", "Directories only. `-type f` means files only."],
            ["`find /var -size +1G`", "Files bigger than a gigabyte. `+100M` is over 100 megabytes."],
            ["`find /home -mtime -1`", "Changed in the last day. Useful after something mysterious happened."],
          ],
        },
        "Keep the quotes around a pattern given to find. Without them the shell expands the star itself, in the directory you are in, before find ever sees it.",
        "**grep -r** searches inside files instead. It reads every file below a directory and prints the lines that match. Add `-l` for just the file names, `-i` to ignore case and `-n` for line numbers.",
        { code: '$ grep -rl "10.0.0.5" /etc\n/etc/hosts\n/etc/nginx/sites-enabled/shop.conf', title: "Which config files still mention the old address?" },
        "The third question is where a command lives. **which** answers it: `which python3` prints `/usr/bin/python3`. If which prints nothing, the command is not installed, or it is not in any of the directories bash searches.",
        {
          tip: "Searching from `/` reads the whole disk and fills the screen with Permission denied. Start as close to the answer as you can guess, such as `/etc` for settings, `/var/log` for logs and `/home` for people's files. Add `2>/dev/null` to the end to hide the error messages.",
        },
        { visual: "shell-find" },
        {
          real: "Passwords written into code files are one of the most common findings in a security review. `grep -ri password` across a project takes a second and finds them before an attacker does.",
        },
      ],
      tricks: [
        "find for names, grep -r for contents. Ask yourself which one you know: what the file is called, or what is written in it.",
        "Start narrow. `find /etc` takes a moment, `find /` can take minutes.",
        "`2>/dev/null` throws error messages away. Use it to hide pages of Permission denied, never to hide errors you have not read.",
      ],
      check: {
        q: "You remember that a config file contains the word `max_connections`, but not its name. Which command finds it?",
        options: ["`grep -rl max_connections /etc`", '`find /etc -name "max_connections"`', "`which max_connections`", "`ls /etc | grep max_connections`"],
        answer: 0,
        why: "You know what is inside the file, not what it is called, so search the contents. find and ls only look at names, and which looks for programs.",
      },
    },
    {
      slug: "text-tools",
      title: "Slicing text: cut, sort, uniq, awk and sed",
      body: [
        "Logs, CSV exports, command output and config files are all plain text, one record per line. A handful of small tools take that text apart, and pipes join them together. Linux from zero showed you `grep`, `sort` and `uniq`. Here are the rest.",
        "**cut** takes columns out of lines that use one character as a separator, such as a comma. `-d` names the separator and `-f` picks the field.",
        { code: "$ cut -d , -f 1,3 hosts.csv\nweb01,ubuntu\ndb01,rocky", title: "Columns 1 and 3 of a CSV file" },
        "**awk** does the same for columns separated by spaces, however many there are, which is how logs and command output are laid out. `$1` is the first column, `$2` the second and `$NF` the last. It can also filter: `awk '$9 == 404'` keeps lines whose ninth column is 404.",
        { visual: "field-picker" },
        "To count things, pull out a column, `sort` it so that identical lines sit together, and count each group with `uniq -c`. Then `sort -nr` puts the biggest number on top. This one pipeline answers questions like: which address made the most requests? which user failed to log in most often?",
        { code: "$ awk '{print $1}' access.log | sort | uniq -c | sort -nr | head -n 3\n    412 203.0.113.50\n     38 198.51.100.7\n     11 192.0.2.44", title: "The top three visitors" },
        "**sed** changes text as it flows past. Its most common job is find and replace: `s/old/new/` changes the first match on each line, and `s/old/new/g` changes every one. `/pattern/d` deletes the lines that match.",
        {
          rows: [
            ["`sed 's/8080/9090/' app.conf`", "Print the file with the change. The file itself stays as it was."],
            ["`sed -i 's/8080/9090/' app.conf`", "Make the change in the file. `-i` means in place."],
            ["`sed '/^#/d' app.conf`", "Print the file without its comment lines."],
          ],
        },
        {
          warn: "Always run sed without `-i` first and read the output. With `-i`, a mistake is written straight into the file. On anything important, `cp app.conf app.conf.bak` first.",
        },
        { visual: "shell-text" },
      ],
      tricks: [
        "Separated by one character, like a comma? cut. Separated by spaces? awk.",
        "`sort | uniq -c | sort -nr` is the counting pipeline. You will type it hundreds of times.",
        "Keep awk and sed programs in single quotes, so that the shell leaves `$1` alone for awk to read.",
        "sed without `-i` is a free preview. Use it.",
      ],
      check: {
        q: "Why does `uniq -c` need `sort` in front of it?",
        options: ["uniq only merges identical lines that sit next to each other", "uniq cannot read files, only pipes", "sort makes uniq run faster", "uniq counts characters unless the text is sorted"],
        answer: 0,
        why: "uniq compares each line only with the one before it. Without sorting, the same address scattered through a log is counted as many separate groups.",
      },
    },
    {
      slug: "editing-files",
      title: "Editing files with nano, and escaping vim",
      body: [
        "Sooner or later you need to change a file on a server: a setting, a cron job, a line in `/etc/hosts`. There is no mouse and no Notepad. You use an editor that runs inside the terminal.",
        "**nano** is the friendly one, installed on nearly every system. Open a file with `nano app.conf` (add sudo for system files). Move with the arrow keys and type as you would anywhere else. The commands are listed at the bottom of the screen, where `^` means the Ctrl key.",
        {
          head: ["Keys", "What they do"],
          rows: [
            ["Ctrl+O, then Enter", "Save. nano calls it Write Out, and Enter keeps the same file name."],
            ["Ctrl+X", "Leave. If there are unsaved changes, nano asks: Y to save, N to throw them away."],
            ["Ctrl+W", "Search for a word."],
            ["Ctrl+K and Ctrl+U", "Cut the whole line, and paste it back somewhere else."],
          ],
        },
        { visual: "nano-trainer" },
        "The other editor you will meet is **vim**. It is very powerful and very confusing at first, because typing letters does not insert them until you switch modes. Some systems open it by default, for example from `crontab -e` or `git commit`. You do not need to learn it now. You only need to know how to get out.",
        {
          rows: [
            ["Esc", "Always press this first. It leaves whatever mode you are in."],
            ["`:q!` then Enter", "Quit and throw away any changes."],
            ["`:wq` then Enter", "Save and quit."],
            ["`i`", "Start typing text. Esc stops again."],
          ],
        },
        {
          tip: "Tell programs to use nano instead of vim by setting `export EDITOR=nano` in your `~/.bashrc`. The next lesson shows how.",
        },
        {
          warn: "Before editing an important system file, make a copy: `sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak`. If the service will not start afterwards, you can put the old file back in seconds.",
        },
      ],
      tricks: [
        "In nano the bottom two lines are the manual. Read them.",
        "Stuck in an editor you do not know? Esc, then `:q!`, then Enter gets you out of vim.",
        "Copy a system file before you change it. Every time.",
      ],
      check: {
        q: "You have changed a file in nano and want to keep the change. What do you press?",
        options: ["Ctrl+O and Enter to save, then Ctrl+X to leave", "Ctrl+S, then close the terminal", "Esc, then :wq", "Ctrl+C twice"],
        answer: 0,
        why: "Ctrl+O writes the file out, and Enter confirms the name. Ctrl+X then leaves. Esc and :wq are the vim way, and Ctrl+C does not save anything.",
      },
    },
    {
      slug: "environment",
      title: "Variables, PATH and .bashrc",
      body: [
        "Your shell carries a set of named settings called **environment variables**. Programs read them to learn about you: `$HOME` is your home directory, `$USER` your name, `$SHELL` your shell. `env` lists them all, and `echo $HOME` prints one.",
        "You can set your own with `NAME=value`. That variable belongs to this shell only. Put **export** in front, `export NAME=value`, and every program started from this shell receives it too. That is how you tell tools which editor, proxy or language to use.",
        "One variable matters more than the others: the **PATH variable**, usually just called PATH. When you type `ls`, bash does not search the whole disk. It looks in each directory listed in PATH, left to right, and runs the first file called ls that is allowed to run.",
        { code: "$ echo $PATH\n/home/sam/bin:/usr/local/bin:/usr/bin:/bin\n$ which ls\n/usr/bin/ls", title: "Where bash looks for commands" },
        "That explains two things that puzzle beginners. A script in the directory you are in needs `./` in front, because the current directory is not on the PATH. And a program you just installed is \"not found\" when it went somewhere that is not on the PATH. The fix is to add that directory: `export PATH=\"$HOME/bin:$PATH\"`.",
        {
          warn: "Always keep `$PATH` at the end when you change it. `export PATH=/home/sam/bin` on its own replaces the whole list, and suddenly `ls`, `cat` and everything else are not found. Open a new terminal to get the old PATH back.",
        },
        "Everything you set at the prompt disappears when the terminal closes. To keep it, put it in **.bashrc**: a file in your home directory that bash runs every time a terminal opens. Aliases, PATH changes and exported settings all belong there.",
        { visual: "code-bashrc" },
        "After changing `.bashrc`, either open a new terminal or load it into the current one with `source ~/.bashrc`.",
        { visual: "shell-environment" },
        "Check what you have learned in this module before moving on.",
        { visual: "command-line-match" },
        {
          real: "Most \"it works on my machine\" problems come down to the environment: a different PATH, a missing variable, an alias someone forgot they had. `env`, `echo $PATH` and `type` are the first three things to compare.",
        },
      ],
      tricks: [
        "No spaces around `=`. `NAME=value` works and `NAME = value` runs a command called NAME.",
        "Command not found, right after installing something? `echo $PATH` and check where it was installed.",
        "Keep a second terminal open while you test a change to `.bashrc`. If you break it, you can still fix it.",
      ],
      check: {
        q: "You put a script called `deploy` in `~/bin`, made it executable, and `deploy` still says command not found. What is the most likely reason?",
        options: ["~/bin is not in your PATH", "Scripts cannot be run by name", "The script needs to be called deploy.sh", "You need to run it with sudo"],
        answer: 0,
        why: "bash only finds commands in the PATH directories. Add `export PATH=\"$HOME/bin:$PATH\"` to `.bashrc` and open a new terminal.",
      },
    },
  ],
  quiz: [
    { q: "What does the shell do with `*.log` in `rm *.log`?", options: ["Replaces it with the list of matching file names before rm runs", "Passes the star to rm, which works out the names itself", "Deletes every file whose name contains log", "Asks before deleting each file"], answer: 0, why: "Wildcards are expanded by the shell. rm only ever sees a list of names." },
    { q: "Which pattern matches `photo1.jpg` and `photo2.jpg` but not `photo10.jpg`?", options: ["`photo?.jpg`", "`photo*.jpg`", "`photo.jpg`", "`*.jpg`"], answer: 0, why: "? stands for exactly one character." },
    { q: "You typed a long command and got Permission denied. What is the quickest way to run it again as the administrator?", options: ["`sudo !!`", "`sudo up`", "`!! sudo`", "`su -c`"], answer: 0, why: "!! is the whole previous command, so sudo !! reruns it with sudo." },
    { q: "Which command lists files bigger than 500 MB under /var?", options: ["`find /var -size +500M`", "`ls -lh /var | grep 500M`", "`du /var 500M`", "`grep -r 500M /var`"], answer: 0, why: "find's -size test with + means bigger than." },
    { q: "What does `awk '{print $NF}'` print?", options: ["The last column of every line", "The number of columns on every line", "The first column", "Nothing, NF is not a column"], answer: 0, why: "NF is the number of fields, so $NF is the last one." },
    { q: "What does `sed 's/http:/https:/g' site.conf` do to the file?", options: ["Nothing. It prints the changed text, and the file stays the same", "Changes every http: to https: in the file", "Deletes every line with http: in it", "Changes only the first http: in the file"], answer: 0, why: "Without -i, sed only prints. Add -i to change the file." },
    { q: "You are in vim by accident. How do you leave without saving?", options: ["Esc, then `:q!` and Enter", "Ctrl+X", "Ctrl+C", "Type exit and press Enter"], answer: 0, why: "Esc leaves insert mode, and :q! quits without saving." },
    { q: "After `export PATH=/opt/tools/bin`, every command says not found. Why?", options: ["The whole PATH was replaced, so the normal directories are gone", "/opt/tools/bin does not exist", "export cannot change PATH", "The shell needs a reboot"], answer: 0, why: "Always add to the list: `export PATH=/opt/tools/bin:$PATH`." },
    { q: "Where do you put an alias so that it is there in every new terminal?", options: ["In ~/.bashrc", "In /etc/hosts", "In the history", "Nowhere. Aliases cannot be kept"], answer: 0, why: "bash reads ~/.bashrc every time a terminal opens." },
    { q: "Which pipeline counts how many times each value appears?", options: ["`sort | uniq -c | sort -nr`", "`uniq -c | sort`", "`wc -l | sort`", "`grep -c | uniq`"], answer: 0, why: "Sort first so that identical lines sit together, count them, then sort by the count." },
  ],
  tips: [
    "Learn one shortcut a day and use it until it is a habit. Tab and the up arrow first.",
    "Read every command with a wildcard in it before you press Enter, especially with rm.",
    "Keep your aliases and PATH in ~/.bashrc, and keep a copy of that file somewhere safe.",
    "When a pipeline gets long, build it one piece at a time and look at the output after each pipe.",
    "Copy a config file before you edit it. It costs nothing and saves hours.",
  ],
};
