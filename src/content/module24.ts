import type { Module } from "./types";

export const module24: Module = {
  slug: "shell-scripting",
  title: "Shell scripting",
  summary: "Turn commands into tools: scripts that take arguments, make decisions with exit codes and if, repeat work with loops, stay safe with functions and strict mode, and finish as a health check you can schedule.",
  lessons: [
    {
      slug: "arguments-and-quotes",
      title: "Arguments and quotes",
      body: [
        "The first script in Linux from zero did the same thing every time. A useful script takes instructions: which server to check, which file to back up. Those are **arguments**, the words after the script's name, and inside the script they arrive as numbered variables.",
        {
          head: ["Variable", "Holds"],
          rows: [
            ["`$1`, `$2` …", "The first argument, the second, and so on."],
            ["`$#`", "How many arguments there were."],
            ['`"$@"`', "All of them, each one kept whole."],
            ["`$0`", "The name the script was started with."],
          ],
        },
        "So `./backup.sh /var/www site` starts the script with `$1` set to `/var/www` and `$2` set to `site`. Try it, and then break it on purpose:",
        { visual: "script-args" },
        "That experiment shows the most important rule in shell scripting. When the shell swaps a variable for its value, it then splits the value at every space, unless it is inside double quotes. A file called `my notes.txt` becomes two words, `my` and `notes.txt`, and a command such as `rm $file` would try to delete two files that do not exist, or worse, two that do.",
        {
          rows: [
            ['`"$file"`', "Double quotes: the value is swapped in and kept as one word. Use this nearly always."],
            ["`'$file'`", "Single quotes: nothing is swapped. You get the five characters $file."],
            ["`$file`", "No quotes: swapped in, then split at spaces and expanded if it has a star in it."],
          ],
        },
        "To keep a command's output in a variable, use **command substitution**: `today=$(date +%F)` runs `date` and stores what it printed. Then `cp notes.txt \"notes-$today.txt\"` makes a dated copy.",
        "A default value saves an argument from being required: `limit=${1:-80}` means use the first argument, or 80 if there was none.",
        {
          warn: 'Quote every variable that holds a file name: `rm "$file"`, `cp "$src" "$dest"`. Scripts that skip the quotes work for months, until the first file with a space in its name.',
        },
      ],
      tricks: [
        'When in doubt, put double quotes around it: `"$1"`, `"$file"`, `"$@"`.',
        "Single quotes mean exactly what you typed. Double quotes still swap in variables.",
        "`$(command)` runs a command and pastes in what it printed.",
        "`${1:-default}` gives an argument a sensible default.",
      ],
      check: {
        q: 'A script runs `rm $1`, and you call it as `./clean.sh "old notes.txt"`. What happens?',
        options: ["rm is given two names, old and notes.txt, because $1 is not quoted", "rm deletes the file old notes.txt", "The script refuses to run", "rm deletes every file in the directory"],
        answer: 0,
        why: 'Without quotes, the value is split at the space. `rm "$1"` keeps it as one name.',
      },
    },
    {
      slug: "exit-codes-and-if",
      title: "Exit codes, tests and if",
      body: [
        "Every command finishes by reporting a number called its **exit code**. 0 means it worked. Anything else means it failed, and the number often says how. The shell keeps the last one in `$?`.",
        { code: "$ ls notes.txt\nnotes.txt\n$ echo $?\n0\n$ ls nothing.txt\nls: cannot access 'nothing.txt': No such file or directory\n$ echo $?\n2", title: "Success is 0" },
        "You have already used exit codes without knowing it. `&&` runs the next command only if the last one succeeded, and `||` only if it failed. `mkdir backups && cp notes.txt backups/` never copies into a directory that could not be made.",
        "**test**, usually written as `[ ]`, is a command whose only job is to set an exit code. It checks one thing and answers yes with 0 or no with 1.",
        {
          head: ["Test", "True when"],
          rows: [
            ['`[ -f "$file" ]`', "It is a file that exists. `-d` for a directory, `-e` for anything."],
            ['`[ -z "$name" ]`', "The text is empty. `-n` is the opposite."],
            ['`[ "$a" = "$b" ]`', "Two pieces of text are the same. `!=` for different."],
            ['`[ "$n" -gt 5 ]`', "A number is greater than 5. Also `-lt`, `-eq`, `-ne`, `-ge` and `-le`."],
          ],
        },
        "**if** runs a command and chooses a branch by its exit code. The command is very often a test, but any command works: `if grep -q ERROR app.log` reads naturally as: if the log contains ERROR.",
        { code: 'if [ -z "$1" ]; then\n  echo "Usage: ./greet.sh NAME" >&2\n  exit 1\nelif [ "$1" = root ]; then\n  echo "Not greeting root."\nelse\n  echo "Hello, $1"\nfi', title: "if, elif, else and fi" },
        "Two details in that script are worth copying. `>&2` sends the message to the error output, where messages about problems belong. And `exit 1` ends the script with a failure code, so that whatever started it, a person, cron or another script, knows it did not work.",
        {
          warn: "The spaces inside `[ ]` are required. `[\"$a\"=\"$b\"]` is one long word that bash cannot understand. Write `[ \"$a\" = \"$b\" ]`, with a space on each side of every part.",
        },
        { visual: "shell-decisions" },
      ],
      tricks: [
        "0 is success. That feels backwards until you think of it as zero problems.",
        "Read `$?` straight away. The very next command replaces it.",
        "`-eq` and `-gt` compare numbers. `=` and `!=` compare text.",
        "Finish with `exit 1` when something is wrong, so that cron and other scripts can tell.",
      ],
      check: {
        q: 'What does `[ -d backups ] || mkdir backups` do?',
        options: ["Makes the backups directory only if it does not exist yet", "Always makes the directory", "Deletes backups if it exists", "Prints whether backups exists"],
        answer: 0,
        why: "The test fails when there is no such directory, and || runs mkdir only after a failure.",
      },
    },
    {
      slug: "loops",
      title: "Loops: doing it for every item",
      body: [
        "The real reason to write a script is repetition. Doing something to one file is a command. Doing it to three hundred files, or on forty servers, is a **loop**.",
        "A **for loop** runs the same lines once for each item in a list. Each time round, a variable holds the current item.",
        { code: 'for host in web01 web02 db01; do\n  echo "Checking $host"\n  ssh "$host" uptime\ndone', title: "One block, three servers" },
        "The list can come from anywhere: words you type, a wildcard such as `*.log`, a range such as `$(seq 1 10)`, or the output of a command such as `$(cat servers.txt)`. The lines between `do` and `done` are the body.",
        "A **while loop** repeats as long as a command succeeds. It suits counting, waiting and retrying, when you do not know the list in advance.",
        { code: 'tries=1\nwhile ! ping -c 1 web01 > /dev/null; do\n  echo "web01 not up yet, attempt $tries"\n  tries=$((tries + 1))\n  sleep 5\ndone\necho "web01 is answering"', title: "Wait until a server answers" },
        "`$(( ))` does whole-number sums: `$((tries + 1))` is one more than tries. `break` leaves a loop early, and `continue` skips to the next item.",
        {
          warn: "A while loop whose test never fails runs for ever. On a real system Ctrl+C stops it. Before running a loop that changes or deletes things, replace the command with `echo` first, so that the loop prints what it would do.",
        },
        { visual: "shell-loops" },
      ],
      tricks: [
        "Dry run first: put `echo` in front of the dangerous command inside the loop, check the list it prints, then take echo away.",
        'Quote the loop variable: `"$f"`, so that names with spaces survive.',
        "for when you have the list. while when you are waiting for something to change.",
      ],
      check: {
        q: 'What does `for f in *.txt; do cp "$f" "$f.bak"; done` do?',
        options: ["Makes a .bak copy of every .txt file in the directory", "Copies one file called *.txt", "Renames every .txt file to .bak", "Copies the .bak files back to .txt"],
        answer: 0,
        why: "The wildcard makes the list, and the body runs once for each name, copying it to the same name with .bak added.",
      },
    },
    {
      slug: "functions-and-safety",
      title: "Functions and safe scripts",
      body: [
        "Once a script passes about twenty lines, two problems appear. The same few lines turn up in several places, and a failure in the middle goes unnoticed while the rest of the script carries on regardless. Functions solve the first and strict mode the second.",
        "A **function** gives a name to a group of commands. You define it once, near the top, and then call it like any other command. Inside, it has its own `$1`, `$2` and `$#`, and `local` keeps a variable from leaking out into the rest of the script. `return 1` ends the function with a failure code.",
        { visual: "code-safe-script" },
        "By default bash is forgiving in a dangerous way. When a command fails, it prints an error and runs the next line anyway. Imagine a script that changes into a directory and then deletes everything in it. If the change of directory fails, the delete runs wherever the script happens to be.",
        "**Strict mode** is three settings at the top of the script that turn that forgiveness off:",
        {
          rows: [
            ["`set -e`", "Stop the script as soon as a command fails."],
            ["`set -u`", "A variable that was never set is an error. A typo in a variable name can no longer turn into an empty path."],
            ["`set -o pipefail`", "A pipeline fails if any command in it fails, not only the last one."],
          ],
        },
        "Usually written together as one line: `set -euo pipefail`. Commands that are allowed to fail, such as a grep that may find nothing, can be written as `grep pattern file || true`.",
        { visual: "script-safe" },
        {
          tip: "Run a script with `bash -x script.sh` to print every command, with the variables filled in, just before it runs. It is the quickest way to see where a script goes wrong. On a real system the free tool **shellcheck** reads a script and points out missing quotes and other classic mistakes.",
        },
      ],
      tricks: [
        "Start every script with `#!/bin/bash` and `set -euo pipefail`.",
        "Define functions before you call them. bash reads a script from the top down.",
        "Use `local` for every variable inside a function.",
        "`|| true` marks a command that is allowed to fail, and tells the reader you meant it.",
      ],
      check: {
        q: "A script has `set -e`, and its third line runs `cp notes.txt /backup/` which fails. What happens?",
        options: ["The script stops at that line, with a failure exit code", "The script prints an error and carries on with line four", "The script starts again from the top", "bash asks whether to continue"],
        answer: 0,
        why: "set -e stops the script at the first command that fails, so nothing after it runs with a missing backup.",
      },
    },
    {
      slug: "project",
      title: "Project: a health check script",
      body: [
        "Time to put the whole path together. This script checks a machine and reports in a way both people and other programs can use: a line per check, a summary, and an exit code of 1 if anything needs attention.",
        { visual: "script-health" },
        "Look at how each piece from this module is used:",
        {
          rows: [
            ["Arguments", "`limit=${1:-80}`: the disk limit can be given, and is 80 per cent when it is not."],
            ["Command substitution", "`used=$(df / | awk … | sed …)` keeps the disk percentage in a variable."],
            ["Text tools", "awk picks the fifth column of the second line, and sed removes the % sign."],
            ["Tests and if", "`-lt` compares numbers, `-f` checks that a file exists."],
            ["A function", "`check` prints every result in the same layout, and counts the problems."],
            ["The exit code", "The last line, `[ \"$problems\" -eq 0 ]`, makes the script succeed only when nothing was wrong."],
          ],
        },
        "Because it exits with 1 on a problem, other tools can act on it. `./health.sh || mail -s \"web01 needs attention\" you@example.com` sends an email only when something failed. Scheduled with cron every 15 minutes, it becomes a small monitoring system:",
        { code: "*/15 * * * * /home/sam/bin/health.sh 85 >> /home/sam/health.log 2>&1" },
        "Ideas to make it your own: check that a service is running with `systemctl is-active nginx`, that a web page answers with `curl -fs http://localhost`, or that last night's backup file exists and is not empty with `[ -s file ]`.",
        "One last round on the symbols that make scripts work:",
        { visual: "scripting-match" },
        {
          real: "A script like this is a good thing to show in an interview or on GitHub: it is short, it solves a real problem, and it shows you understand exit codes, quoting and safety. Explain what each check is for and what you would add next.",
        },
      ],
      tricks: [
        "Build a script one check at a time, and run it after each one.",
        "Make scripts quiet when all is well and loud when it is not. People stop reading output that never changes.",
        "Keep your scripts in `~/bin` and in a git repository. Your future self will want the history.",
      ],
      check: {
        q: "Why does the health check end with `[ \"$problems\" -eq 0 ]`?",
        options: ["So the script's exit code is 0 when all is well and 1 when there were problems", "To print the number of problems", "To reset the counter for the next run", "Because every script must end with a test"],
        answer: 0,
        why: "A script's exit code is that of its last command. The test turns the count into a success or a failure that cron, || and monitoring tools can read.",
      },
    },
  ],
  quiz: [
    { q: "Inside a script, what is `$#`?", options: ["The number of arguments the script was given", "The first argument", "The script's exit code", "The script's process number"], answer: 0, why: "$# counts the arguments. $1 is the first, $? the last exit code." },
    { q: 'Why loop with `for f in "$@"` rather than `for f in $@`?', options: ["The quotes keep each argument whole, even with spaces in it", "It runs faster", "Without quotes the loop runs only once", "There is no difference"], answer: 0, why: 'Unquoted, an argument such as "my file.txt" is split into two words.' },
    { q: "What does `today=$(date +%F)` do?", options: ["Runs date and stores its output, such as 2026-12-14, in the variable today", "Stores the text date +%F in today", "Changes the system date", "Prints the date and leaves today empty"], answer: 0, why: "$( ) is command substitution: it runs the command and pastes in what it printed." },
    { q: "What does an exit code of 0 mean?", options: ["The command succeeded", "The command failed", "The command printed nothing", "The command is still running"], answer: 0, why: "0 is success. Any other number is some kind of failure." },
    { q: "Which test is true when the variable name is empty?", options: ['`[ -z "$name" ]`', '`[ -n "$name" ]`', '`[ -f "$name" ]`', '`[ "$name" -eq 0 ]`'], answer: 0, why: "-z means zero length. -n is the opposite." },
    { q: 'What is wrong with `if ["$a"="yes"]; then`?', options: ["The test needs spaces: [ \"$a\" = \"yes\" ]", "Text cannot be compared in bash", "then must be on its own line", "Nothing"], answer: 0, why: "[ is a command, so it and every part of the test must be separate words." },
    { q: "How do you run a loop safely before letting it delete files?", options: ["Put echo in front of the rm, check what it prints, then remove the echo", "Run it with sudo", "Run it twice", "Add set -e"], answer: 0, why: "A dry run shows exactly which files would be affected." },
    { q: "What does `set -u` do?", options: ["Makes using a variable that was never set an error", "Updates the script", "Runs the script as another user", "Removes all variables"], answer: 0, why: "It catches typos in variable names before they turn into empty paths." },
    { q: "Inside a function, what is `$1`?", options: ["The function's own first argument", "Always the script's first argument", "The function's name", "The exit code of the function"], answer: 0, why: "A function receives its own arguments, just like a script does." },
    { q: "A health check script exits with 1 when there is a problem. Which line sends an alert only then?", options: ["`./health.sh || send-alert`", "`./health.sh && send-alert`", "`./health.sh ; send-alert`", "`send-alert | ./health.sh`"], answer: 0, why: "|| runs the next command only when the first one failed." },
  ],
  tips: [
    "Begin every script with #!/bin/bash, set -euo pipefail and a comment saying what it is for.",
    "Quote every variable unless you have a reason not to.",
    "Dry run anything that deletes or changes files, by putting echo in front.",
    "Run new scripts with bash -x the first few times, and through shellcheck when you have it.",
    "Keep scripts short. When one passes a page, it is time for Python or Ansible, as module 16 shows.",
  ],
};
