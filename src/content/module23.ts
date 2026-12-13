import type { Module } from "./types";

export const module23: Module = {
  slug: "linux-admin",
  title: "Running a Linux server",
  summary: "The everyday jobs of looking after a server: logging in with SSH keys, managing users and groups, finding what filled the disk, scheduling jobs with cron, and backups you have tested.",
  lessons: [
    {
      slug: "ssh-keys",
      title: "Logging in with SSH keys",
      body: [
        "Servers live in data centres and clouds, so you never sit in front of them. You reach them over the network with **SSH**: `ssh sam@web1` opens an encrypted connection and gives you a prompt on the other machine. Everything you type travels inside that encryption.",
        "SSH can check who you are with a password, but passwords can be guessed, and every server on the internet is guessed at all day long. The better way is a **key pair**: two matching files made together.",
        {
          rows: [
            ["The **private key**", "`~/.ssh/id_ed25519`. It never leaves your computer and nobody else ever sees it. Protect it with a passphrase."],
            ["The **public key**", "`~/.ssh/id_ed25519.pub`. Safe to share. You put a copy on every server you want to log in to."],
          ],
        },
        "When you connect, the server sends a challenge that only the matching private key can answer. The private key itself is never sent, so there is nothing for anyone to steal along the way. A server holds the public keys it trusts in a file called **authorized_keys**, one key per line.",
        { code: "$ ssh-keygen -t ed25519\n$ ssh-copy-id sam@web1\n$ ssh sam@web1\nWelcome to Ubuntu 24.04 LTS", title: "Three commands, once per computer and server" },
        "`ssh-keygen` makes the pair. `ssh-copy-id` logs in once with your password and adds your public key to the server's authorized_keys. From then on, `ssh` lets you straight in.",
        {
          warn: "SSH refuses to use a private key that other people could read, and says so: `UNPROTECTED PRIVATE KEY FILE`. The fix is `chmod 600 ~/.ssh/id_ed25519`. Never fix it by copying the key somewhere more convenient, and never send a private key to anyone, a colleague included.",
        },
        "The first time you connect to a machine, SSH shows its **fingerprint** and asks if you trust it. It then remembers it in `~/.ssh/known_hosts`. If the fingerprint ever changes, SSH warns you loudly: either the server was rebuilt, or someone is pretending to be it. Find out which before you carry on.",
        { visual: "ssh-order" },
        { visual: "shell-ssh" },
        {
          real: "In the cloud you rarely run ssh-copy-id. You paste your public key into the provider's console, and every new machine is built with it already in place. The private key stays on your laptop either way.",
        },
      ],
      tricks: [
        "Public key: give it to everyone. Private key: give it to no one.",
        "`ssh server command` runs one command and comes back. `ssh web1 df -h` checks a disk without a full login.",
        "Lost the private key? Make a new pair and replace the public key on the servers. There is no way to recover it, by design.",
        "Test the key login in a second terminal before you switch password logins off.",
      ],
      check: {
        q: "Which file do you copy to a server so that you can log in to it with your key?",
        options: ["The public key, id_ed25519.pub", "The private key, id_ed25519", "Both files", "known_hosts"],
        answer: 0,
        why: "Only the public half ever goes to servers. The private key stays on your computer, readable by you alone.",
      },
    },
    {
      slug: "users-and-groups",
      title: "Users and groups",
      body: [
        "Every person who logs in to a server should have their own account. Shared logins make it impossible to tell who did what, and impossible to remove one person without changing the password for everybody.",
        "Accounts are listed in `/etc/passwd`, one line each, and groups in `/etc/group`. You rarely edit them by hand. A few commands do it safely, and all of them need sudo.",
        {
          head: ["Command", "What it does"],
          rows: [
            ["`sudo adduser maya`", "Create an account with a home directory and a password. The friendly Ubuntu way."],
            ["`sudo groupadd developers`", "Create a group."],
            ["`sudo usermod -aG developers maya`", "Add maya to a group. The `a` means append: without it, -G replaces all her other groups."],
            ["`groups maya`", "List the groups an account is in."],
            ["`sudo passwd -l maya`", "Lock the account's password, for example while someone is on leave."],
            ["`sudo userdel -r maya`", "Remove the account, and with -r its home directory too."],
          ],
        },
        "A **group** is how you share access. Rather than give five developers rights to the website one by one, you give the website to a `developers` group, `sudo chown -R :developers /var/www/site`, and add people to the group. When someone joins, that is one command. When they leave, it is one more.",
        "Being in the `sudo` group is what lets an account use sudo on Ubuntu. On Red Hat and Rocky the group is called `wheel`. Add people to it only if their job needs it.",
        {
          tip: "A change to someone's groups takes effect the next time they log in. If a colleague says the new group made no difference, ask them to log out and back in.",
        },
        { visual: "shell-users" },
        {
          real: "Accounts of people who left are one of the commonest ways in during real break-ins: nobody notices them being used. A monthly look at `/etc/passwd` and at who is in the sudo group is a cheap habit.",
        },
      ],
      tricks: [
        "`-aG`, never `-G` alone. Say it as append to group.",
        "Give rights to groups, then put people in groups.",
        "Remove accounts the day someone leaves. Lock them first if you are not sure.",
      ],
      check: {
        q: "What happens with `sudo usermod -G developers maya`, without the a?",
        options: ["maya is put in developers and taken out of every other extra group, sudo included", "maya is added to developers and keeps her other groups", "The command fails because -a is missing", "A new group called maya is created"],
        answer: 0,
        why: "-G on its own sets the complete list. -aG appends one group to the list she already has.",
      },
    },
    {
      slug: "disk-space",
      title: "When the disk fills up",
      body: [
        "A full disk is one of the commonest problems on a server, and one of the most confusing, because the errors rarely say disk. A database refuses to save, a web shop stops taking orders, nobody can log in. Somewhere in the logs is the real message: **No space left on device**.",
        "Three commands find the cause, always in the same order. **df** says which disk is full. **du** says which directory is using the space. **find** names the exact files.",
        { code: "$ df -h\nFilesystem  Size  Used Avail Use% Mounted on\n/dev/sda1    40G   38G     0 100% /\n\n$ sudo du -sh /var/*\n2.6G  /var/lib\n25G   /var/log\n\n$ sudo du -sh /var/log/*\n25G   /var/log/shop\n\n$ sudo find /var/log -size +1G\n/var/log/shop/debug.log", title: "From the symptom to the file in four commands" },
        "Go one level deeper at a time. `du -sh /var/*` gives one total for each thing in /var. Whichever is biggest, run the same command inside it. However large the disk, you reach the culprit in a few steps. Most often it is in `/var/log`, `/var/lib` or someone's home directory.",
        "Then decide what is safe to remove. Old logs and archives usually are. Database files never are, even when they are the biggest thing on the disk.",
        {
          warn: "Do not `rm` a log file that a program still has open. The name disappears but the space does not come back, because the program is still writing into the deleted file. Empty it instead with `sudo truncate -s 0 file`, which frees the space at once, or restart the program after deleting.",
        },
        { visual: "shell-disk" },
        "Freeing space fixes today. To stop it happening again, find out why the file grew. Debug logging left on, an error repeating every second, or backups that are never deleted are the usual stories. Linux has a tool for the log side, **logrotate**, which renames, compresses and deletes old logs on a schedule.",
      ],
      tricks: [
        "df for the disk, du for the directory, find for the file.",
        "Always use `-h` so that the sizes read as K, M and G.",
        "Truncate a log a program has open. Never delete it.",
        "Before deleting anything big, ask what made it big. Otherwise you will be back next week.",
      ],
      check: {
        q: "df shows the disk is full. You delete a 20 GB log, but df still shows it full. Why?",
        options: ["A program still has the deleted file open, so its space is not freed yet", "df only updates once a day", "Deleted files go to a recycle bin first", "The log was copied somewhere else before it was deleted"],
        answer: 0,
        why: "The space is freed when the last program closes the file. Restart that program, and next time empty the file with truncate instead.",
      },
    },
    {
      slug: "scheduling",
      title: "Scheduling jobs with cron",
      body: [
        "Some jobs need doing every night or every hour, whether you remember or not: backups, reports, clearing out old files, checking a certificate. **cron** is the part of Linux that runs commands on a timetable.",
        "Each user has a **crontab**, a list of jobs. `crontab -l` lists yours and `crontab -e` opens it in an editor. Every line is five time fields, then the command.",
        { code: "# minute  hour  day-of-month  month  day-of-week  command\n30        2     *             *      *            /home/sam/backup.sh\n*/15      *     *             *      *            /home/sam/check-site.sh\n0         7     *             *      1            /home/sam/weekly-report.sh", title: "Three jobs in a crontab" },
        {
          rows: [
            ["`*`", "Every value. A star in the hour field means every hour."],
            ["`*/15`", "Every 15th value: in the minute field, every quarter of an hour."],
            ["`1-5`", "A range. In the day-of-week field, Monday to Friday. 0 and 7 are both Sunday."],
            ["`1,15`", "A list: the 1st and the 15th."],
          ],
        },
        "So the first job runs at 02:30 every day, the second every 15 minutes, and the third at 07:00 every Monday. Build a few schedules of your own:",
        { visual: "cron-builder" },
        "cron runs jobs with almost nothing set up: it does not start in your home directory and its PATH is very short. That causes the classic problem, a script that works when you type it and fails under cron. Two habits avoid it: use full paths for every file and command, and run the script by hand first.",
        {
          tip: "Send a job's output to a log file so that you can see what happened while you were asleep: `30 2 * * * /home/sam/backup.sh >> /home/sam/backup.log 2>&1`. The `2>&1` sends error messages to the same place.",
        },
        { visual: "shell-cron" },
      ],
      tricks: [
        "Minute, hour, day, month, weekday. Say it as a sentence until it sticks.",
        "Full paths in cron, always. `/home/sam/backup.sh`, not `backup.sh`.",
        "Run the job by hand first. A job that fails at 02:30 fails with nobody watching.",
        "On a real system, sites such as crontab.guru check a schedule line for you. The builder above does the same.",
      ],
      check: {
        q: "What does the cron line `0 6 * * 1-5 /opt/report.sh` do?",
        options: ["Runs the report at 06:00 every weekday", "Runs it every 6 minutes from Monday to Friday", "Runs it at 06:00 on the 1st to the 5th of each month", "Runs it once, at 06:00 next Monday"],
        answer: 0,
        why: "Minute 0, hour 6, any day of the month, any month, and days of the week 1 to 5, which is Monday to Friday.",
      },
    },
    {
      slug: "backups",
      title: "Backups you can trust",
      body: [
        "A disk fails, a command deletes the wrong directory, or ransomware encrypts everything. A backup is what turns each of these from a disaster into an inconvenience. But only if it exists, is recent, and actually restores.",
        "On Linux the basic tool is **tar**, which packs a whole directory tree into a single archive file, and `z` compresses it as it goes. The letters after tar say what to do.",
        {
          head: ["Command", "What it does"],
          rows: [
            ["`tar -czf site.tar.gz /var/www/site`", "c: create an archive. z: compress it. f: the file name comes next."],
            ["`tar -tzf site.tar.gz`", "t: list what is inside, without unpacking."],
            ["`tar -xzf site.tar.gz -C /tmp/restore`", "x: extract. -C: unpack into that directory instead of here."],
          ],
        },
        "Put the date in the archive name, as in `site-$(date +%F).tar.gz`, and every night's backup gets its own file instead of overwriting the last one.",
        "Where the backup lives matters as much as making it. A copy on the same disk dies with the disk. The **3-2-1** rule is the standard answer: three copies of the data, on two different kinds of storage, with one somewhere else, such as cloud storage or a drive in another building. Keep at least one copy that the server itself cannot change, so that ransomware on the server cannot reach it.",
        {
          warn: "A backup you have never restored is a hope, not a backup. Restore into a test directory regularly, open some files, and check they are what you expect. Companies discover broken backups on the worst day of the year.",
        },
        { visual: "shell-backup" },
        "To finish, put the whole thing together: a backup script, scheduled by cron, writing to a log, with a copy sent somewhere else. Check the job ran the next morning. Then test a restore once a month.",
        { visual: "admin-match" },
        {
          real: "For larger systems, tools such as rsync, restic and the backup services of cloud providers do the same job with less disk space: they only store what changed. The questions are the same: where are the copies, how old are they, and when did you last restore one?",
        },
      ],
      tricks: [
        "c creates, t lists, x extracts. z for gzip, f for file, in that order: `-czf`.",
        "List an archive the moment you make it. An archive of the wrong directory is a classic.",
        "Count your copies: how many, on what kind of storage, and is one somewhere else?",
        "Test a restore on a calendar reminder, not when you need it.",
      ],
      check: {
        q: "Your only backup is an archive in /backups on the same server's disk. What does the 3-2-1 rule say is missing?",
        options: ["More copies, on another kind of storage, with one kept away from this machine", "Nothing, one archive is enough if it is recent", "Compression with a stronger tool", "A second archive in the same directory"],
        answer: 0,
        why: "If the disk dies or the server is attacked, an archive on the same disk goes with it. You need copies elsewhere, and one somewhere separate.",
      },
    },
  ],
  quiz: [
    { q: "Where does your private SSH key stay?", options: ["On your own computer, readable only by you", "On every server you log in to", "In the server's authorized_keys file", "In a shared folder so the team can use it"], answer: 0, why: "Only the public key goes to servers. The private key never leaves your machine." },
    { q: "ssh says UNPROTECTED PRIVATE KEY FILE. What is the fix?", options: ["`chmod 600 ~/.ssh/id_ed25519`", "`chmod 777 ~/.ssh/id_ed25519`", "Delete known_hosts", "Copy the key into /tmp"], answer: 0, why: "The key must be readable by its owner and nobody else." },
    { q: "Which command adds an account to a group without removing it from its other groups?", options: ["`usermod -aG group user`", "`usermod -G group user`", "`groupadd user group`", "`adduser -G group`"], answer: 0, why: "-a means append. -G alone replaces the list." },
    { q: "Why give each person their own account instead of sharing one login?", options: ["You can see who did what, and remove one person without affecting the others", "Shared accounts are slower", "Linux only allows one login per account", "It saves disk space"], answer: 0, why: "Separate accounts mean a clear record and clean removal when someone leaves." },
    { q: "Which command shows which directory under /var uses the most space?", options: ["`sudo du -sh /var/*`", "`df -h /var`", "`ls -l /var`", "`find /var -name big`"], answer: 0, why: "du gives one total per directory. df reports whole disks." },
    { q: "What does the cron schedule `*/10 * * * *` mean?", options: ["Every 10 minutes", "At 10 minutes past every hour", "Every 10 hours", "On the 10th of every month"], answer: 0, why: "*/10 in the minute field is every tenth minute." },
    { q: "A script works when you run it but fails under cron. What is the most likely cause?", options: ["cron uses a short PATH and a different directory, so relative paths and commands are not found", "cron cannot run scripts", "The script needs to be renamed", "cron only runs as root"], answer: 0, why: "Use full paths for every file and command in a cron job." },
    { q: "What does `tar -tzf backup.tar.gz` do?", options: ["Lists what is inside the archive", "Unpacks the archive", "Creates a new archive", "Deletes the archive after checking it"], answer: 0, why: "t lists. x extracts, c creates." },
    { q: "Which backup is most at risk?", options: ["Nightly archives kept only on the server's own disk", "Archives on the server and copied to cloud storage", "Three copies on two kinds of storage, one off site", "Weekly copies on a drive in another building"], answer: 0, why: "One disk failure or one attack on the server takes every copy." },
    { q: "How do you know a backup works?", options: ["Restore it into a test directory and check the files", "The tar command finished without errors", "The archive is a reasonable size", "cron says the job ran"], answer: 0, why: "Only a real restore proves the backup can be used." },
  ],
  tips: [
    "Make one SSH key per computer, with a passphrase, and keep a list of which servers have it.",
    "Write down every account you create and why. Review the list when people leave.",
    "Set up a disk space alert at 80 per cent, long before 100.",
    "Log the output of every cron job, and read the log after the first night.",
    "Practise a restore before you need one. Time it, and write the steps down.",
  ],
};
