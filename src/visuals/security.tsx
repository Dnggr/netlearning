"use client";
import { Checklist } from "./CcnaChecklist";
import { OrderGame } from "./OrderGame";
import { Sequence } from "./Sequence";
import { SortGame } from "./SortGame";
import { Spotter } from "./Spotter";

// ---- Sorting games ----

export const CiaSort = () => (
  <SortGame
    prompt="Which part of security is at stake?"
    choices={["Confidentiality", "Integrity", "Availability"]}
    items={[
      { name: "A stolen laptop holds customer records, and the disk is not encrypted", answer: 0, why: "People who should never see the records now can. Keeping information away from the wrong eyes is confidentiality." },
      { name: "Someone changes the bank account number on an invoice before it reaches the customer", answer: 1, why: "The information is still there and nobody leaked it, but it is no longer true. Integrity means data stays correct and unaltered." },
      { name: "A flood of junk traffic knocks the booking website offline for a day", answer: 2, why: "Nothing was stolen or changed. The service simply was not there when people needed it. That is availability." },
      { name: "A colleague opens the salary spreadsheet although it is not part of their job", answer: 0, why: "A leak does not need a hacker. The wrong person reading something is a confidentiality failure." },
      { name: "A file you downloaded has a different fingerprint from the one the publisher lists", answer: 1, why: "The file is not the one the publisher made. It was damaged or tampered with on the way: an integrity problem." },
      { name: "Ransomware scrambles the file server and nobody can open their work", answer: 2, why: "The first thing the business feels is that its files are gone. Backups exist to give availability back." },
      { name: "You log in on café Wi-Fi and the site uses HTTPS", answer: 0, why: "HTTPS encrypts the connection, so people on the same Wi-Fi cannot read your password. That protects confidentiality." },
      { name: "A power cut takes down the only server, and there is no spare", answer: 2, why: "Security is not only about attackers. A single point of failure is an availability risk." },
    ]}
  />
);

export const FactorSort = () => (
  <SortGame
    prompt="What kind of proof is it?"
    choices={["Something you know", "Something you have", "Something you are"]}
    items={[
      { name: "A password", answer: 0, why: "It lives in your head, which also means it can be guessed, phished or reused somewhere it should not be." },
      { name: "A six-digit code from an authenticator app", answer: 1, why: "The code proves you are holding your phone right now. A thief with only your password does not have it." },
      { name: "A fingerprint", answer: 2, why: "A part of your body. Convenient, but you cannot change it if a copy is stolen, so it is used together with something else." },
      { name: "A hardware security key you plug in or tap", answer: 1, why: "A physical object. It is the strongest everyday option, because it also checks that the site asking is the real one." },
      { name: "The PIN for your bank card", answer: 0, why: "A PIN is a short password. The card is the second factor: something you have." },
      { name: "A code sent to you by text message", answer: 1, why: "It proves you hold the phone number. Far better than nothing, but the weakest of the have factors, because phone numbers can be hijacked." },
      { name: "Your face unlocking a phone", answer: 2, why: "The phone measures something you are. The measurement stays on the phone and is not sent to the website." },
      { name: "The name of your first pet", answer: 0, why: "A security question is just another password, and usually one that people can look up. Treat it as weak." },
    ]}
  />
);

export const MalwareMatch = () => (
  <SortGame
    prompt="Which kind of malware is it?"
    choices={["Virus", "Worm", "Trojan", "Ransomware", "Spyware"]}
    items={[
      { name: "It spreads from machine to machine across the network by itself, with nobody clicking anything", answer: 1, why: "A worm moves on its own, usually through a flaw that has not been patched. That is why one unpatched PC can infect a whole office." },
      { name: "A free game that works, and quietly opens a back door for an attacker", answer: 2, why: "A trojan looks useful so that you install it yourself. Named after the wooden horse." },
      { name: "Every document is scrambled and a note demands payment for the key", answer: 3, why: "Ransomware holds your data hostage. The defence that matters most is a backup the malware cannot reach." },
      { name: "It hides and records every key you press, passwords included", answer: 4, why: "Spyware watches. A keylogger is one kind. Its whole aim is not to be noticed." },
      { name: "It attaches itself to a document and spreads when people open that document", answer: 0, why: "A virus needs a host file and a person to open it. That is the difference from a worm, which needs neither." },
      { name: "An invoice attachment that asks you to enable macros, then installs something", answer: 2, why: "A trojan again: it pretends to be an invoice so that you let it run. An unexpected request to enable macros is a red flag." },
    ]}
  />
);

export const AttackMatch = () => (
  <SortGame
    prompt="Which defence would have stopped it?"
    choices={["MFA", "Patching", "Segmentation", "Encryption", "Backups", "Lockout and rate limits"]}
    items={[
      { name: "An attacker signs in with a correct password stolen by a phishing email", answer: 0, why: "With MFA the password alone is not enough. The attacker also needs the phone or the key." },
      { name: "A worm spreads through a flaw the vendor fixed two months ago", answer: 1, why: "The fix existed. Most real break-ins use holes that are already patched somewhere else." },
      { name: "An infected guest laptop starts scanning the finance servers", answer: 2, why: "Guests belong in their own VLAN with no route to internal servers. Then there is nothing for the laptop to reach." },
      { name: "Someone on the same café Wi-Fi reads the traffic passing by", answer: 3, why: "HTTPS and VPNs encrypt the traffic. The eavesdropper still captures it, and it is useless to them." },
      { name: "Ransomware scrambles every file on the file server", answer: 4, why: "A tested backup that the malware could not reach turns a disaster into a bad day." },
      { name: "A bot tries ten thousand passwords against one account in an hour", answer: 5, why: "Locking or slowing the account after a few failures makes guessing pointless. Ten tries an hour gets nowhere." },
      { name: "A stolen laptop is taken apart and its disk is read in another computer", answer: 3, why: "Full-disk encryption means the disk is scrambled without the owner's sign-in, whatever computer it is plugged into." },
    ]}
  />
);

// ---- Message diagrams ----

export const TlsHandshake = () => (
  <Sequence
    actors={["Your browser", "Web server"]}
    steps={[
      { from: 0, to: 1, label: "Hello", text: "Your browser opens the conversation: it wants a secure connection, lists the encryption methods it knows, and sends its half of a key exchange. Nothing secret has been sent yet." },
      { from: 1, to: 0, label: "Hello + certificate", text: "The server picks a method, sends its own half of the key exchange, and sends its certificate: an identity card that says this server really is northbank.example, signed by a certificate authority." },
      { from: 0, to: 0, label: "Check the certificate", text: "Your browser checks three things. Is the certificate for the name in the address bar? Is it still in date? Was it signed by an authority this device already trusts? If any answer is no, you get the full-page warning. Do not click through it." },
      { from: 0, to: 0, label: "Work out the key", text: "Both sides combine the two halves and arrive at the same secret key. The key itself never crossed the network, so someone who recorded every packet still cannot work it out." },
      { from: 0, to: 1, label: "Finished (encrypted)", text: "From this message on, everything is encrypted with that key. The whole handshake took a few thousandths of a second." },
      { from: 1, to: 0, label: "Encrypted page", text: "Your password, the page and everything after travel scrambled. Someone on the same Wi-Fi can see that you are talking to this server, but not one word of what is said, and they cannot change it without being caught." },
    ]}
  />
);

export const OnPath = () => (
  <Sequence
    actors={["Your laptop", "Attacker", "Router"]}
    steps={[
      { from: 0, to: "all", label: "Who has 192.168.1.1?", text: "Your laptop wants to send to the router, so it shouts an ARP request to everyone on the Wi-Fi, exactly as you learned in module 4." },
      { from: 2, to: 0, label: "I do", text: "The router answers honestly with its MAC address." },
      { from: 1, to: 0, label: "No, I do", text: "The attacker answers too, again and again, claiming the router's address. ARP has no way to check who is telling the truth, so your laptop believes the latest answer it heard." },
      { from: 0, to: 1, label: "Traffic meant for the router", text: "Everything your laptop sends to the internet now goes to the attacker's machine first. This is an on-path attack, also called man in the middle." },
      { from: 1, to: 2, label: "Passed on, after a look", text: "The attacker forwards it all to the real router so nothing seems broken. You keep browsing and notice nothing." },
      { from: 0, to: 0, label: "What saves you", text: "Encryption. With HTTPS the attacker sees only scrambled data and cannot alter it without your browser noticing. On a company network, a switch feature called Dynamic ARP Inspection drops the forged answers before they arrive." },
    ]}
  />
);

// ---- Spot the problem ----

export const PhishSpotter = () => (
  <Spotter
    intro="This email has just arrived. Seven things in it should make you suspicious. Find them."
    title="Inbox: 1 new message"
    found="All seven. You would have deleted this one, and that is the whole skill."
    lines={[
      ["From: Northbank Security <", { text: "security@northbank-alerts.example", bad: "The bank's real address ends in northbank.example. This one ends in northbank-alerts.example, which is a different name that anyone can register. Always read the part after the @." }, ">"],
      ["To: ", { text: "you@mailbox.example", fine: "This is your own address. It tells you nothing either way." }],
      ["Subject: ", { text: "URGENT: your account will be suspended in 24 hours", bad: "Pressure and a deadline. Scammers want you to act before you think. A real bank does not threaten you by email." }],
      [],
      [{ text: "Dear Customer,", bad: "Your bank knows your name and uses it. A greeting that would fit anybody was sent to everybody." }],
      [],
      ["We detected unusual activity on ", { text: "you account and have temporary limited", bad: "Two grammar mistakes in one line. Not proof on its own, and scams written with AI can read perfectly, but together with the rest it adds up." }, " access."],
      ["To avoid suspension, verify your identity now:"],
      [],
      [{ text: "[ Verify my account ]", fine: "The button itself is just a picture with words on it. What matters is where it takes you, shown on the next line." }],
      ["Link goes to: ", { text: "http://northbank.example.secure-login.example/verify", bad: "Read backwards from the first single slash: the site is secure-login.example, not the bank. The bank's name in front is bait. It is also plain http, which no bank login uses." }],
      [],
      ["You will need to ", { text: "confirm your full card number and PIN", bad: "No bank, shop or IT department ever asks for a PIN or a full password. Anyone who asks is a thief." }, "."],
      [],
      ["Attachment: ", { text: "Statement_2026.pdf.exe", bad: "Two endings. The real one is the last: .exe is a program, dressed up to look like a PDF. Never open an attachment you did not expect." }],
      [],
      [{ text: "Thank you for banking with us.", fine: "A polite closing line proves nothing. Scammers copy the wording of real emails." }],
      [{ text: "Northbank Customer Care", fine: "Anyone can type a company name at the bottom of an email. It is neither a warning sign nor a comfort." }],
    ]}
  />
);

export const ServerAudit = () => (
  <Spotter
    mono
    intro="You have been asked to review a server before it goes live. Eight things here would fail an audit. Find them."
    title="web01: review notes"
    found="All eight. That is a real hardening review, and you just did it."
    lines={[
      ["# /etc/ssh/sshd_config"],
      [{ text: "Port 22", fine: "Port 22 is fine. Moving SSH to another port hides it from the noisiest bots, but that is tidiness, not security." }],
      [{ text: "PermitRootLogin yes", bad: "Every bot on the internet tries the user name root. Set this to no: log in as yourself, then use sudo, so that every action has a name on it." }],
      [{ text: "PasswordAuthentication yes", bad: "Passwords can be guessed. Turn this off and use SSH keys, which cannot." }],
      [{ text: "PubkeyAuthentication yes", fine: "Key-based login is what you want switched on." }],
      [{ text: "PermitEmptyPasswords yes", bad: "This allows accounts with no password at all to log in. It should always be no." }],
      [],
      ["# sudo ss -tulpn"],
      [{ text: "tcp  LISTEN  0.0.0.0:22     sshd", fine: "SSH is how you manage the server. It needs to listen, and the firewall decides who may reach it." }],
      [{ text: "tcp  LISTEN  0.0.0.0:23     telnetd", bad: "Telnet sends everything, passwords included, as readable text. Remove it. SSH does the same job safely." }],
      [{ text: "tcp  LISTEN  0.0.0.0:443    nginx", fine: "A web server listening on 443 is the reason this machine exists." }],
      [{ text: "tcp  LISTEN  0.0.0.0:3306   mysqld", bad: "0.0.0.0 means the database listens on every network, the internet included. It should listen on 127.0.0.1, so that only programs on this machine can reach it." }],
      [],
      ["# sudo ufw status"],
      [{ text: "Status: inactive", bad: "No firewall. Every listening port above can be reached by anyone. Allow 22 and 443, then enable it." }],
      [],
      ["# apt list --upgradable"],
      [{ text: "47 packages can be upgraded, 19 of them security updates", bad: "Nineteen known holes with fixes waiting. Update before this server sees the internet, and switch on automatic security updates." }],
      [],
      ["# ls -l /home/deploy/.ssh/"],
      [{ text: "-rw-r--r-- 1 deploy deploy  authorized_keys", fine: "This file lists public keys, which are meant to be public. Readable by others is fine, as long as only the owner can write to it." }],
      [{ text: "-rw-rw-rw- 1 deploy deploy  id_ed25519", bad: "A private key that every user on the machine can read and change. It must be 600: readable by its owner and nobody else. Anyone who copies this file can log in as deploy." }],
    ]}
  />
);

// ---- What to do when it happens ----

export const IncidentOrder = () => (
  <OrderGame
    prompt="Malware has been found on a PC in accounts. Put the response in the right order."
    done="That is the order every response plan follows."
    steps={[
      { name: "Prepare", why: "Long before anything happens: a written plan, a contact list, working backups and logs that are actually being kept." },
      { name: "Identify", why: "Confirm it is real and find out how far it goes. Which machines, which accounts, since when?" },
      { name: "Contain", why: "Stop it spreading: unplug the PC from the network, block the address, lock the account. Do not wipe anything yet, because the evidence is on that disk." },
      { name: "Eradicate", why: "Remove the cause: delete the malware, close the hole it came through, change every password it could have seen." },
      { name: "Recover", why: "Restore from clean backups, bring systems back one at a time, and watch closely in case it returns." },
      { name: "Learn", why: "Within a week or two, write down what happened and what will change. Skipping this step is how the same incident happens twice." },
    ]}
  />
);

// ---- Checklists and careers ----

export const SecurityChecklist = () => (
  <Checklist
    prefix="secure"
    intro="Your own security, in ten lines. Tick what is already true. The ticks are saved with your progress."
    ready="You are a much harder target than most people. Now help someone else do the same."
    items={[
      ["manager", "I use a password manager, and my important accounts each have their own password."],
      ["email-mfa", "My email account has MFA switched on. It is the key to resetting everything else."],
      ["other-mfa", "My bank and my main social accounts have MFA switched on."],
      ["updates", "My phone and my computer install updates automatically."],
      ["lock", "My phone and my computer lock themselves and need a PIN, password or fingerprint to open."],
      ["disk", "My laptop's disk is encrypted: BitLocker on Windows, FileVault on a Mac, LUKS on Linux."],
      ["backup", "The files I could not bear to lose are backed up, and I have tried getting one back."],
      ["router", "My home router has its own admin password, not the one on the sticker, and its software is up to date."],
      ["pause", "Before I click a link in a message, I ask who really sent it and where the link really goes."],
      ["report", "I know how to report a suspicious email at work or school."],
    ]}
  />
);

const roles = [
  { name: "SOC analyst", does: "Watches the alerts coming from firewalls, servers and laptops, decides which are real, and starts the response. SOC stands for security operations centre.", day: "Reading logs, following an alert back to its cause, writing clear notes for the next shift.", start: "The most common first job in security. Everything in this track is its daily work: logs, networks, Linux, and how attacks unfold." },
  { name: "Penetration tester", does: "Is paid to attack a company's systems, with written permission, and report every weakness found before a criminal finds it.", day: "Scoping what may be tested, testing it carefully, and writing a report a busy manager can act on.", start: "Rarely a first job. Most testers spend years in networking, system administration or development first." },
  { name: "Security engineer", does: "Builds and runs the defences: firewalls, MFA, logging, patching, hardened server images.", day: "Much of it is automation and careful change. It is network or systems engineering with security as the goal.", start: "A natural move for a network or Linux engineer who kept volunteering for the security tasks." },
  { name: "Incident responder", does: "Takes over when a break-in is confirmed: contains it, works out what happened from the evidence, and gets the business running again.", day: "Calm, methodical work under pressure, and then a written account of what happened.", start: "Usually reached from a SOC role, after handling many small incidents." },
  { name: "Governance, risk and compliance", does: "Decides what must be protected, writes the policies, and proves to auditors and customers that the rules are followed.", day: "Risk registers, supplier questionnaires, audits and explaining security to people who are not technical.", start: "Open to people from non-technical backgrounds. Understanding the basics in this track makes you far better at it." },
];

export function SecurityRoles() {
  return (
    <div className="grid gap-2">
      {roles.map((role) => (
        <details key={role.name} className="group rounded-lg border-2 border-ink bg-surface open:bg-panel">
          <summary className="cursor-pointer px-4 py-3 font-bold transition-transform hover:translate-x-1">{role.name}</summary>
          <div className="pop grid gap-2 px-4 pb-4">
            <p>
              <strong>The job:</strong> {role.does}
            </p>
            <p>
              <strong>A normal day:</strong> {role.day}
            </p>
            <p>
              <strong>Getting there:</strong> {role.start}
            </p>
          </div>
        </details>
      ))}
    </div>
  );
}
