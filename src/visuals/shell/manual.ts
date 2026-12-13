// The built-in help for the practice terminal: what `man ls` and `ls --help` print.
// Written for someone meeting each command for the first time.

function page(name: string, what: string, uses: [string, string][], note?: string): string[] {
  const width = Math.max(...uses.map(([command]) => command.length));
  return [`${name}: ${what}`, "", ...uses.map(([command, does]) => `  ${command.padEnd(width)}   ${does}`), ...(note ? ["", note] : [])];
}

export const manual: Record<string, string[]> = {
  pwd: page("pwd", "print the directory you are in", [["pwd", "show the full path of where you are"]], "pwd stands for print working directory."),
  ls: page("ls", "list what is in a directory", [
    ["ls", "names in the directory you are in"],
    ["ls -l", "long view: permissions, owner, size, date"],
    ["ls -a", "include hidden names (they start with a dot)"],
    ["ls -la /etc", "both at once, for another directory"],
  ]),
  cd: page(
    "cd",
    "change directory: move somewhere else",
    [
      ["cd projects", "go into projects"],
      ["cd ..", "go up one level"],
      ["cd /var/log", "go to an exact place"],
      ["cd", "go home"],
      ["cd -", "go back to where you just were"],
    ],
    "A path that starts with / is absolute: it works from anywhere. Any other path starts from where you are now.",
  ),
  tree: page("tree", "draw a directory and everything inside it", [
    ["tree", "draw the directory you are in"],
    ["tree /etc", "draw another directory"],
    ["tree -a", "include hidden names"],
  ]),
  find: page("find", "search a directory tree for names", [
    ['find . -name "*.log"', "every name ending .log, from here down"],
    ["find /etc -type d", "directories only"],
    ["find . -type f", "files only"],
  ], 'Keep the quotes around a pattern with * in it, or the shell expands the star before find ever sees it.'),
  cat: page("cat", "print a whole file", [
    ["cat notes.txt", "print the file"],
    ["cat -n notes.txt", "with line numbers"],
    ["cat a.txt b.txt", "one after the other"],
  ], "Fine for short files. For a long one use less, head or tail."),
  less: page("less", "read a long file one screen at a time", [["less /var/log/syslog", "open the file"]], "On a real system: Space for the next screen, /word to search, q to leave."),
  more: page("more", "read a long file one screen at a time", [["more notes.txt", "open the file"]], "less does the same job and can also scroll backwards."),
  head: page("head", "the first lines of a file", [
    ["head app.log", "first 10 lines"],
    ["head -n 3 app.log", "first 3 lines"],
  ]),
  tail: page("tail", "the last lines of a file", [
    ["tail app.log", "last 10 lines"],
    ["tail -n 3 app.log", "last 3 lines"],
    ["tail -f app.log", "keep watching for new lines"],
  ], "Logs grow at the bottom, so tail is how you see what just happened."),
  grep: page("grep", "print only the lines that contain a pattern", [
    ["grep error app.log", "lines containing error"],
    ["grep -i error app.log", "ignore upper and lower case"],
    ["grep -v debug app.log", "lines that do NOT match"],
    ["grep -c error app.log", "count the matching lines"],
    ["grep -n error app.log", "show line numbers"],
    ["grep -r TODO .", "search every file from here down"],
    ['grep -E "a|b" app.log', "either a or b"],
    ['grep -o "[0-9]*" app.log', "print only the part that matched"],
  ]),
  wc: page("wc", "count lines, words and characters", [
    ["wc notes.txt", "lines, words, characters"],
    ["wc -l notes.txt", "lines only"],
    ["ls | wc -l", "count how many things ls printed"],
  ]),
  sort: page("sort", "put lines in order", [
    ["sort names.txt", "A to Z"],
    ["sort -r names.txt", "reversed"],
    ["sort -n sizes.txt", "as numbers, so 9 comes before 10"],
    ["sort -u names.txt", "drop duplicates"],
  ]),
  uniq: page("uniq", "merge repeated lines that sit next to each other", [
    ["sort names.txt | uniq", "each line once"],
    ["sort names.txt | uniq -c", "each line with how often it appeared"],
  ], "uniq only notices repeats on neighbouring lines, so sort first."),
  cut: page("cut", "keep only some columns of each line", [
    ['cut -d " " -f 1 app.log', "first word of every line"],
    ['cut -d : -f 1 /etc/passwd', "everything before the first colon"],
  ], "-d is the character that separates the columns. -f is which columns to keep."),
  mkdir: page("mkdir", "make a directory", [
    ["mkdir projects", "make one directory"],
    ["mkdir -p a/b/c", "make every missing level on the way"],
  ]),
  rmdir: page("rmdir", "remove an empty directory", [["rmdir old", "remove old, but only if it is empty"]]),
  touch: page("touch", "make an empty file", [["touch notes.txt", "make the file if it is not there yet"]]),
  cp: page("cp", "copy", [
    ["cp notes.txt backup.txt", "copy a file to a new name"],
    ["cp notes.txt projects/", "copy it into a directory"],
    ["cp -r projects archive", "copy a directory and everything in it"],
  ]),
  mv: page("mv", "move or rename", [
    ["mv old.txt new.txt", "rename"],
    ["mv notes.txt projects/", "move into a directory"],
  ], "Linux has no separate rename command. Renaming is moving to a new name."),
  rm: page("rm", "remove for good", [
    ["rm notes.txt", "remove a file"],
    ["rm -r old", "remove a directory and everything in it"],
    ["rm -f notes.txt", "do not complain if it is missing"],
  ], "There is no recycle bin. Read the line twice before you press Enter."),
  echo: page("echo", "print some text", [
    ["echo hello", "print hello"],
    ['echo "hi $USER"', "use a variable inside the text"],
    ["echo hello > file.txt", "save it as the file's contents"],
    ["echo more >> file.txt", "add it as a new last line"],
  ], "One > replaces the whole file. Two >> add to the end."),
  chmod: page("chmod", "change who may read, write or run a file", [
    ["chmod +x backup.sh", "let it run as a program"],
    ["chmod 644 notes.txt", "owner reads and writes, everyone else reads"],
    ["chmod 600 secret.txt", "owner only"],
    ["chmod go-w notes.txt", "take write away from group and others"],
  ], "Each digit is read 4 + write 2 + run 1, for owner, then group, then everyone else."),
  chown: page("chown", "change who owns a file", [
    ["sudo chown sam notes.txt", "give it to sam"],
    ["sudo chown sam:web notes.txt", "owner sam, group web"],
    ["sudo chown -R sam site", "the directory and everything in it"],
  ], "Only the administrator may give files away, so it needs sudo."),
  sudo: page("sudo", "run one command as the administrator", [["sudo cat /etc/shadow", "run cat as root"]], "sudo is for the one command that needs it, not for every command. If something says Permission denied, first ask why."),
  whoami: page("whoami", "print the user you are logged in as", [["whoami", "your user name"]]),
  id: page("id", "your user number and the groups you belong to", [["id", "who you are and your groups"]]),
  hostname: page("hostname", "the name of this machine", [["hostname", "print it"]]),
  uname: page("uname", "which system this is", [
    ["uname", "the kernel name"],
    ["uname -a", "everything it knows"],
  ]),
  date: page("date", "the date and time", [["date", "print it"]]),
  uptime: page("uptime", "how long the machine has been running", [["uptime", "time up, users, and load"]]),
  df: page("df", "how full the disks are", [["df -h", "sizes in GB and MB"]]),
  free: page("free", "how much memory is in use", [["free -h", "sizes in GB and MB"]]),
  ps: page("ps", "the programs running right now", [
    ["ps", "the ones in this terminal"],
    ["ps aux", "every one on the machine"],
  ]),
  which: page("which", "where a command lives on disk", [["which ls", "the file that runs when you type ls"]]),
  file: page("file", "say what kind of thing a file is", [["file backup.sh", "text, script, directory and so on"]]),
  env: page("env", "list the variables the shell carries", [["env", "every variable and its value"]]),
  history: page("history", "the commands you have typed", [["history", "numbered, oldest first"]], "The up arrow walks back through the same list."),
  clear: page("clear", "wipe the screen", [["clear", "a fresh screen. Nothing is deleted."]]),
  man: page("man", "the manual for a command", [["man ls", "how ls works"]], "On a real system man pages are long. Press q to leave one."),
  help: page("help", "list the commands this terminal knows", [["help", "show the list"]]),
};

// Real commands a learner may try that this terminal does not act out, unless a lesson adds them.
export const notIncluded = [
  "alias", "apt", "apt-get", "awk", "base64", "bg", "crontab", "curl", "diff", "dig", "dmesg", "dnf", "docker", "du", "fg", "firewall-cmd",
  "git", "gpg", "groupadd", "gunzip", "gzip", "host", "htop", "ifconfig", "ip", "iptables", "jobs", "journalctl", "kill", "killall", "last",
  "ln", "lsblk", "make", "mount", "nc", "netstat", "nft", "nmap", "node", "nslookup", "openssl", "pacman", "passwd", "ping", "pip", "pkill",
  "printf", "python", "python3", "reboot", "rsync", "scp", "sed", "service", "sha256sum", "shutdown", "sleep", "snap", "source", "ss", "ssh",
  "su", "systemctl", "tar", "tcpdump", "tee", "top", "tr", "traceroute", "ufw", "umount", "unzip", "useradd", "usermod", "w", "watch", "wget",
  "who", "xargs", "yum", "zip",
];
