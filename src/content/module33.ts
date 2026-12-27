import type { Module } from "./types";

export const module33: Module = {
  slug: "linux-rescue",
  title: "Fixing a broken Linux server",
  summary: "The website is down and people are waiting. Learn a calm way to find the reason: services that will not start, permission faults, slow machines, and servers that do not even boot.",
  lessons: [
    {
      slug: "a-calm-method",
      title: "A calm way to fix anything",
      body: [
        "Something has stopped working. Your phone is ringing. The worst thing you can do now is to start changing settings and hope. Good engineers look slow at a moment like this. They are looking, not guessing.",
        "Linux helps you, because it writes down nearly everything that it does. The answer is often on the machine already, in plain words. You only need to know where to look.",
        { visual: "rescue-order" },
        "Here is where each kind of answer lives.",
        {
          head: ["Ask", "With"],
          rows: [
            ["Is the service running?", "`systemctl status nginx`"],
            ["What did it say before it stopped?", "`journalctl -u nginx`"],
            ["Is anything listening on the port?", "`sudo ss -tulpn`"],
            ["Is there room on the disk?", "`df -h`"],
            ["Is there memory left?", "`free -h`"],
            ["Does it work from this machine itself?", "`curl http://localhost`"],
          ],
        },
        "The last one is a clever test. If the page loads from the machine itself but not from outside, then the service is fine. Look at the firewall or the network. If it does not load even from inside, the fault is on this machine. One command, and you have cut the search in half.",
        "Then ask the most useful question of all: **what changed?** Things that worked yesterday do not break for no reason. Somebody edited a file, an update ran, a disk filled up, or a certificate ran out.",
        {
          tip: "Keep a small notes file while you work. Write each command and what it told you. It stops you from trying the same thing twice, and tomorrow it helps the next person.",
        },
        {
          warn: "Do not begin with a restart. A restart may hide the fault for a day, and it can wipe out the clues. Read the logs first. If you must restart to get people working again, copy the logs before you do.",
        },
      ],
      tricks: ["Look, copy, change one thing, test. In that order.", "Works from `localhost` but not from outside? Then it is the firewall or the network.", "Always ask: what changed?"],
      check: {
        q: "A web page loads with `curl http://localhost` on the server, but nobody else can open it. Where do you look first?",
        options: ["The firewall and the network", "The web server's settings file", "The size of the disk", "The web page's own text"],
        answer: 0,
        why: "The web server just answered you, so it works. Something between the server and the visitors is in the way.",
      },
    },
    {
      slug: "a-service-that-will-not-start",
      title: "A service that will not start",
      body: [
        "A **service** is a program that runs all the time, such as a web server. Before it starts, it reads its settings from a file. One wrong letter in that file and many services refuse to start at all.",
        "That sounds harsh, but it is kind. A service that starts with half of its settings could do real damage. It is better to stop and say why.",
        "Two words in the output of `systemctl status` are easy to mix up.",
        {
          rows: [
            ["`inactive (dead)`", "It is not running, and nothing is wrong. Nobody has started it."],
            ["`failed`", "It tried to run and could not go on. There is a reason in the log."],
            ["`active (running)`", "It is running. That does not yet prove that it does its job."],
          ],
        },
        "Most services can test their own settings without starting. Learn the test for each one that you look after.",
        {
          head: ["Service", "Its own test"],
          rows: [
            ["nginx", "`sudo nginx -t`"],
            ["Apache", "`sudo apachectl configtest`"],
            ["SSH", "`sudo sshd -t`"],
            ["sudo's own rules", "`sudo visudo -c`"],
          ],
        },
        "Now do it for real. The shop is down, and you are the one who can fix it.",
        { visual: "shell-rescue" },
        "Did you see where the error pointed? The message said line 6, but the mistake was on line 5. The program only notices that something is missing when it reaches the next thing. So when a line looks right, read the one above it.",
        {
          real: "In many teams, settings files are kept in Git, a tool that remembers every change. Then the question of what changed takes one command to answer, and going back takes one more.",
        },
      ],
      tricks: ["Failed means there is a reason, and the reason is in the log.", "Test the settings before every restart. `nginx -t`, `sshd -t`, `visudo -c`.", "The line in the error looks fine? Check the line above."],
      check: {
        q: "You changed a settings file for a web server that is running well. What should you do before you restart it?",
        options: ["Run the service's own settings test", "Delete the old log files", "Restart the whole machine", "Give the file mode 777"],
        answer: 0,
        why: "While the old copy is still running, a failed test harms nobody. If you restart with a broken file, the site goes down and stays down.",
      },
    },
    {
      slug: "permission-denied",
      title: "Permission denied, step by step",
      body: [
        "No error is more common on Linux than `Permission denied`. It is also one of the easiest to solve, once you know the two questions to ask. **Which user is asking?** And **is every step of the way open to that user?**",
        "The first question surprises people. When you open a web page, it is not you who reads the file on the server. It is the web server, and it runs as its own user, often called `www-data`. The file may open perfectly for you and still be shut for `www-data`.",
        "The second question is about the path. To reach `/var/www/bikes/index.html`, a program walks through four directories: `/`, `var`, `www` and `bikes`. It needs the **x** permission on each of them. Think of a building with four doors. An open desk drawer is no use if the second door is locked.",
        {
          code: "$ namei -l /var/www/bikes/index.html\nf: /var/www/bikes/index.html\ndrwxr-xr-x root root /\ndrwxr-xr-x root root var\ndrwxr-xr-x root root www\ndrwx------ sam  sam  bikes\n-rw-r--r-- sam  sam  index.html",
          title: "namei -l shows every door on the way",
        },
        "Read the first letters of each line. The file at the bottom is readable by everyone. The directory above it is not. That is the locked door.",
        "Now open it yourself.",
        { visual: "shell-forbidden" },
        {
          warn: "Search for this error on the web and somebody will tell you to run `chmod -R 777`. Never do it. It lets every user and every program change every file. An attacker who gets in anywhere can then rewrite your site. Use `755` for directories and `644` for files.",
        },
        {
          tip: "Permissions look right, and it still says no? Some systems have a second guard: **SELinux** on Red Hat systems, or **AppArmor** on Ubuntu. They limit what each program may touch, whatever the file modes say. Their messages are in the log, too. Read them before you think of switching the guard off.",
        },
      ],
      tricks: ["Ask which user is asking. A web server is not you.", "Every directory on the path needs `x`. One locked door is enough to stop you.", "`755` for directories, `644` for files, and `777` for nothing."],
      check: {
        q: "A file has mode `644`, so everyone may read it. The web server still gets `Permission denied`. What is the likely reason?",
        options: ["A directory above the file is closed to the web server", "The file is too large to be read", "The file needs the x permission, too", "The web server must run as root"],
        answer: 0,
        why: "To reach a file, a program must be able to pass through every directory on the way. Reading a page never needs x on the file itself, and a web server should not have root's power.",
      },
    },
    {
      slug: "slow-or-stuck",
      title: "The slow server",
      body: [
        "A slow server is harder than a dead one, because nothing says error. But a computer has only a few things that can run out: the processor, the memory, the disk and the network. Check each one in turn, and one of them will stand out.",
        {
          head: ["Part, and how to look", "Worry when"],
          rows: [
            ["Processor: `uptime`, `top`", "The **load average** stays well above the number of processors."],
            ["Memory: `free -h`", "The **available** column is close to zero."],
            ["Disk space: `df -h`, `df -i`", "Any line is close to 100 per cent."],
            ["Disk speed: `iostat -x 1`", "One disk is busy all the time."],
          ],
        },
        "The **load average** is three numbers, such as `7.90, 4.10, 1.20`. They say how many programs wanted to run, or were waiting for a disk, over the last 1, 5 and 15 minutes. Compare them with the number of processors, which `nproc` prints. A load of 4 is a quiet day for a machine with 16 processors, and a traffic jam for a machine with one.",
        "The three numbers also tell a story. High on the left and low on the right: the trouble began just now. Low on the left and high on the right: it is already getting better.",
        "Memory has a trap for beginners. Linux uses spare memory to remember files that it has read, so `free` often looks almost empty. That is a good thing. It gives that memory back at once when a program needs it. So read the **available** column, and not the one called free.",
        "When memory really runs out, Linux moves some of it to the disk. That space is called **swap**, and it is far slower. If that is not enough, the kernel stops a big program to save all the others. The log then says `Out of memory: Killed process`. Your database did not crash. It was sacrificed.",
        { visual: "slow-sort" },
        {
          real: "Many slow websites are not slow machines at all. The server sits there with nothing to do, waiting for an answer from a database or from another company's server. If all four parts are calm, look at what it is waiting for.",
        },
      ],
      tricks: ["Four things run out: processor, memory, disk, network. Check them in turn.", "Compare the load with `nproc`. A number on its own means nothing.", "In `free -h`, read **available** and not free."],
      check: {
        q: "A server has 8 processors. `uptime` shows a load average of `2.10, 2.00, 1.90`. What does that tell you?",
        options: ["The processors have plenty of room left", "The server is overloaded twice over", "Two of the processors are broken", "The server was started two days ago"],
        answer: 0,
        why: "About two programs wanted to run at any time, and eight could have. If this server is slow, the processor is not the reason.",
      },
    },
    {
      slug: "when-it-does-not-boot",
      title: "When it does not even start",
      body: [
        "Your server was fine. You restarted it, and it never came back. SSH is no help, because nothing is running that could answer. You need the screen itself: a real one, or the **console** in the web page of your cloud company.",
        "Starting up is a relay race. Each runner does one job and hands over to the next. If you know the order, then the last thing on the screen tells you who dropped the baton.",
        { visual: "boot-order" },
        "The most common fault is a file called `/etc/fstab`. It lists the disks to open at start. Add a disk there with one wrong letter, and Linux waits for a disk that does not exist. Then it gives up and offers a small rescue prompt, called **emergency mode**.",
        {
          code: '[ TIME ] Timed out waiting for device /dev/disk/by-uuid/9f1c...\n[DEPEND] Dependency failed for /data.\nYou are in emergency mode. After logging in, type "journalctl -xb" to view\nsystem logs, "systemctl reboot" to reboot.',
          title: "What the screen shows",
        },
        "Do not panic. Read it again slowly. It names the disk, and it tells you which command to type next. Log in, open `/etc/fstab`, put a `#` in front of the new line, and restart.",
        "A new kernel can also be at fault. Linux keeps the old one for that very reason. Hold Shift or press Esc while the machine starts, and the **GRUB** menu lets you pick the older one.",
        "Once you are back in, `journalctl -b -1` shows the log of the start before this one, if the machine keeps its old logs. That is where you find out what really happened.",
        {
          tip: "After you change `/etc/fstab`, run `sudo mount -a` before you restart. It tries every line right now. If it complains, you can fix it while the machine is still awake. For a disk that is not vital, add the word `nofail` to its line.",
        },
        {
          real: "In the cloud there is another way in. You can take the disk off the broken machine, attach it to a healthy one, fix the file there, and put the disk back.",
        },
      ],
      tricks: ["The last line on the screen tells you how far it got.", "Test `/etc/fstab` with `sudo mount -a` before you restart.", "The old kernel is still in the GRUB menu."],
      check: {
        q: "You added a new disk to `/etc/fstab`. How do you make sure that the next restart will work?",
        options: ["Run `sudo mount -a` and see if it complains", "Restart twice in a row to be safe", "Delete the older kernels first", "Look at `free -h` for a while"],
        answer: 0,
        why: "`mount -a` reads the file and tries every line at once. A mistake shows up now, while you can still log in and fix it.",
      },
    },
  ],
  quiz: [
    {
      q: "What should you do before you change anything on a broken server?",
      options: ["See the fault yourself and read the log", "Restart it and hope that it helps", "Install all of the newest software", "Set every file to mode 777"],
      answer: 0,
      why: "The log often names the reason. And if you have seen the fault, you have a test that proves the repair.",
    },
    {
      q: "`systemctl status` says `failed`. What does that mean?",
      options: ["It tried to run, and something stopped it", "Nobody has ever started it", "It runs, but slowly", "It has been removed from the machine"],
      answer: 0,
      why: "Inactive means not started. Failed means that it tried, and the reason is in the log.",
    },
    {
      q: "What does `sudo nginx -t` do?",
      options: ["Tests the settings without starting anything", "Turns the web server off for a test", "Times how fast the site answers its visitors", "Shows who is visiting the site"],
      answer: 0,
      why: "It reads the settings and reports the first mistake. A site that is already running is not disturbed.",
    },
    {
      q: "An error points to line 12 of a settings file, but line 12 looks right. Where do you look next?",
      options: ["At line 11, for something missing", "At the last line of the file", "In a different file", "At the first line of the file"],
      answer: 0,
      why: "A missing `;` or bracket is only noticed when the program reaches the next thing.",
    },
    {
      q: "A page gives `403 Forbidden`. What is the most likely fault?",
      options: ["File or directory permissions", "A full disk", "A wrong DNS name", "Too little memory"],
      answer: 0,
      why: "The server found something and may not show it. If the page did not exist, it would say 404.",
    },
    {
      q: "Which permissions suit the directories and files of a website?",
      options: ["755 for directories and 644 for files", "777 for directories and 777 for files", "600 for directories and 600 for files", "644 for directories and 755 for files"],
      answer: 0,
      why: "Everyone may pass through and read, and only the owner may write. A directory without x cannot be entered.",
    },
    {
      q: "What do the three numbers of a load average cover?",
      options: ["The last 1, 5 and 15 minutes", "The processor, memory and disk", "Today, this week and this month", "Users, programs and files"],
      answer: 0,
      why: "So you can see if the trouble is new or already fading.",
    },
    {
      q: "`free -h` shows 200M under free and 11G under available. Is the memory running out?",
      options: ["No, 11G can be used when it is needed", "Yes, only 200M is left", "Yes, and the kernel will stop a program soon", "It cannot be told from `free`"],
      answer: 0,
      why: "Linux fills spare memory with copies of files and gives it back at once. Available is the number that counts.",
    },
    {
      q: "The log says `Out of memory: Killed process 991 (mysqld)`. What happened?",
      options: ["The kernel stopped the database to save the rest", "An attacker found the database and switched it off", "The database finished its work", "The disk of the database is full"],
      answer: 0,
      why: "When memory runs out, the kernel picks a large program and stops it. Find out what used so much memory.",
    },
    {
      q: "A server stops in emergency mode after you edited `/etc/fstab`. What is the fix?",
      options: ["Correct or switch off the new line, then restart", "Buy a new main board and try the restart again", "Install Linux again from the start", "Open port 22 in the firewall"],
      answer: 0,
      why: "Linux waited for a disk that it could not find. Put a # in front of the line and it starts again.",
    },
  ],
  tips: [
    "Begin and end with the same test. It failed before, it passes now, so you are done.",
    "Copy a settings file before you edit it, and keep the copy somewhere the service does not read.",
    "Practise on a machine that does not matter. Break it on purpose, then fix it.",
    "When it is over, write three lines: what broke, why, and how to stop it next time.",
  ],
};
