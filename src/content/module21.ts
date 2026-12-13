import type { Module } from "./types";

export const module21: Module = {
  slug: "network-defence",
  title: "Attacks and defences",
  summary: "Protect a network, not just yourself: how a break-in unfolds step by step, the classic network attacks and what stops each one, hardening a Linux server, reading logs for signs of an intruder, and what to do when one gets in.",
  lessons: [
    {
      slug: "how-attacks-unfold",
      title: "How an attack unfolds",
      body: [
        "In films, a break-in is one moment of furious typing. Real ones are slow, and they are made of steps: find a way in, get more power, spread, and only then do the damage. Each step is a chance for a defender to notice it and stop it.",
        { visual: "attack-chain" },
        "Security teams have names for this way of thinking. The **cyber kill chain** is one model of the stages. **MITRE ATT&CK** is a free, public catalogue of the techniques real attackers use at each stage. Defenders use it as a checklist: could we see this happening, and could we stop it?",
        "A few words come up in every report you will read.",
        {
          rows: [
            ["**Vulnerability**", "A weakness in software, or in the way something is set up."],
            ["**Exploit**", "A program or method that takes advantage of one particular vulnerability."],
            ["**CVE**", "A public catalogue number for a known vulnerability, such as CVE-2021-44228. It lets everyone talk about the same flaw."],
            ["**Patch**", "The update that fixes it."],
            ["**Zero-day**", "A vulnerability that attackers are using before any patch exists. Rare, valuable, and not what hits most organisations."],
            ["**Attack surface**", "Everything an attacker could try: every open port, login page, user account and device."],
          ],
        },
        {
          real: "Most break-ins use nothing clever. Year after year, the incident reports say the same three things let attackers in: stolen or guessed passwords, phishing, and vulnerabilities that had a patch available which nobody installed. The basics are not the beginner level of security. They are most of it.",
        },
        "This is also why defenders talk about time. The gap between a patch being published and attackers using the flaw is often a matter of days. The gap between a break-in and anybody noticing has often been weeks. Shortening both is most of the job.",
        {
          tip: "Read one real incident report this week. Many companies and national security agencies publish them free. Map what happened onto the five stages, and ask at each one what would have broken the chain. It is the quickest way to start thinking like a defender.",
        },
      ],
      tricks: [
        "An attack is a chain. The attacker needs every link. The defender needs to break one.",
        "A **vulnerability** is the hole, an **exploit** is the tool that uses it, and a **patch** is the repair.",
        "Zero-days make the headlines. Unpatched old flaws and stolen passwords do the damage.",
      ],
      check: {
        q: "An attacker has signed in as a receptionist and now hops from that PC to the file server. Which control is designed to stop exactly this step?",
        options: ["Network segmentation, so the front desk has no route to the servers", "A longer password for the receptionist", "A stronger Wi-Fi passphrase", "A bigger backup drive"],
        answer: 0,
        why: "Moving sideways through a network is called lateral movement. VLANs with firewall rules between them mean that a foothold on one PC is not a foothold everywhere.",
      },
    },
    {
      slug: "network-attacks",
      title: "Attacks on the network",
      body: [
        "The network protocols you met in the networking path were designed decades ago, for a small and friendly research network. Most of them believe whatever they are told. Many classic attacks are nothing more than lying to a protocol that never checks.",
        "Start with one you already have the knowledge to follow. ARP asks who has an address, and it believes the answer.",
        { visual: "on-path" },
        "The same pattern, pretending to be something trusted, turns up at every layer.",
        {
          head: ["Attack", "What happens, and what stops it"],
          rows: [
            ["**Sniffing**", "Capturing traffic as it passes, on shared Wi-Fi or a tapped cable. Stopped by encryption: HTTPS, SSH and VPNs make the capture useless."],
            ["**On-path attack**", "Getting between two machines to read or change their traffic, as above. Stopped by encryption, and on switches by Dynamic ARP Inspection."],
            ["**Spoofing**", "Faking an identity: a MAC address, an IP address, an email sender, a caller's number. Stopped by never treating an address as proof of anything."],
            ["**DNS spoofing**", "Giving a false answer to a name lookup, so the right name leads to the wrong server. Stopped by HTTPS, because the false server cannot show a valid certificate for that name."],
            ["**Rogue DHCP server**", "A device that answers DHCP requests first and hands itself out as the gateway. Stopped by DHCP snooping on the switch."],
            ["**Evil twin**", "A fake Wi-Fi access point with the same name as a real one. Stopped at work by WPA2 or WPA3 Enterprise, and everywhere else by HTTPS and care."],
            ["**Denial of service**", "Flooding a server or a link with so much traffic that real users cannot get through. A **DDoS** does it from thousands of hijacked devices at once. Stopped by filtering services upstream, rate limits and spare capacity."],
            ["**Password attacks**", "**Brute force** tries many passwords on one account. **Password spraying** tries one common password on every account, to stay under the lockout limit. Stopped by MFA, lockouts and rate limits."],
          ],
        },
        "Look back over the right-hand column. A small set of defences appears again and again.",
        { visual: "attack-match" },
        {
          real: "DDoS attacks are mostly launched from **botnets**: armies of hijacked home routers, cameras and other gadgets that were left on their factory passwords or never updated. Their owners usually have no idea. Securing your own router is partly a favour to everybody else.",
        },
        {
          tip: "The switch features that stop several of these, port security, DHCP snooping and Dynamic ARP Inspection, are covered in module 10. Segmentation with VLANs and firewall zones is in modules 4 and 7. This is the point where networking knowledge becomes security knowledge.",
        },
      ],
      tricks: [
        "Old protocols believe what they are told. ARP, DHCP and DNS each have an attack that is simply a lie.",
        "Encryption does not stop traffic being captured. It makes the capture worthless.",
        "**Brute force**: many passwords, one account. **Spraying**: one password, many accounts.",
        "An address proves nothing. A MAC address, an IP address, an email sender and a caller's number can all be faked.",
      ],
      check: {
        q: "On café Wi-Fi, an attacker uses forged ARP replies to sit between your laptop and the router. You then sign in to a site over HTTPS. What can the attacker read?",
        options: ["Which site you connected to, but not your password or the pages", "Everything, including the password", "Nothing at all, not even which site it was", "Only the password, because it is sent first"],
        answer: 0,
        why: "TLS encrypts the content, so the password and the pages are safe. The attacker can still see which server you talked to and how much data flowed. If they tried to pose as the site, your browser would show a certificate warning.",
      },
    },
    {
      slug: "know-your-exposure",
      title: "Know what you are exposing",
      body: [
        "You cannot defend what you do not know you have. The first job on any network is to find out what is actually reachable, because that is exactly what an attacker does first.",
        "Remember ports from module 5: every network service listens on a numbered **port**, such as 443 for HTTPS or 22 for SSH. A listening port is a door. Whether a stranger can reach that door depends on two things. Is a service listening behind it? And does a firewall let the knock through?",
        {
          head: ["From outside, a port looks", "Because"],
          rows: [
            ["**Open**", "A service is listening and the firewall lets you reach it. The door answers."],
            ["**Closed**", "Nothing is listening. The machine replies at once: nobody home."],
            ["**Filtered**", "A firewall silently drops the knock. No answer comes back at all."],
          ],
        },
        "Try it on a server that has just been set up, badly.",
        { visual: "exposure" },
        "Two lessons come out of that exercise. First, there are two separate ways to close a door, and the strongest answer is often both: switch the service off if nobody needs it, and firewall it if only some people do. Second, a service nobody uses is pure risk. It still needs patching, and it still has flaws that nobody has found yet.",
        "On a Linux server, one command lists every door from the inside:",
        {
          code: "$ sudo ss -tulpn\nNetid  State   Local Address:Port   Process\ntcp    LISTEN  0.0.0.0:22           sshd\ntcp    LISTEN  0.0.0.0:443          nginx\ntcp    LISTEN  127.0.0.1:3306       mysqld",
          title: "What is listening?",
        },
        "Read the address in front of each port. `0.0.0.0` means the service listens on every network the machine is connected to. `127.0.0.1` means it listens only to programs on this same machine, which is exactly right for a database that only the local website uses.",
        "To see a network from the outside, defenders use a **port scanner**: a tool that knocks on every port across a range of addresses and records what answers. The best known is called nmap. Scanning your own network regularly, and comparing the result with what you expect to find, is how you catch the forgotten test server and the printer with a web page that nobody secured.",
        {
          warn: "Only scan networks that you own, or that you have written permission to test. Scanning someone else's systems without permission can break the law or your contract with your internet provider, and it is how careers end before they start. Your own home network is yours to explore. Anywhere else, ask first and get the answer in writing.",
        },
        {
          real: "There are search engines that scan the whole internet continuously and let anyone look up what is exposed: every webcam, database and industrial controller that answers. Attackers use them. So do defenders, to check their own company's addresses. If you put something on the internet, assume it will be found within the hour.",
        },
      ],
      tricks: [
        "Two questions for every listening port: who needs it, and from where?",
        "`0.0.0.0` listens to the world. `127.0.0.1` listens only to this machine.",
        "Not needed: switch it off. Needed by a few: firewall it. Needed by everyone: patch it and watch it.",
        "Scan only what you own, or what you are authorised in writing to test.",
      ],
      check: {
        q: "`ss -tulpn` shows a database listening on `0.0.0.0:5432`. Only the web application on the same server uses it. What is the best fix?",
        options: ["Make the database listen on `127.0.0.1` only", "Move it to a port number nobody would guess", "Leave it, because the database has a password", "Restart the database every night"],
        answer: 0,
        why: "A service bound to 127.0.0.1 cannot be reached from the network at all. A firewall rule on top is a good second layer. An unusual port number only hides it from the laziest scan.",
      },
    },
    {
      slug: "hardening-a-server",
      title: "Hardening a Linux server",
      body: [
        "A freshly installed server is set up to be convenient, not safe. **Hardening** is the work of closing everything it does not need and tightening what is left, before it faces the internet. Almost all of it uses commands you already know from Linux from zero.",
        {
          head: ["Step", "Why"],
          rows: [
            ["Update everything", "`sudo apt update && sudo apt upgrade`, then switch on automatic security updates. Known holes are what the scanners look for."],
            ["Remove what you do not need", "Every running service is attack surface. Stop it, disable it, and uninstall it if nobody will miss it."],
            ["Turn on the firewall, default deny", "Block everything inbound, then allow only the ports this server exists to offer."],
            ["Lock down SSH", "Keys in place of passwords, and no direct login as root."],
            ["Least privilege", "Each person has their own account and uses sudo. Each service runs as its own user. No shared logins."],
            ["Keep logs, and look at them", "That is the next lesson."],
          ],
        },
        "SSH deserves the most care, because it is the door you use yourself. An **SSH key** is a matched pair, as in the encryption lesson: the private key stays on your laptop, and the public key goes on the server. Nothing guessable ever crosses the network, so the password-guessing bots that hammer every server on the internet simply fail.",
        { code: "PermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes", title: "/etc/ssh/sshd_config" },
        {
          warn: "Before you switch password logins off, open a second terminal and prove that your key works. If you close your only session with a broken configuration, you are locked out of your own server. The same goes for the firewall: allow SSH first, then enable it.",
        },
        "The firewall on Ubuntu is managed with `ufw`. Its rules are read from the top and the first match wins, exactly like the access lists in module 10. The default is what happens when nothing matches, and for inbound traffic it should be deny.",
        "Now review a server the way an auditor would.",
        { visual: "server-audit" },
        "Then do the work yourself.",
        { visual: "shell-firewall" },
        {
          real: "Nobody hardens servers by hand twice. The steps go into a script or an Ansible playbook, like the ones in module 16, so that every new server starts out locked down and identical. Published checklists, such as the CIS Benchmarks, list hundreds of settings for each system, and auditors measure against them.",
        },
      ],
      tricks: [
        "Default deny: block everything, then allow what is needed. Never the other way round.",
        "Allow SSH before you enable the firewall. Test your key before you disable passwords.",
        "A private key file must be mode 600. SSH refuses to use one that other users can read.",
        "If a service is not needed, `sudo systemctl disable --now name` stops it today and at every boot.",
      ],
      check: {
        q: "You are about to run `sudo ufw enable` on a remote server for the first time. What must you do first?",
        options: ["Allow SSH with `sudo ufw allow 22/tcp`, or you will lock yourself out", "Reboot the server", "Switch SSH off, so the firewall can start", "Delete the other user accounts"],
        answer: 0,
        why: "ufw blocks inbound connections by default. Your own SSH session is an inbound connection, so without a rule for port 22 the firewall would cut off the only way you have of managing the machine.",
      },
    },
    {
      slug: "logs-and-detection",
      title: "Logs and spotting an intruder",
      body: [
        "Prevention fails sometimes. When it does, the difference between a bad morning and a disaster is how quickly someone notices. Noticing is called **detection**, and its raw material is the **log**: a file where a system writes down what happened, one line for each event, with the time.",
        {
          head: ["Log", "What it records"],
          rows: [
            ["`/var/log/auth.log`", "Every login, every failed login and every use of sudo. On Red Hat systems the file is `/var/log/secure`."],
            ["`journalctl`", "The system journal: everything the services say, as you saw in Linux from zero."],
            ["The web server's access log", "Every request: who asked, for which page, and what the result was."],
            ["The firewall log", "What was blocked and what was allowed."],
          ],
        },
        "A single log line looks dull. Patterns are what matter.",
        {
          code: "Dec 11 03:14:07 web01 sshd[2231]: Failed password for root from 203.0.113.50 port 51122 ssh2\nDec 11 03:14:09 web01 sshd[2231]: Failed password for invalid user admin from 203.0.113.50 port 51130 ssh2\nDec 11 03:17:21 web01 sshd[2306]: Accepted password for backup from 203.0.113.50 port 40597 ssh2",
          title: "/var/log/auth.log",
        },
        "Read each line as: when, which machine, which program, what happened. Two failures within seconds from one address is a program guessing. The third line is the one that should stop you cold: a login that worked, from the same address that was guessing.",
        {
          head: ["Worth an alert", "Why"],
          rows: [
            ["Many failed logins, then a success", "A guess that finally worked."],
            ["A login at an hour, or from a country, that makes no sense", "Stolen credentials in use."],
            ["A new user account or sudo rule that nobody asked for", "An attacker making sure they can come back."],
            ["Logs that stop, or have been cleared", "Someone covering their tracks."],
            ["A server sending far more data out than usual", "Data being copied away."],
          ],
        },
        "Investigate one yourself. Every command here is one you already know.",
        { visual: "shell-logs" },
        "On one server you can do this by hand. On five hundred you cannot, so the logs are shipped to a central system.",
        {
          rows: [
            ["**SIEM**", "Collects the logs from every device in one place, lets you search them all at once, and raises an alert when it sees a pattern you have described."],
            ["**IDS**", "An intrusion detection system watches traffic or machines for known signs of an attack and raises an alert."],
            ["**IPS**", "An intrusion prevention system does the same, and also blocks what it catches."],
            ["**EDR**", "Software on each laptop and server that watches what programs do, and can cut a machine off from the network remotely."],
          ],
        },
        {
          warn: "The logs on a machine that has been broken into cannot be fully trusted, because an attacker with root can edit them. That is the second reason to send logs to another server as they are written. And make sure every machine's clock is set by NTP. When the times disagree, nobody can put the events in order.",
        },
        {
          tip: "A small tool called fail2ban reads the login log for you and adds a temporary firewall block for any address that fails too many times. It automates what you just did by hand, and it runs on a great many internet-facing Linux servers.",
        },
        {
          real: "A common first job in security is watching exactly these alerts in a security operations centre. Most alerts are false alarms. The skill is deciding quickly which ones are real, and that comes from knowing what normal looks like on your own network. You cannot spot strange until you know ordinary.",
        },
      ],
      tricks: [
        "The most important line in a login log is an **Accepted** after a run of **Failed**.",
        "`grep` to filter, then `sort | uniq -c | sort -nr` to rank. That pipeline answers most log questions.",
        "Send logs to another machine. An attacker cannot erase what has already left.",
        "Learn what normal looks like first. Detection is the art of spotting the difference.",
      ],
      check: {
        q: "The login log shows 300 failed SSH logins from one address, then one accepted login from that same address. What does it most likely mean?",
        options: ["A password was guessed, and the attacker is in", "A user forgot their password and then remembered it", "The firewall blocked the attack", "Nothing, because failed logins are normal"],
        answer: 0,
        why: "Failed logins on their own are background noise on any server that faces the internet. Hundreds of failures followed by a success from the same source means one of the guesses worked. Treat that account as compromised.",
      },
    },
    {
      slug: "responding-and-careers",
      title: "When it goes wrong, and where this leads",
      body: [
        "Sooner or later something gets through. What happens in the first hour decides how bad it becomes, and the worst time to work out a plan is during the emergency. So organisations write an **incident response** plan in advance, and practise it.",
        { visual: "incident-order" },
        "Under pressure, people make the same few mistakes. Knowing them in advance is half the defence.",
        {
          head: ["Do not", "Because"],
          rows: [
            ["Wipe or reinstall the machine straight away", "The evidence of how they got in is on that disk. Without it you will rebuild the same hole. Disconnect the machine from the network and keep it."],
            ["Keep quiet and hope", "Every hour of delay gives the attacker more time. In many countries the law also requires that the people affected, and the regulator, are told promptly."],
            ["Trust the compromised machine", "Its tools, its logs and its accounts may all have been altered. Change passwords from a different, clean device."],
            ["Restore the backup and stop there", "If the way in is still open, they will be back within the week."],
            ["Blame the person who clicked", "People who fear blame stop reporting, and then you find out weeks later."],
          ],
        },
        "Now for the line that runs through this entire subject. The skills that defend a network are the same skills that attack one. What separates a professional from a criminal is not ability. It is **permission**.",
        {
          warn: "Never test, scan or try to log in to a system you do not own without written permission from someone entitled to give it. Not to help, not out of curiosity, not even when the door seems to be open. Unauthorised access is a crime in almost every country, good intentions are not a defence, and a conviction ends a security career before it begins.",
        },
        "There is no shortage of legal places to practise.",
        {
          rows: [
            ["Your own lab", "Virtual machines on your own computer, on a network that only they share. Break them as often as you like."],
            ["Deliberately vulnerable systems", "Practice machines built to be attacked, which you run inside that lab."],
            ["Capture-the-flag events", "Competitions made of puzzles that are meant to be solved. Many are aimed at beginners."],
            ["Bug bounty programmes", "Companies that invite testing of named systems under published rules. Read the rules and stay inside them."],
          ],
        },
        "Security is not one job. These are the common ways in.",
        { visual: "security-roles" },
        {
          real: "Hardly anyone starts in security. They start on a help desk, in networking or in system administration, become the person who cares about doing things safely, and move across. The networking and Linux paths on this site are not a detour from a security career. They are the usual road into one.",
        },
        {
          tip: "Certificates that employers recognise at entry level include CompTIA Security+ for security in general and the CCNA for networking, which module 10 prepares you for. A home lab that you can talk about in an interview is worth as much as either. Module 17 shows how to build a project and present it.",
        },
      ],
      tricks: [
        "**Contain** before you **eradicate**: stop the spread, keep the evidence, then clean up.",
        "Report early. An incident reported in the first hour is usually a small one.",
        "Permission in writing, every time. No permission, no testing.",
        "Write the plan and the phone list before you need them, and keep a copy that is not on the network.",
      ],
      check: {
        q: "Malware is found on a PC in the accounts office. What should happen first?",
        options: ["Disconnect the PC from the network and keep it as it is for investigation", "Reinstall Windows on it immediately", "Run a quick scan and let the user carry on working", "Wait a few days to see whether it spreads"],
        answer: 0,
        why: "That is containment. It stops the malware spreading while keeping the evidence of how it arrived. Reinstalling first destroys that evidence, and waiting gives the malware time to spread.",
      },
    },
  ],
  quiz: [
    { q: "What is an exploit?", options: ["A program or method that takes advantage of a particular vulnerability", "A weakness in a piece of software", "An update that fixes a flaw", "A list of the open ports on a server"], answer: 0, why: "The vulnerability is the weakness. The exploit is the thing that uses it, and the patch is what removes it." },
    { q: "What is a zero-day?", options: ["A vulnerability that attackers are using before a patch exists", "A flaw that was fixed on the day it was found", "An attack that is detected within a day", "A password that has never been changed"], answer: 0, why: "The defenders have had zero days to fix it. Zero-days are rare. Most break-ins use flaws that already have a patch." },
    { q: "In an ARP-based on-path attack, what does the attacker lie about?", options: ["Which MAC address belongs to the router's IP address", "The DNS name of the website", "The Wi-Fi passphrase", "The subnet mask of the network"], answer: 0, why: "The attacker answers ARP requests for the gateway's address with their own MAC address, so traffic meant for the router is delivered to them first." },
    { q: "What is password spraying?", options: ["Trying one common password against many accounts", "Trying many passwords against one account", "Sending passwords across the network as readable text", "Sharing one password among a whole team"], answer: 0, why: "One or two guesses per account stays under the lockout limit, and in a large organisation somebody is nearly always using the common password. MFA defeats it." },
    { q: "From the internet, a port gives no answer at all. What is the most likely reason?", options: ["A firewall is silently dropping the traffic", "A service is listening and accepting connections", "Nothing is listening, and the machine said so", "The port number does not exist"], answer: 0, why: "No reply at all is called filtered. A closed port answers at once to say nobody is home, and an open port accepts the connection." },
    { q: "Which change belongs on a hardened SSH server?", options: ["`PermitRootLogin yes` becomes `no`", "`PubkeyAuthentication yes` becomes `no`", "`PasswordAuthentication no` becomes `yes`", "`Port 22` becomes `Port 23`"], answer: 0, why: "Logging in directly as root gives attackers a user name they already know and leaves no record of which person did what. Keys stay on, passwords go off, and port 23 belongs to Telnet." },
    { q: "ufw stops at the first rule that matches. You add a deny rule for an attacker's address at the bottom of the list, below `allow 22/tcp`. What happens when the attacker connects to port 22?", options: ["The connection is allowed, because the allow rule matches first", "It is denied, because deny rules always win", "Both rules apply, and the connection is slowed down", "The firewall asks you what to do"], answer: 0, why: "Order decides. The block has to go above the rule that allows the traffic, which is what `ufw insert 1` is for." },
    { q: "Why send logs to a separate server as they are written?", options: ["An attacker who takes over a machine can change its local logs, but not the copies that have already left", "A server cannot store its own logs", "It makes the server run faster", "Logs can only be read on another machine"], answer: 0, why: "Central logging protects the evidence, and it also lets you search every machine's logs in one place." },
    { q: "In incident response, what does containment mean?", options: ["Stopping the problem spreading, for example by isolating the affected machine", "Removing the malware and closing the hole it came through", "Restoring systems from clean backups", "Writing the report afterwards"], answer: 0, why: "Containment comes straight after confirming the incident. Removing the cause is eradication, restoring is recovery, and the report is the lessons-learned step." },
    { q: "You notice that a stranger's website has an admin page with no password. What is the right thing to do?", options: ["Stay out, and report it to the owner if you can", "Go in to see how bad it is, then tell them", "Download some of the data as proof", "Post the address online so that it gets fixed quickly"], answer: 0, why: "Entering a system without permission is unauthorised access, even when the door is open and you mean well. Report what you saw from the outside, and nothing more." },
  ],
  tips: [
    "Think in chains. For any attack you read about, ask which link could have been broken.",
    "The basics win: patching, MFA, least privilege, segmentation and backups stop most real attacks.",
    "Know what normal looks like on your own systems. Detection depends on it.",
    "Practise only in your own lab, or where you have permission in writing.",
    "Networking and Linux skills are the foundation of every security job. Keep building them.",
  ],
};
