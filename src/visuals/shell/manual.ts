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
  test: page("test", "check something and set the exit code: 0 for yes, 1 for no", [
    ["test -f notes.txt", "is there a file called notes.txt?"],
    ["test -d backups", "is there a directory called backups?"],
    ['[ "$name" = "sam" ]', "are two pieces of text the same?"],
    ['[ "$count" -gt 5 ]', "is a number greater than 5? (-lt, -eq, -ge, -le, -ne too)"],
    ['[ -z "$name" ]', "is the text empty?"],
  ], "[ is another name for test. It needs a space after [ and before ], or bash cannot see them."),
  seq: page("seq", "count", [["seq 5", "1 to 5, one per line"], ["seq 2 4", "2, 3, 4"], ["seq 0 10 50", "0 to 50 in steps of 10"]]),
  printf: page("printf", "print with a layout you choose", [
    ['printf "%s\\n" hello', "%s is a piece of text, \\n starts a new line"],
    ['printf "%-8s %s\\n" name sam', "pad the first column to 8 characters"],
    ['printf "%d files\\n" 3', "%d is a whole number"],
  ], "Unlike echo, printf adds no new line by itself."),
  sleep: page("sleep", "wait before the next command", [["sleep 5", "wait 5 seconds"], ["sleep 2m", "wait 2 minutes"]], "This practice terminal notes the wait instead of making you sit through it."),
  set: page("set", "change how bash behaves", [
    ["set -e", "stop a script at the first command that fails"],
    ["set -u", "treat a variable that was never set as an error"],
    ["set -o pipefail", "a pipeline fails if any part of it fails"],
    ["set -euo pipefail", "all three: the usual first line of a careful script"],
  ]),
  alias: page("alias", "give a long command a short name", [
    ["alias", "list the aliases you have"],
    ["alias ll='ls -la'", "typing ll now runs ls -la"],
    ["unalias ll", "forget it again"],
  ], "An alias typed at the prompt lasts until you close the terminal. Put the line in ~/.bashrc to keep it."),
  unalias: page("unalias", "forget an alias", [["unalias ll", "ll stops being a short name"]]),
  type: page("type", "say what a name really is", [["type ll", "an alias, a function, a builtin or a file"], ["type cd", "cd is built into the shell"]]),
  source: page("source", "run a file's lines in the shell you are in", [["source ~/.bashrc", "load changes to .bashrc without a new terminal"], [". ~/.bashrc", "the same thing, shorter"]], "Running ./file.sh starts a new shell, so its variables vanish when it ends. source keeps them."),
  export: page("export", "pass a variable on to the programs you start", [["export EDITOR=nano", "set it and pass it on"], ["export PATH=\"$HOME/bin:$PATH\"", "add your own bin directory to the search list"]]),
  sed: page("sed", "change text as it flows past", [
    ["sed 's/cat/dog/' pets.txt", "first cat on each line becomes dog"],
    ["sed 's/cat/dog/g' pets.txt", "every cat becomes dog"],
    ["sed '/^#/d' app.conf", "delete lines that start with #"],
    ["sed -i 's/8080/9090/' app.conf", "change the file itself"],
  ], "Without -i, sed only prints the changed text and leaves the file alone. Try it without -i first."),
  awk: page("awk", "pick columns out of lines", [
    ["awk '{print $1}' access.log", "the first word of every line"],
    ["awk -F, '{print $2}' hosts.csv", "the second column, split on commas"],
    ["awk '{print $NF}' file", "the last word of every line"],
    ["awk '$3 > 100' sizes.txt", "only lines whose third column is over 100"],
  ], "$1 is the first column, $2 the second, NF is how many there are. Keep the program in single quotes."),
  du: page("du", "how much space files and directories use", [
    ["du -sh *", "one line per thing here, in K, M and G"],
    ["du -sh /var/log", "one total for a directory"],
    ["du -ah . | sort -h", "everything, smallest first"],
  ], "df says how full the disk is. du says what is filling it."),
  truncate: page("truncate", "set a file's size, usually to empty it", [["truncate -s 0 big.log", "empty the file but keep it"]], "Better than rm for a log a program still has open: the program keeps writing to the same file."),
  basename: page("basename", "the last part of a path", [["basename /var/log/syslog", "syslog"], ["basename report.txt .txt", "report"]]),
  dirname: page("dirname", "everything but the last part of a path", [["dirname /var/log/syslog", "/var/log"]]),
  true: page("true", "do nothing, successfully", [["while true; do ...; done", "loop until something breaks out"]]),
  false: page("false", "do nothing, and fail", [["false || echo failed", "see || at work"]]),
  adduser: page("adduser", "create a user account the friendly way", [["sudo adduser sam", "account, group and /home/sam in one go"]]),
  useradd: page("useradd", "create a user account the low-level way", [["sudo useradd -m sam", "-m makes the home directory: without it there is none"]]),
  usermod: page("usermod", "change a user account", [["sudo usermod -aG sudo sam", "add sam to the sudo group"], ["sudo usermod -aG developers sam", "add sam to developers"]], "Keep the a. -G on its own replaces every group sam is in with just the ones you list."),
  groupadd: page("groupadd", "create a group", [["sudo groupadd developers", "a new, empty group"]]),
  userdel: page("userdel", "remove a user account", [["sudo userdel sam", "remove the account, keep the files"], ["sudo userdel -r sam", "remove the home directory too"]]),
  groups: page("groups", "which groups a user is in", [["groups", "your groups"], ["groups sam", "sam's groups"]], "A new group takes effect the next time that user logs in."),
  passwd: page("passwd", "change a password", [["passwd", "your own"], ["sudo passwd sam", "someone else's"]]),
  "ssh-keygen": page("ssh-keygen", "make an SSH key pair", [["ssh-keygen -t ed25519", "a private key and a .pub public key in ~/.ssh"]], "The .pub half is safe to share. The other half never leaves your machine."),
  "ssh-copy-id": page("ssh-copy-id", "put your public key on a server", [["ssh-copy-id sam@web1", "add it to web1's authorized_keys"]]),
  ssh: page("ssh", "log in to another machine over an encrypted link", [["ssh sam@web1", "log in as sam"], ["ssh web1 uptime", "run one command there and come back"]]),
  crontab: page("crontab", "run commands on a timetable", [
    ["crontab -l", "list your scheduled jobs"],
    ["crontab jobs.txt", "install the jobs in a file"],
    ["crontab -r", "remove all your jobs"],
  ], "Each line is: minute hour day-of-month month day-of-week command. A * means every."),
  tar: page("tar", "pack files into one archive, or unpack one", [
    ["tar -czf backup.tar.gz notes", "create a compressed archive of notes"],
    ["tar -tzf backup.tar.gz", "list what is inside"],
    ["tar -xzf backup.tar.gz -C restore", "unpack into the restore directory"],
  ], "c creates, t lists, x extracts, z compresses, f names the file. Always list a backup before you trust it."),
};

Object.assign(manual, {
  curl: page("curl", "ask a web server for a page", [["curl http://localhost", "print the page"], ["curl -I http://localhost", "print only the headers, with the status code"]], "A status code of 200 means fine, 403 forbidden, 404 not found."),
  nginx: page("nginx", "the web server", [["sudo nginx -t", "test the configuration without starting anything"]], "Test before every restart."),
  sha256sum: page("sha256sum", "work out the fingerprint of a file", [["sha256sum shop.js", "print its fingerprint"], ["sha256sum -c baseline.txt", "check files against a saved list"]], "Change one letter in a file and the whole fingerprint changes."),
  diff: page("diff", "show which lines differ between two files", [["diff old.txt new.txt", "lines with < are only in the first file, lines with > only in the second"]], "No output means that the files are the same."),
});

// Real commands a learner may try that this terminal does not act out, unless a lesson adds them.
export const notIncluded = [
  "apt", "apt-get", "base64", "bg", "curl", "diff", "dig", "dmesg", "dnf", "docker", "fg", "firewall-cmd",
  "git", "gpg", "groupadd", "gunzip", "gzip", "host", "htop", "ifconfig", "ip", "iptables", "jobs", "journalctl", "kill", "killall", "last",
  "ln", "lsblk", "make", "mount", "nc", "netstat", "nft", "nginx", "nmap", "node", "nslookup", "openssl", "pacman", "ping", "pip", "pkill",
  "python", "python3", "reboot", "rsync", "scp", "service", "sha256sum", "shutdown", "snap", "ss", "ssh",
  "su", "systemctl", "tcpdump", "tee", "top", "tr", "traceroute", "ufw", "umount", "unzip", "w", "watch", "wget",
  "who", "xargs", "yum", "zip",
  // Real commands that only some lessons' terminals include.
  "adduser", "crontab", "deluser", "groups", "passwd", "ssh-copy-id", "ssh-keygen", "tar", "useradd", "userdel", "usermod",
];
