import type { Module } from "./types";

export const module35: Module = {
  slug: "security-operations",
  title: "A day as a defender",
  summary: "Sit in the chair of the people who watch over a network. Sort alarms, hunt for what an intruder left behind, prove that a file was changed, save the evidence, write it down, and choose what to fix first.",
  lessons: [
    {
      slug: "sorting-alarms",
      title: "Morning: sorting the alarms",
      body: [
        "In many companies there is a room, or a chat channel, where people watch for trouble all day and all night. It is called a **SOC**, short for security operations centre. You start your shift, and there are alarms waiting. There always are.",
        "Most of them are nothing. A smoke alarm also goes off for burnt toast. An alarm that rings when nothing is wrong is a **false positive**. The far worse thing is a **false negative**: something bad happened, and no alarm rang.",
        "You cannot look at each alarm for an hour. So first you sort them, as a nurse does in a busy hospital. This is called **triage**. For each one, ask three short questions.",
        {
          head: ["Ask", "For example"],
          rows: [
            ["Is this normal here?", "Lena works at nine. A login at nine is normal. A login at three at night is not."],
            ["What could it touch?", "A test machine, or the server with everyone's pay?"],
            ["Is it still going on?", "Something that is happening now comes first."],
          ],
        },
        { visual: "triage-sort" },
        "Did you hesitate on a few? Good. Real people do, too. When you are not sure, ask. A phone call to Omar takes one minute, and it settles what the logs cannot.",
        {
          tip: "When you close an alarm, write one line that says why. Next month the same alarm will ring for someone else. Your line saves them the whole hunt.",
        },
        {
          warn: "If an alarm rings falsely fifty times a day, people stop listening. This is called **alert fatigue**, and it is how real break-ins were missed even though the alarm did ring. Fix the noisy alarm. Do not get used to it.",
        },
      ],
      tricks: [
        "Normal? Important? Still going on? Three questions for each alarm.",
        "A false positive wastes your time. A false negative costs you the company.",
        "Do not call the person on the number in the strange message. Use the one that you already have.",
      ],
      check: {
        q: "Which alarm do you take first?",
        options: ["Files on a server are being scrambled right now", "Lena typed her password wrong twice yesterday", "The weekly scan by your own team has started", "A fake parcel email was caught by the filter"],
        answer: 0,
        why: "It is important, it is not normal, and it is still going on. Each minute costs more files.",
      },
    },
    {
      slug: "hunting-for-footholds",
      title: "Late morning: what did they leave behind?",
      body: [
        "A burglar who found your window open may do one more thing before leaving: take a spare key. Next time they do not need the window. Intruders on computers do the same. It is called **persistence**, and it means a way to come back.",
        "So when you have shut the hole, you are not finished. You must look for the spare keys. On Linux, there are a few places where they are nearly always hidden.",
        {
          head: ["Hiding place", "What to look for"],
          rows: [
            ["Accounts: `/etc/passwd`", "A new name, or a second account with number 0."],
            ["Keys: `~/.ssh/authorized_keys`", "A key that nobody knows. It keeps working after a new password."],
            ["Timers: `/etc/cron.d`, `crontab -l`, `systemctl list-timers`", "A job that runs something from an odd place."],
            ["Services: `/etc/systemd/system`", "A service with a boring name that nobody installed."],
            ["**SUID** files", "A program that always runs as root, whoever starts it."],
            ["Start files: `~/.bashrc`", "An extra line that runs at each login."],
          ],
        },
        "Look at **where** things live. System programs live in `/usr/bin` and `/usr/sbin`. Something that runs from `/tmp`, from `/var/tmp` or from a directory that starts with a dot has a lot to explain.",
        "Your turn. Someone was on this server last night.",
        { visual: "shell-hunt" },
        "You found four. Could there be a fifth? You cannot know. An intruder who had root's power could have changed any program, even the ones that you used to look. That is why defenders do not repair such a machine. They build a new one from clean parts and move the data across.",
        {
          real: "The free catalogue called MITRE ATT&CK has a whole chapter on persistence, with a page for each trick. Defenders go through it like a shopping list: have we looked here? And here?",
        },
      ],
      tricks: ["Shut the hole, then look for the spare key.", "Linux looks at the number, not the name. Number 0 is root, whatever it is called.", "A new password does not remove an SSH key."],
      check: {
        q: "An attacker used Sam's account. Sam has a new password now. What could still let the attacker in?",
        options: ["A key that they added to Sam's authorized_keys file", "The old password, for one more week", "Sam's name, because it stayed the same", "The log file of the first break-in"],
        answer: 0,
        why: "Key logins do not ask for the password at all. Always check that file after a break-in.",
      },
    },
    {
      slug: "proving-a-change",
      title: "Afternoon: has this file been changed?",
      body: [
        "Some attacks make no noise at all. The site works. The server is quick. But one file has one extra line, and that line does harm. How do you find one changed line among thousands of files?",
        "You use fingerprints. A **hash** turns a file of any size into 64 letters and numbers. Change one letter in the file, and the whole fingerprint is different. You met it in the lesson on encryption. Here it goes to work.",
        "While all is well, you save the fingerprint of every file that matters. That list is your **baseline**. Later you work them out again and compare. Any difference is a file that changed.",
        "A shop is in trouble. You have the list. Find the line.",
        { visual: "shell-integrity" },
        "Notice what made this possible. Somebody made the list **before** anything was wrong, and there was a good copy to compare with. On the day of the trouble it is too late to start.",
        {
          head: ["Tool", "What it does"],
          rows: [
            ["`sha256sum -c`", "Checks files against a list. It is on every Linux machine."],
            ["**AIDE**", "Does it for the whole system, every night, and reports what is new."],
            ["`debsums`", "Checks installed programs against the fingerprints from their packages."],
            ["`git status`", "If the site is kept in Git, it lists every file that was changed."],
          ],
        },
        {
          warn: "Keep the list on another machine. An intruder who can change the shop can also change a list that lies next to it, and then everything says OK.",
        },
        {
          tip: "Not every change is an attack. An update changes hundreds of files. So make a new baseline after each planned change, and note who did it and when. What is left over is worth your time.",
        },
      ],
      tricks: ["`sha256sum` finds which file. `diff` finds which line.", "Make the baseline on a good day. On a bad day it is too late.", "A list that lies next to the files can be changed with them."],
      check: {
        q: "Why should the list of fingerprints be kept on another machine?",
        options: ["An intruder could change the list to match the bad files", "The list is too large for one machine", "Fingerprints can only be read from far away", "It makes the check run faster"],
        answer: 0,
        why: "A list is only proof if the attacker could not touch it.",
      },
    },
    {
      slug: "saving-the-evidence",
      title: "Saving the evidence",
      body: [
        "A detective does not walk through the room and tidy up. First come the photos. With computers it is the same, but there is a twist: some evidence is melting while you look at it.",
        "What is in the **memory** is gone the moment the power is off. So are the list of running programs and the open connections. Files on a disk stay for a long time. So you save what fades first. Experts call this the **order of volatility**.",
        { visual: "evidence-order" },
        "Then you need a way to show that you did not change anything yourself. For each piece you write down what it is, who took it, when, where it is kept, and its fingerprint. Each time it changes hands, you add a line. This list is the **chain of custody**. If one link is missing, a court may not accept the proof.",
        "Last, you build a **timeline**. Take lines from every log and put them in order of time. One log shows a dot. All logs together draw the picture.",
        {
          code: "02:58  auth.log      sam signs in with a key, from the office\n03:14  auth.log      wrong passwords begin, from 203.0.113.50\n03:17  auth.log      backup signs in with a password, same address\n03:19  file times    /etc/cron.d/sys-helper is made\n03:20  firewall      web01 calls 203.0.113.50 for the first time\n03:40  auth.log      backup signs out",
          title: "Six lines from three places",
        },
        "Read it from the top. Now everyone can see how it went: they guessed, they got in, they left a timer, and the timer called home. It took 26 minutes from the first guess to the last line.",
        {
          tip: "A timeline only works if all the clocks agree. Set every machine to the same time with **NTP**, and use one time zone in all logs. UTC is the usual choice.",
        },
      ],
      tricks: ["Save first what fades first. Memory, then disk.", "Off the network, but not off the power.", "Work on the copy. The real one stays untouched."],
      check: {
        q: "A hacked server is still running. Why do you not just switch it off?",
        options: ["What is in its memory would be lost", "It might not start again quickly", "The attacker would be told about it", "The disk would lose all its files"],
        answer: 0,
        why: "Running programs, open connections and even keys may exist only in memory. Take it off the network first, and save the memory.",
      },
    },
    {
      slug: "writing-it-down",
      title: "The report that people read",
      body: [
        "You solved it. Nobody will know unless you can explain it. The boss needs to decide things, the team needs to fix things, and customers may need to be told. For a defender, writing is as useful as typing commands.",
        "A good report starts with the end. Put the most important thing in the first three lines, because many people read no further.",
        {
          code: "What happened   On 11 December someone guessed the password of the\n                account 'backup' and was on web01 for 23 minutes.\nWhat it means   They left a way back in. We found no sign that customer\n                data was copied. Our logs cover this whole time.\nWhat we did     The account is locked, web01 was built again from clean\n                parts, and passwords no longer work for SSH.",
          title: "The first three lines",
        },
        "Then come the timeline, the proof, and what will change. Keep two things strictly apart: what you **know** and what you **think**. Both are allowed. Mixing them is not.",
        { visual: "report-sort" },
        "Did you see the line about blame? A good report has none. Ask why the system let it happen. Why was a password enough? Why did no alarm ring? You can fix a system. A frightened person only learns to hide the next mistake. This is called a **blameless** review.",
        {
          real: "In many countries, a company must report the loss of personal data. In the European Union and in the United Kingdom, the regulator must normally be told within 72 hours. So one of the first questions in any incident is: were there people's data on that machine?",
        },
        {
          tip: "Read your report to someone who does not work with computers. Where they frown, use simpler words.",
        },
      ],
      tricks: ["The end comes first: what happened, what it means, what we did.", "Know or think? Say which.", "Fix the system. Do not blame the person."],
      check: {
        q: "Which line belongs in a good report?",
        options: ["The account signed in at 03:17, as the login log shows", "The attacker was surely a bored student", "This only happened because Lena is careless", "Everything is fine now, trust us"],
        answer: 0,
        why: "It has a time, a fact, and a place where anyone can check it. The others are a wild guess, blame, and a promise without proof.",
      },
    },
    {
      slug: "what-to-fix-first",
      title: "Evening: what do we fix first?",
      body: [
        "Before you go home, you open the list of known holes. A scanner made it. It has 400 lines, and you have time for six. Welcome to every security team in the world.",
        "Each known flaw has a **CVE** number, and most have a score from 0 to 10, called **CVSS**. A ten sounds terrible. But the score only says how bad the flaw could be. It knows nothing about **your** network.",
        "So ask about the **risk**: how likely is it, and how bad would it be here?",
        {
          head: ["Ask", "It matters more when"],
          rows: [
            ["Can an attacker reach it?", "It faces the internet."],
            ["Is it being used right now?", "It is on a list of flaws seen in real attacks. The American agency CISA keeps a free one, called **KEV**."],
            ["What is behind it?", "People's data, money, or a machine that others depend on."],
            ["Is something else in the way?", "Nothing is. No firewall, no second factor."],
          ],
        },
        { visual: "patch-first" },
        "What if you cannot install the fix today? Perhaps it would stop a machine in a hospital. Then you put something in front of it: block it at the firewall, switch off the part with the flaw, or watch it closely. This is a **workaround**. Write a date next to it, or it will stay for ever.",
        "Some risks you simply accept, because the cure costs more than the harm. That is allowed. But someone must decide it, with their name next to it. A risk that nobody looked at is not accepted. It is only forgotten.",
        {
          tip: "The best defenders make the list shorter for good. Remove programs that nobody uses. Let updates install themselves. Build all servers from one clean recipe. Then most of the 400 lines never come back.",
        },
        "That is the whole day: sort, hunt, prove, save, write, fix. Tomorrow there are new alarms. You know what to do with them.",
      ],
      tricks: ["Reachable and in use beats a high score.", "Cannot fix it? Block it, and write down a date.", "Someone must sign for a risk. Forgotten is not the same as accepted."],
      check: {
        q: "You can fix one flaw today. Which one?",
        options: ["A 7.5 on the internet, used in attacks this week", "A 9.8 on a test machine with no network", "A 9.1 in a program that nobody has started", "An 8.0 on a printer in a locked room"],
        answer: 0,
        why: "Attackers can reach it, and they are using it. The other scores are higher, but nobody can get to those machines easily.",
      },
    },
  ],
  quiz: [
    {
      q: "What is triage?",
      options: ["Sorting alarms by how much they matter", "Deleting alarms that are older than a day", "Asking three people to vote on each alarm", "Copying a disk three times"],
      answer: 0,
      why: "Nobody can study them all. Sort first, so that the one that cannot wait gets your time.",
    },
    {
      q: "An alarm rings, and nothing bad has happened. What is that called?",
      options: ["A false positive", "A false negative", "A baseline", "A timeline"],
      answer: 0,
      why: "A false negative is the other way round: something bad happened, and no alarm rang.",
    },
    {
      q: "What does persistence mean in an attack?",
      options: ["The attacker leaves a way to come back", "The attacker tries again and again to guess", "The defender never gives up", "The machine stays on for a long time"],
      answer: 0,
      why: "A new account, an extra key or a timed job lets them return after the first hole is shut.",
    },
    {
      q: "`/etc/passwd` has a line `helper:x:0:0::/tmp:/bin/bash`. Why is that bad?",
      options: ["The number 0 gives it the power of root", "The name helper is not allowed", "The account has no birthday", "The home directory is too small"],
      answer: 0,
      why: "Linux decides by the number. Only root should have number 0.",
    },
    {
      q: "A timer runs `/var/tmp/.cache/helper` as root. What makes it suspicious?",
      options: ["It is hidden, in a place for temporary files", "Its name is written in small letters", "Timers must never run as root", "It has no ending such as .exe"],
      answer: 0,
      why: "Real system programs live in places such as /usr/bin. Many honest timers do run as root.",
    },
    { q: "Which tool shows the exact line that is different between two files?", options: ["`diff`", "`sha256sum`", "`df`", "`uniq`"], answer: 0, why: "sha256sum only says that something changed. diff shows what." },
    {
      q: "Which evidence is lost first?",
      options: ["What is in the memory", "Files on the disk", "Copies on the log server", "Backups from last week"],
      answer: 0,
      why: "Memory is empty as soon as the power goes. Save it before you switch anything off.",
    },
    {
      q: "What is a chain of custody?",
      options: ["A list of who held the evidence, and when", "A strong lock on the server room", "A row of firewalls behind each other", "A set of passwords that belong together"],
      answer: 0,
      why: "It shows that nobody could have changed the proof without being noticed.",
    },
    {
      q: "Why do defenders avoid blame in a report?",
      options: ["People who fear blame hide the next mistake", "Names are too long for a report", "Machines never make mistakes", "The attacker might read it and laugh"],
      answer: 0,
      why: "You need people to speak up early. Look for what in the system let the mistake do harm.",
    },
    {
      q: "A flaw scores 9.8, but the machine is not on any network. What do you do?",
      options: ["Fix it in the normal round, after more urgent ones", "Drop everything and fix it first", "Take it off the list, since it can never matter", "Connect the machine so that it can be tested"],
      answer: 0,
      why: "The score says how bad it could be. It is hard to reach here, so others come first. It still stays on the list.",
    },
    {
      q: "You cannot install a fix for two weeks. What is a good workaround?",
      options: ["Block the way to it at the firewall, with an end date", "Hope that nobody hears about the flaw", "Give the machine a new name", "Turn the alarms off until then"],
      answer: 0,
      why: "If attackers cannot reach the flaw, they cannot use it. The date makes sure that the real fix still comes.",
    },
  ],
  tips: [
    "Learn what normal looks like. It is the only way to see what is not.",
    "Copy before you clean. You cannot study what you have deleted.",
    "Write as you go. After a long night you will not remember what you did at three.",
    "Practise with a friend: one hides four odd things on a test machine, the other finds them.",
  ],
};
