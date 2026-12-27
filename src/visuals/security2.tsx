"use client";
import { OrderGame } from "./OrderGame";
import { SortGame } from "./SortGame";
import { Spotter } from "./Spotter";

// ---- Fixing a broken Linux server ----

export const RescueOrder = () => (
  <OrderGame
    prompt="A website on a Linux server is down. Put the steps in order."
    done="That order works for any service, on any server."
    steps={[
      { name: "See the fault yourself", why: "Ask for the page with curl. Now you know what is wrong, and you have a test to use at the end." },
      { name: "Ask how the service is", why: "systemctl status tells you if it runs, if it failed, or if nobody ever started it." },
      { name: "Read the reason", why: "journalctl and the service's own log nearly always say why. Read before you guess." },
      { name: "Copy what you will change", why: "One cp now saves you an hour later. You can always go back." },
      { name: "Change one thing", why: "Change two things at once and you will never know which one worked." },
      { name: "Run the first test again", why: "The page loads. The same test that failed now passes, so the real fault is gone." },
    ]}
  />
);

export const SlowSort = () => (
  <SortGame
    prompt="The server is slow. Which part has run out?"
    choices={["Processor", "Memory", "Disk space", "Something else is slow"]}
    items={[
      {
        name: "`top` shows one program using 100 per cent of the CPU, and it has done so all night",
        answer: 0,
        why: "One program is eating the processor. Find out what it is before you stop it. It may be doing real work.",
      },
      { name: "`free -h` shows almost nothing under available, and swap is nearly full", answer: 1, why: "Memory has run out. Linux is moving pages to the disk and back again, and a disk is far slower." },
      { name: "The log says: Out of memory: Killed process 2210 (mysqld)", answer: 1, why: "When memory runs out, the kernel stops a big program to save the rest. The database did not crash by itself." },
      { name: "`df -h` shows 100% on the line for /", answer: 2, why: "The disk is full. Programs that cannot write often stop, or behave in odd ways." },
      { name: "`df -h` shows free space, but `df -i` shows 100%", answer: 2, why: "The disk has room for data, but no more room for file names. Millions of tiny files can do that." },
      {
        name: "The load is 7.9 on a machine with 2 processors, and `top` shows them both busy",
        answer: 0,
        why: "Load counts the programs that want to run. With 2 processors, about 2 can run at once. The rest must wait.",
      },
      {
        name: "The processor, memory and disk are all quiet, but each page takes ten seconds",
        answer: 3,
        why: "This machine is waiting for something else: a database on another server, DNS or the network. Look there next.",
      },
    ]}
  />
);

export const BootOrder = () => (
  <OrderGame
    prompt="You press the power button. What happens, in which order?"
    done="Now you can say how far a broken machine got, and that tells you where to look."
    steps={[
      { name: "The firmware wakes up", why: "A tiny program on the main board checks the hardware and looks for a disk to start from. Nothing on the screen at all? The fault is here." },
      { name: "The boot loader runs", why: "On most Linux machines it is GRUB. It shows a short menu and loads the kernel. A grub> prompt means that it got lost here." },
      { name: "The kernel starts", why: "The core of Linux takes over the hardware. A kernel panic means that it could not go on. Pick an older kernel in the GRUB menu." },
      { name: "The main disk is mounted", why: "The kernel opens the disk that holds everything else. A wrong line in /etc/fstab often stops the machine soon after this." },
      { name: "systemd starts the services", why: "Network, SSH, web server and the rest. If only one service is missing, the boot was fine. Use systemctl." },
      { name: "You can log in", why: "The login prompt appears, and SSH answers." },
    ]}
  />
);

// ---- How websites are attacked and defended ----

export const TrustSort = () => (
  <SortGame
    prompt="Can the visitor change this before it reaches the server?"
    choices={["Yes, so check it", "No, the server holds it"]}
    items={[
      { name: "The text typed in a search box", answer: 0, why: "It is made to be changed. Expect any text at all, not only sensible words." },
      { name: "The number at the end of the address, as in /orders/1041", answer: 0, why: "Anyone can type another number in the address bar." },
      { name: "A price in a hidden part of the order form", answer: 0, why: "Hidden only means that it is not drawn on the screen. The visitor's browser holds it, so the visitor can edit it." },
      { name: "The price in the shop's own database", answer: 1, why: "The visitor cannot reach it. This is the price that the server must use." },
      { name: "A cookie", answer: 0, why: "It is kept on the visitor's computer, and they can open it and edit it. Sites sign cookies, or put only a random number in them." },
      { name: "A list that only lets you pick 1 to 5", answer: 0, why: "The list is drawn by the browser. A program can skip the page and send 5000, or minus 1." },
      { name: "The record on the server of who is signed in", answer: 1, why: "The server wrote it and keeps it. The browser holds only a random ticket number that points to it." },
      { name: "A check in the page that says: this is not an email address", answer: 0, why: "It is a help for honest people. It can be switched off, so the server must check again." },
    ]}
  />
);

export const CookieSpotter = () => (
  <Spotter
    mono
    intro="This is how a small site signs people in. Six things are wrong. Find them."
    title="login.txt: how our login works"
    found="All six. Every one of them has been found on real websites."
    lines={[
      ["# The login page"],
      [{ text: "Address: http://club.example/login", bad: "No HTTPS. Anyone on the same Wi-Fi can read the password as it goes past." }],
      [{ text: "Wrong password: say 'name or password is wrong'", fine: "Good. It does not tell an attacker whether the name exists." }],
      [{ text: "Tries allowed: no limit", bad: "A program can guess all day. Slow it down after a few wrong tries." }],
      [],
      ["# How we store passwords"],
      [{ text: "users.password = 'sunshine22'", bad: "The real password, readable by anyone who sees the database. Store a slow, salted hash made with a tool such as bcrypt or Argon2." }],
      [],
      ["# The cookie after you sign in"],
      [{ text: "Set-Cookie: session=1042", bad: "The next person gets 1043. So anyone can guess another person's ticket. It must be long and random." }],
      [{ text: "   ; HttpOnly", fine: "Good. Programs in the page cannot read this cookie, so a stolen page cannot steal the ticket so easily." }],
      [{ text: "   ; SameSite=Lax", fine: "Good. The browser does not send the cookie along when another site quietly posts a form to this one." }],
      [{ text: "   ; (Secure is not set)", bad: "Without Secure, the browser will also send the cookie over plain HTTP, where it can be read." }],
      [],
      ["# Signing out"],
      [{ text: "Sign out: hide the menu, keep the session", bad: "The ticket still works. Signing out must destroy the session on the server." }],
    ]}
  />
);

export const CodeReview = () => (
  <Spotter
    mono
    intro="A friend asks you to look over their website code before it goes live. Five lines are dangerous. Find them."
    title="shop.py"
    found="All five. A second pair of eyes finds what the writer cannot see."
    lines={[
      [{ text: 'API_KEY = "live_8f3k20xq"', bad: "A secret in the code. Everyone who gets a copy of the code gets the key too. Keep secrets outside it, and change any key that has been in there." }],
      [{ text: "DEBUG = True", bad: "Debug mode shows visitors the inside of the program each time something breaks. Switch it off on a live site." }],
      [{ text: "PAGE_SIZE = 20", fine: "Just a number. No secret, no danger." }],
      [],
      ["def find(name):"],
      [{ text: '    return db.run("SELECT * FROM lamps WHERE name = \'" + name + "\'")', bad: "SQL injection. The visitor's text is glued into the question. Send it apart, with a ?." }],
      [],
      ["def order(user, number):"],
      [{ text: '    row = db.run("SELECT * FROM orders WHERE id = ?", number)', fine: "The number is sent apart from the question. That is the safe way." }],
      [{ text: "    return row", bad: "Whose order is it? Nothing checks that row.owner is this user. Any signed-in person can read every order." }],
      [],
      ["def comment(text):"],
      [{ text: "    return page(raw=text)", bad: "Raw means: put it in the page as it is. That is cross-site scripting. Leave escaping switched on." }],
      [{ text: "    # shown under the photo", fine: "A note for people. The computer skips it." }],
    ]}
  />
);

export const WebMatch = () => (
  <SortGame
    prompt="Which defence stops it?"
    choices={["Send the text apart from the question", "Escape what you show", "Check who owns it", "Update it", "Keep secrets out of the code"]}
    items={[
      { name: "Someone types x' OR 'a'='a in a search box and gets the whole table", answer: 0, why: "SQL injection. With a ? in the question, the text can only be a value." },
      { name: "A comment under a video sends every reader to a fake login page", answer: 1, why: "The comment was run as part of the page. Escaped, it would be odd-looking text and no more." },
      { name: "A student changes a number in the address and reads another student's report", answer: 2, why: "Broken access control. The server must check the owner on every request." },
      { name: "A bot takes over a thousand blogs through a flaw that was fixed in spring", answer: 3, why: "The fix was there. The owners did not install it. Switch on automatic updates." },
      { name: "A cloud password is found in code that was shared in public", answer: 4, why: "Programs search public code for keys all day long. Once a key is out, change it. Deleting the line is not enough." },
      { name: "A member named O'Neil crashes the sign-up page", answer: 0, why: "It is the same hole, found by an honest person. The quote mark ended the text too soon." },
    ]}
  />
);

// ---- A day as a defender ----

export const TriageSort = () => (
  <SortGame
    prompt="Eight alarms are waiting. What do you do with each one?"
    choices={["Close it, with a note", "Look closer", "Act now"]}
    items={[
      { name: "Three wrong passwords for Lena, then a right one, from her usual laptop at 08:58", answer: 0, why: "A person who has not had their tea yet. Known laptop, normal hour, and it ended well." },
      { name: "Your own team's scanner knocked on 200 ports. It does so every Monday", answer: 0, why: "Expected. Write it down, and tune the alarm so that it skips the scanner next time." },
      { name: "Files on the file server are being renamed to .locked, forty each second", answer: 2, why: "Ransomware, at work right now. Cut that machine off the network first, and ask questions after." },
      { name: "Omar signed in from Manila, and ten minutes later from Oslo", answer: 1, why: "Nobody flies that fast. But a VPN can look like this. Ask Omar by phone, and look at what each login did." },
      { name: "The web server sent 40 GB to an address nobody knows, at 03:00", answer: 2, why: "Data may be leaving at this moment. Block the address, keep the logs, and call the lead." },
      {
        name: "A new admin account was made on a server at 02:14. No ticket asks for it",
        answer: 2,
        why: "This is what intruders do to be sure of a way back in. Lock it first. If it was a colleague, they will forgive you.",
      },
      { name: "A laptop has not sent its logs for two days", answer: 1, why: "It may be on holiday in a drawer. Or someone switched the logging off. Find out which." },
      { name: "An email filter caught a fake parcel message sent to 60 people", answer: 1, why: "It was caught, which is good. Now check if any got through, and if anyone clicked." },
    ]}
  />
);

export const EvidenceOrder = () => (
  <OrderGame
    prompt="A server has been broken into. It is still on. In which order do you save the proof?"
    done="First what fades fastest. Last what will still be there tomorrow."
    steps={[
      { name: "Write down the time and what you see", why: "Take a photo of the screen, too. Your own notes are the start of the story." },
      { name: "Cut it off from the network, but leave it on", why: "The attacker loses their grip, and what is in the memory is still there. Pull the plug and that is gone for ever." },
      { name: "Save the memory and the list of running programs", why: "These vanish when the machine is switched off. Some attacks live only there." },
      { name: "Copy the whole disk", why: "Work on the copy. Never look around on the real one, because even opening a file changes its times." },
      { name: "Take the fingerprint of each copy", why: "A SHA-256 hash proves later that nobody changed the copy, not even you." },
      { name: "Collect the logs from other machines", why: "The firewall, the DNS server and the log server saw it, too. The intruder could not clean those." },
    ]}
  />
);

export const ReportSort = () => (
  <SortGame
    prompt="You are writing the report. Is this line a fact, or a guess?"
    choices={["A fact, with proof", "A guess, so say so", "Leave it out"]}
    items={[
      { name: "At 03:17 the account backup signed in from 203.0.113.50 (auth.log)", answer: 0, why: "A time, an account, an address, and the log where anyone can check it." },
      { name: "The attacker is a teenager from another country", answer: 2, why: "Nothing shows that. An address tells you which machine was used, not who sat there. This could harm an innocent person." },
      { name: "The password was probably guessed, because 24 wrong tries came just before", answer: 1, why: "A very good guess, with its reason. Words like probably and because keep it honest." },
      { name: "The file checkout.js had one line more than the copy in the backup", answer: 0, why: "Anyone can run diff and see the same thing." },
      { name: "It was all Lena's fault for picking a bad password", answer: 2, why: "Blame teaches people to hide mistakes. Write what let it happen: the system took a weak password." },
      {
        name: "We found no sign that customer data was copied, but the logs only go back two days",
        answer: 0,
        why: "It says what you looked at and what you could not see. That is far more honest than: no data was taken.",
      },
    ]}
  />
);

export const PatchFirst = () => (
  <SortGame
    prompt="Six holes and one afternoon. How soon must each be fixed?"
    choices={["Today", "This week", "In the normal round"]}
    items={[
      { name: "A flaw in the VPN box that faces the internet. Attackers are using it now", answer: 0, why: "Open to the world, and in use. Nothing on this list matters more." },
      { name: "A 9.8 out of 10 flaw in a program on a test machine with no network", answer: 2, why: "The score is high, but nobody can reach it. The score is not the whole story." },
      { name: "A flaw in the web shop that lets anyone read orders. No attacks seen yet", answer: 0, why: "Everyone can reach it, and it holds people's addresses. Do not wait for the first attack." },
      { name: "A flaw in the office printers. You must be in the building to use it", answer: 2, why: "Hard to reach and not much to win. Put it on the list, with a date." },
      { name: "A flaw in the program that opens documents, on 300 laptops", answer: 1, why: "It needs a person to open a bad file, but with 300 people one will. Start with those who get the most mail." },
      { name: "A flaw in the file server. Only staff laptops can reach it", answer: 1, why: "It is one step inside. An attacker who gets one laptop would go there next." },
    ]}
  />
);
