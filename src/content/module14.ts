import type { Module } from "./types";

export const module14: Module = {
  slug: "linux-networking",
  title: "Linux networking",
  summary: "Most servers, cloud machines and network tools run Linux. Learn the commands that find a network fault on one.",
  lessons: [
    {
      slug: "the-linux-toolkit",
      title: "The same questions, new commands",
      body: [
        "Most of the world's servers run Linux, and so do most cloud machines, firewalls and network appliances. Sooner or later a ticket ends with you logged in to one over SSH, with no desktop and no mouse.",
        "The good news is that you already know the questions from module 6. Only the command names change.",
        "What is my address? On Windows, ipconfig. On Linux, **ip addr**. What is my gateway? **ip route**, and look for the line that starts with default.",
        "Can I reach it? **ping**, as before. On Linux it runs until you stop it with Ctrl+C, so add **-c 4** to send four and finish. How far does it get? **traceroute**, or **tracepath**.",
        "What does the name resolve to? **dig example.com**, which also shows which DNS server answered. Which DNS server am I using? **cat /etc/resolv.conf**.",
        "Two more are new, and they are the ones that make you useful on a server. **ss -tlnp** lists every port a program is listening on. **curl -I** fetches the headers of a web page, which tests a web server without a browser.",
        "This server is healthy. Run each command and read the output.",
        { visual: "linux-explore" },
        {
          real: "Older guides use ifconfig, route and netstat. They have not been maintained for years and many systems no longer install them, so on a new server they are often simply missing. Learn ip and ss, and recognise the old ones when you see them. If dig is missing on Debian or Ubuntu, install the bind9-dnsutils package.",
        },
      ],
      tricks: [
        "Short forms save typing: **ip a** for ip addr, **ip r** for ip route. Add **-br** for a brief table: ip -br a.",
        "Press the **up arrow** to bring back earlier commands, and **Tab** to complete names. Ctrl+C stops whatever is running.",
        "Not sure what a command does? **man ss** opens its manual, and **ss --help** gives the short version.",
        "Stuck in a ping that never ends? That is normal on Linux. Ctrl+C stops it and prints the summary.",
      ],
      check: {
        q: "Which Linux command shows the default gateway?",
        options: ["ip addr", "ip route", "ss -tlnp", "dig"],
        answer: 1,
        why: "ip route prints the routing table. The line beginning with default names the gateway.",
      },
    },
    {
      slug: "ports-and-services",
      title: "Is anything listening?",
      body: [
        "On a server, \"the website is down\" has two very different meanings. Either packets cannot reach the server, or they arrive and no program is there to answer. The second is not a network fault, and you can prove which it is in under a minute.",
        "A program that wants connections **listens** on a port. **ss -tlnp** shows every listening TCP port and the program behind it. If port 443 is not in that list, no amount of network repair will make the website work.",
        "Programs that run in the background are called **services**, and they are managed with **systemctl**. systemctl status nginx tells you whether the web server is running. start, stop and restart do what they say. **journalctl -u nginx** shows its log.",
        "Find out why this website is down, and fix it.",
        { visual: "linux-service" },
        "Look at the address a service listens on, too. **0.0.0.0:80** means it accepts connections on every network card. **127.0.0.1:80** means only from the machine itself. A service bound to 127.0.0.1 works in every test on the server and is unreachable for everyone else.",
        {
          real: "The quickest split between \"network\" and \"server\": run curl against localhost on the server itself. If that fails, the network is not involved. If it works there and not from outside, look at the firewall and the path.",
        },
      ],
      tricks: [
        "Remember **ss -tlnp** as: **t**cp, **l**istening, **n**umbers, **p**rogram. Use -u in place of -t for UDP.",
        "Changing things needs administrator rights: put **sudo** in front. Looking usually does not.",
        "A service that starts and dies again has a reason in its log: journalctl -u nginx -n 30 shows the last 30 lines.",
        "systemctl **enable** makes a service start at boot. A service that vanishes after every restart was started and never enabled.",
      ],
      check: {
        q: "ss -tlnp shows the web server listening on 127.0.0.1:80 only. What is the effect?",
        options: ["The site works for everyone", "The site works only from the server itself", "The site works only over HTTPS", "The server has no IP address"],
        answer: 1,
        why: "127.0.0.1 is the machine itself. The service must listen on 0.0.0.0 or on the server's real address to be reachable from other machines.",
      },
    },
    {
      slug: "dns-and-routes",
      title: "Names and routes on a server",
      body: [
        "Servers suffer the same three classic faults as PCs: no address, no gateway, no DNS. The difference is that nobody is sitting in front of a server to notice, so the first sign is a job that failed during the night.",
        "Work out which part is failing. Every answer can be read from the output.",
        { visual: "linux-dns" },
        "The test that settles DNS questions is **dig @1.1.1.1 example.com**. The @ sends the question to a server you name instead of the configured one. If that works and plain dig does not, the configured DNS server is the fault.",
        "Routes can be changed on the spot: **ip route add 10.9.0.0/16 via 10.0.2.254** adds one. Changes made this way last until the next restart. Permanent settings live in a configuration file, which on current Ubuntu is under /etc/netplan and on Red Hat systems is managed with the nmcli command.",
        {
          tip: "On many modern systems /etc/resolv.conf points at 127.0.0.53, a small local helper. The command resolvectl status then shows the real DNS servers behind it.",
        },
      ],
      tricks: [
        "**dig +short example.com** prints only the answer. Good for a quick check and for use in scripts.",
        "The DNS ladder on Linux is the same as on Windows: ping an address, ping a name, then dig at a different server to see who is at fault.",
        "Anything set with the ip command is gone after a restart. If a fix must survive, it has to go in the configuration file as well.",
        "Before you change a network setting over SSH, think about whether the change could cut your own connection. It is the classic way to lock yourself out of a server.",
      ],
      check: {
        q: "dig example.com times out, but dig @1.1.1.1 example.com answers. What have you learned?",
        options: ["The server has no internet access", "The DNS server this machine is configured to use is not answering", "example.com does not exist", "Port 53 is blocked everywhere"],
        answer: 1,
        why: "DNS works when you ask a different server, so the internet and port 53 are fine. The configured server is the problem.",
      },
    },
    {
      slug: "firewall-and-ssh",
      title: "The firewall on the machine, and SSH",
      body: [
        "A Linux server usually runs its own firewall, in addition to any firewall on the network. When a port is listening and still unreachable from outside, this is the next place to look.",
        "On Ubuntu the usual tool is **ufw**: sudo ufw status lists the rules, and sudo ufw allow 443/tcp opens a port. On Red Hat systems it is **firewalld**: sudo firewall-cmd --list-all, and --add-service=https to open one. Underneath, both drive the kernel's packet filter, which you may also meet directly as **nftables** or the older **iptables**.",
        "The rule is the same as on every firewall in this course: allow what is needed by name, and deny the rest.",
        "You reach servers with **SSH**: ssh admin@10.0.2.15. Passwords work, but **keys** are the standard. You generate a key pair with ssh-keygen, place the public half on the server, and keep the private half to yourself. Logging in then needs no password and cannot be guessed.",
        "Which command for which job? Test yourself.",
        { visual: "linux-match" },
        {
          real: "A complete check of \"why can I not reach this service\" on a Linux server has four steps, from the inside out: is the service running, is it listening on the right address, does the local firewall allow it, and does the network path allow it. Most people skip straight to the fourth.",
        },
      ],
      tricks: [
        "Inside out: **systemctl status**, then **ss -tlnp**, then the **firewall**, then the **network**. Stop at the first one that fails.",
        "Copy a file to a server with **scp file.txt admin@10.0.2.15:/tmp/**. It uses SSH, so if SSH works, scp works.",
        "Never share a private key, and never paste one into a chat or an email. The public half, the file ending in .pub, is the one you hand out.",
        "Add a firewall rule for SSH **before** you enable the firewall on a remote server. Otherwise you close the door you are standing in.",
      ],
      check: {
        q: "A service is running and listening on 0.0.0.0:8080, yet other machines cannot connect. What do you check next?",
        options: ["The DNS server", "The firewall on the server itself", "The service's log file for typing errors", "The server's hostname"],
        answer: 1,
        why: "Running and listening are proven. The next layer out is the machine's own firewall, and after that the network path.",
      },
    },
  ],
  quiz: [
    { q: "Which command shows a Linux machine's IP addresses?", options: ["ip addr", "ipconfig", "show ip interface brief", "dig"], answer: 0, why: "ip addr lists every interface and its addresses." },
    { q: "Which command lists the ports that programs are listening on?", options: ["ip route", "ss -tlnp", "ping -c 4", "cat /etc/resolv.conf"], answer: 1, why: "ss shows sockets. The options select TCP, listening, numeric output and the program name." },
    { q: "Which command tells you whether the nginx service is running?", options: ["systemctl status nginx", "dig nginx", "ip addr nginx", "curl nginx"], answer: 0, why: "systemctl manages services. status shows whether one is active and its recent log lines." },
    { q: "Where does a Linux machine keep the DNS server it uses?", options: ["/etc/resolv.conf", "/etc/hosts.allow", "/var/log/dns", "/home/dns"], answer: 0, why: "resolv.conf holds the nameserver lines, or points at a local helper that knows them." },
    { q: "curl to localhost works on the server, but the site cannot be reached from other machines. Where do you look?", options: ["At the web server software", "At the listening address, the local firewall and the network path", "At DNS on the server", "At the server's disk space"], answer: 1, why: "The service itself works. Something between it and the outside is in the way." },
    { q: "What does 'connection refused' from curl mean?", options: ["The packet was dropped by a firewall", "The machine answered, and nothing is listening on that port", "DNS failed", "The certificate is invalid"], answer: 1, why: "Refused is the reset from module 13: the machine is there and the port is closed." },
    { q: "Why are SSH keys preferred to passwords?", options: ["They are shorter", "They cannot be guessed, and the private half never leaves your machine", "They work without a network", "They do not need a user name"], answer: 1, why: "A key pair is far too long to guess, and only the public half is stored on the server." },
    { q: "You added a route with the ip command and it was gone after a restart. Why?", options: ["The route was wrong", "Changes made with ip are temporary unless they are also written to the configuration file", "Linux deletes routes every night", "The gateway rejected it"], answer: 1, why: "Commands change the running state only. Permanent settings live in configuration files." },
  ],
  tips: [
    "ip addr, ip route, ping -c 4, traceroute, dig, ss -tlnp, curl -I. Seven commands cover most server network tickets.",
    "Inside out: is the service running, is it listening on the right address, does the local firewall allow it, does the network allow it.",
    "curl against localhost on the server separates server faults from network faults in one step.",
    "Use dig @1.1.1.1 to find out whether DNS itself is broken or only the configured server.",
    "Practise on a free virtual machine: install Ubuntu Server in VirtualBox, break its DNS setting on purpose, and repair it.",
  ],
};
