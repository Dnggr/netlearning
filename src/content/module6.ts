import type { Module } from "./types";

export const module6: Module = {
  slug: "troubleshooting",
  title: "Troubleshooting",
  summary: "Real support tickets, solved with ping, traceroute and ipconfig.",
  lessons: [
    {
      slug: "the-method",
      title: "A method that always works",
      body: [
        "Most people fix network problems by guessing: restart things, swap cables, hope. It sometimes works, and it teaches you nothing. A method is faster, and it works on problems you have never seen before.",
        "The idea comes from module 2. Every layer depends on the ones below it, so you test from close to far. Each test that passes proves a part of the network is fine. The first test that fails tells you where to look.",
        { visual: "fault-ladder" },
        "Before you test anything, ask two questions. **What changed?** Problems rarely appear from nowhere. **Who else is affected?** One person means their PC or their cable. Everybody means something shared: the switch, the router or the provider.",
        {
          tip: "Change one thing at a time and test after each change. If you change three things and it starts working, you do not know which one fixed it, or whether the other two broke something else.",
        },
      ],
      check: {
        q: "Ping to your default gateway works. Ping to 8.8.8.8 fails. Where do you look?",
        options: [
          "At your own PC's cable",
          "At the router's internet connection or the provider",
          "At the DNS settings",
          "At the web browser",
        ],
        answer: 1,
        why: "Reaching the gateway proves your PC and the local network. The fault is further out: the router's link to the internet.",
      },
    },
    {
      slug: "the-tools",
      title: "Four commands",
      body: [
        "Four commands answer most questions. They are built into every computer. The names here are the Windows ones.",
        "**ipconfig** shows the PC's own settings: IP address, mask, gateway and DNS server. Always start here. On macOS and Linux the command is ifconfig or ip addr.",
        "**ping** sends a small message and waits for a reply. It tells you whether a device is reachable and how long the round trip takes.",
        "**tracert** shows every router on the way to a destination, so you can see how far a packet gets. On macOS and Linux it is traceroute.",
        "**nslookup** asks DNS for the address of a name, without involving anything else.",
        "This PC is on a healthy network. Run each command and get used to what normal looks like.",
        { visual: "terminal" },
        {
          tip: "Some devices are set not to answer ping, so a failed ping to one address is not proof on its own. Compare it with a ping to something you know answers, such as your gateway.",
        },
      ],
      check: {
        q: "Which command shows the PC's own IP address, gateway and DNS server?",
        options: ["ping", "tracert", "ipconfig", "nslookup"],
        answer: 2,
        why: "ipconfig prints the PC's network settings. The other three test things beyond the PC.",
      },
    },
    {
      slug: "ticket-connected-no-internet",
      title: "Ticket: connected, but nothing loads",
      body: [
        "Your first ticket. Use the commands to find out what works and what does not, then choose the cause. Do not guess: every answer can be proved from the output.",
        { visual: "ticket-dns" },
        "This is one of the most common tickets there is. To the user it looks as if the whole internet is gone, because every app starts by looking up a name.",
        {
          real: "The quick fix is to set a public DNS server such as 8.8.8.8 or 1.1.1.1 on the PC. The proper fix is to find out why the office DNS server stopped answering, because everyone else is about to call you too.",
        },
      ],
      check: {
        q: "Which pair of results proves a DNS problem?",
        options: [
          "Ping to the gateway fails, ping to 8.8.8.8 fails",
          "Ping to 8.8.8.8 works, ping to a name cannot find the host",
          "ipconfig shows no address",
          "tracert stops at the first hop",
        ],
        answer: 1,
        why: "An address is reachable, so the connection is fine. Only the step from name to address is failing.",
      },
    },
    {
      slug: "ticket-nothing-works",
      title: "Ticket: nothing works at all",
      body: [
        "This one looks worse. Start with the PC's own settings and read them carefully.",
        { visual: "ticket-dhcp" },
        "When the address is wrong, every other test fails too, and none of those failures tell you anything new. That is why ipconfig comes first.",
        {
          real: "On Windows, ipconfig /release followed by ipconfig /renew makes the PC ask the DHCP server again. If that brings back a 169.254 address, the PC is not the problem. Go and look at the DHCP server.",
        },
      ],
      check: {
        q: "A PC has an address starting with 169.254. What should you check next?",
        options: [
          "The website's server",
          "The DNS records",
          "Whether the DHCP server is running and has addresses left",
          "The PC's web browser",
        ],
        answer: 2,
        why: "A 169.254 address means no DHCP server answered. Find out why: the server, its address pool, or the path to it.",
      },
    },
    {
      slug: "ticket-only-me",
      title: "Ticket: only one person is affected",
      body: [
        "The last ticket has a useful clue in it before you run anything. Read what the user says and the office notes.",
        { visual: "ticket-gateway" },
        "\"Everyone else is fine\" rules out the router, the provider and the DNS server in one sentence. \"I can print\" proves the PC's cable, switch port and IP address. What is left is how this one PC gets out of its own network.",
        {
          real: "Settings typed in by hand are a classic source of this kind of fault. One wrong digit in the gateway, and the PC works perfectly inside the office and not at all outside it. Use DHCP wherever you can.",
        },
      ],
      check: {
        q: "A PC reaches devices in its own network but nothing outside it. Which setting do you check first?",
        options: ["The default gateway", "The MAC address", "The Wi-Fi channel", "The screen resolution"],
        answer: 0,
        why: "Local traffic does not use the gateway, traffic to other networks does. Local works and remote fails points straight at the gateway setting.",
      },
    },
  ],
  quiz: [
    {
      q: "What is the best first step when someone reports a network problem?",
      options: [
        "Restart the router",
        "Replace the cable",
        "Ask what changed and who else is affected",
        "Reinstall the browser",
      ],
      answer: 2,
      why: "Those two questions narrow the search before you touch anything.",
    },
    {
      q: "Nobody in the office can reach the internet, but everyone can still print. Where is the fault most likely?",
      options: [
        "In one person's PC",
        "In something shared on the way out: the router or the provider",
        "In the printer",
        "In every PC's network card",
      ],
      answer: 1,
      why: "Everyone is affected, so it is shared equipment. Printing works, so the local network is fine. That leaves the way out.",
    },
    {
      q: "What does a successful ping to 127.0.0.1 prove?",
      options: [
        "The internet works",
        "The router is answering and passing on packets",
        "The PC's own network software works",
        "DNS works",
      ],
      answer: 2,
      why: "127.0.0.1 is the PC itself. The ping never leaves the machine.",
    },
    {
      q: "Which command shows how far along the path a packet gets?",
      options: ["ipconfig", "tracert", "nslookup", "arp -a"],
      answer: 1,
      why: "tracert lists each router on the way and shows where the replies stop.",
    },
    {
      q: "nslookup example.com times out, but ping 8.8.8.8 works. What do you change?",
      options: ["The network cable", "The default gateway", "The DNS server setting", "The subnet mask"],
      answer: 2,
      why: "The connection works and the name lookup does not, so point the PC at a DNS server that answers.",
    },
    {
      q: "ipconfig shows 169.254.80.3 and no default gateway. What is the cause?",
      options: [
        "DNS is down",
        "The PC got no answer from DHCP",
        "The website is down",
        "The firewall blocked the PC from the internet",
      ],
      answer: 1,
      why: "The PC gave itself a 169.254 address because no DHCP server replied.",
    },
    {
      q: "A PC can ping its neighbours but not its default gateway, and nobody else has a problem. What is the most likely cause?",
      options: [
        "The provider has an outage in that part of town",
        "The gateway address on this PC is wrong",
        "The DNS server is down",
        "The neighbours' PCs are broken",
      ],
      answer: 1,
      why: "The local network works and the fault is on one PC only. Compare its gateway setting with a PC that works.",
    },
    {
      q: "You changed three settings at once and the problem went away. What is wrong with that?",
      options: [
        "Nothing, it works now",
        "You do not know which change fixed it, or whether the others caused new problems",
        "Settings can only be changed once a day",
        "The changes will undo themselves",
      ],
      answer: 1,
      why: "Change one thing, test, and then move on. Otherwise you cannot explain the fix or repeat it.",
    },
  ],
  tips: [
    "Ask first: what changed, and who else is affected?",
    "The ladder: ping yourself, your gateway, an internet address, then a name. The first failure is where to look.",
    "Run ipconfig before anything else. A wrong address makes every other test fail for a boring reason.",
    "169.254.x.x means DHCP failed. Local works and remote fails means the gateway. Addresses work and names fail means DNS.",
    "Change one thing at a time, and write down what you did.",
    "When it is fixed, find out why it broke. Otherwise you will meet the same ticket again next week.",
  ],
};
