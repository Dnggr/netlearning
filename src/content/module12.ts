import type { Module } from "./types";

export const module12: Module = {
  slug: "cli-troubleshooting",
  title: "Troubleshooting at the command line",
  summary: "Broken networks and a command line. Nobody tells you what to type: read the output, find the cause, and fix it.",
  lessons: [
    {
      slug: "reading-show-output",
      title: "Reading show commands",
      body: [
        "In module 8 the simulator told you what to type. On the job nobody does. You get a ticket, a command line, and whatever the device is willing to tell you.",
        "Troubleshooting on a real device is mostly reading. A handful of **show** commands answer nearly every question, and each one answers a different question.",
        "**show interfaces status** on a switch: is each port up, in which VLAN, at what speed? **show ip interface brief** on a router: does each port have an address, and is it up?",
        "**show vlan brief**: which ports belong to which VLAN? **show interfaces trunk**: which VLANs cross each trunk? **show mac address-table**: which device has the switch seen on which port?",
        "**show ip route**: where will the router send a packet? **show access-lists**: what is being filtered, and how often has each line matched? **show running-config**: what did somebody actually type?",
        "This switch is healthy. Run each command and study what normal looks like. You cannot spot a fault until you know what the output should be.",
        { visual: "cli-healthy" },
        "A status line has two halves. **up/up** is working. **down/down** means nothing is plugged in or the other end is off. **administratively down** means someone typed shutdown. **up/down** means the cable is fine and the two ends disagree about something.",
        {
          real: "Experienced engineers take a copy of the important show commands while everything works. When something breaks, they compare. The difference between the two outputs is usually the fault.",
        },
      ],
      tricks: [
        "Work in layers with matching commands: **show interfaces status** for layer 1, **show vlan brief** and **show interfaces trunk** for layer 2, **show ip route** for layer 3, **show access-lists** for layer 4.",
        "Filter long output: **show running-config | include ip route** prints only matching lines, and **| section interface** prints whole blocks.",
        "From configuration mode, put **do** in front of a show command to run it without leaving: do show vlan brief.",
        "Read every line of a show output, including the boring ones. Faults hide in the line you skipped because it looked normal.",
      ],
      check: {
        q: "A router interface shows 'administratively down'. What does that tell you?",
        options: ["The cable is broken", "Someone shut the interface down in the configuration", "The other end is switched off", "The IP address is wrong"],
        answer: 1,
        why: "Administratively down always means the shutdown command is on the interface. A cable or far-end problem shows as down/down.",
      },
    },
    {
      slug: "switch-tickets",
      title: "Three tickets on a switch",
      body: [
        "Three real tickets, each with a different cause. For each one: read the ticket, decide what it rules out, look around with show commands, and only then change something.",
        "Nothing tells you which commands repair the fault. If you are stuck, ask for a hint. The first hint only points you in a direction.",
        "**Ticket 1.** Think about what decides which address range a PC lands in.",
        { visual: "cli-wrong-vlan" },
        "**Ticket 2.** One VLAN fails, and only on the far side of a link. What does that rule out?",
        { visual: "cli-trunk" },
        "**Ticket 3.** The story in the ticket already contains the cause. The output will confirm it.",
        { visual: "cli-errdisabled" },
        "In all three, the fix was two or three commands. Finding where to type them was the work. That ratio is normal.",
        {
          real: "After every fix, run the same show command that revealed the fault and check that the output has changed. \"I typed the fix\" and \"I confirmed the fix\" are different things, and tickets get reopened over the gap between them.",
        },
      ],
      tricks: [
        "On a trunk, **switchport trunk allowed vlan add 30** adds a VLAN. Leave out the word add and you replace the entire list, cutting off every other VLAN on that link.",
        "An **err-disabled** port stays down until you type shutdown and then no shutdown on it. First remove whatever caused it, or it goes straight back.",
        "A wrong address range on a PC is almost never a DHCP problem. The PC is asking in the wrong VLAN, so look at the port.",
        "When one VLAN fails across a link and others work, the cable is proven good. Go straight to the trunk.",
      ],
      check: {
        q: "You type 'switchport trunk allowed vlan 30' on a trunk that carried VLANs 10 and 20. What happens?",
        options: ["VLAN 30 is added to the list", "Only VLAN 30 is allowed now, and VLANs 10 and 20 are cut off", "Nothing, the command is rejected", "The port becomes an access port"],
        answer: 1,
        why: "Without the word add, the command replaces the whole allowed list. This single missing word causes real outages.",
      },
    },
    {
      slug: "router-tickets",
      title: "Two tickets on a router",
      body: [
        "Router faults have a different signature. The local network works and something further away does not.",
        "**Ticket 1.** Everyone is affected and local things still work. Start with the state of the router's own ports.",
        { visual: "cli-shutdown" },
        "Notice what happened to the routing table. While the port was down, the default route vanished from it, although it was still in the configuration. A router only installs a route whose next hop it can reach.",
        "**Ticket 2.** Someone says the route is in. Do not take their word for it. Read the table.",
        { visual: "cli-route" },
        "A mistyped static route produces no error message. The router accepts any network you give it. The only protection is to read the table back, one line at a time, against what you intended.",
        {
          real: "\"It is configured\" and \"it is in the routing table\" are two separate facts. show running-config tells you what was typed. show ip route tells you what the router is actually using.",
        },
      ],
      tricks: [
        "First command on any router ticket: **show ip interface brief**. It takes two seconds and rules out a whole layer.",
        "In show ip route, check the line **Gateway of last resort**. If it says 'not set', there is no default route and nothing reaches the internet.",
        "To remove a wrong route, type the same command with **no** in front: no ip route 192.168.5.0 255.255.255.0 10.0.0.2.",
        "Ping the next hop address before you blame a route. If the next hop does not answer, the route is not the problem.",
      ],
      check: {
        q: "A static route is in the running configuration but does not appear in show ip route. What is the most likely reason?",
        options: ["The router needs a restart", "Its next hop is not reachable, for example because the interface towards it is down", "Static routes are never shown in the table", "The route was typed in the wrong mode"],
        answer: 1,
        why: "A router only installs a static route when it can reach the next hop. Fix the interface and the route appears by itself.",
      },
    },
    {
      slug: "the-acl-ticket",
      title: "A ticket where ping lies",
      body: [
        "The last ticket is the kind that fools people, because the first test passes.",
        { visual: "cli-acl" },
        "Ping uses a protocol called ICMP. A web page uses TCP on port 443. A filter can pass one and block the other, so a successful ping proves the route and nothing more.",
        "The match counters in show access-lists are the best evidence you will get. A deny line whose counter climbs each time the user tries is the line that is blocking them.",
        "When you finish any ticket, write four lines: **effect, cause, solution, prevention**. For this one: the intranet site would not open; an ACL line denied port 443 to the server; the line was removed; ACL changes now need a second person to review them.",
        {
          real: "Being able to say \"the network path is proven, here is the access-list line that is dropping it\" or \"the network is clean, here is the evidence, this is on the server\" is what makes a junior engineer useful. Half of all network tickets are not network faults.",
        },
      ],
      tricks: [
        "**Ping works, application fails**: stop looking at routing. Look at access lists, firewalls and whether the service is running.",
        "Run show access-lists, ask the user to try again, run it again. The line whose counter went up is the one their traffic hit.",
        "Remove one bad line with **no** and its sequence number, inside ip access-list extended. Do not delete the whole list while it is applied to an interface.",
        "Test a specific port from a router with **telnet 10.0.0.5 443**. If it connects, the port is open along the whole path.",
      ],
      check: {
        q: "Ping to a server succeeds, but its website will not load. What has the ping proved?",
        options: ["That the web server software is running", "That packets can travel to the server and back", "That port 443 is open", "That DNS is working"],
        answer: 1,
        why: "Ping proves the path in both directions and nothing about any port or service on the server.",
      },
    },
  ],
  quiz: [
    { q: "Which command shows which VLAN each switch port is in?", options: ["show ip route", "show vlan brief", "show access-lists", "show ip interface brief"], answer: 1, why: "show vlan brief lists every VLAN with the access ports that belong to it." },
    { q: "Which command shows which VLANs are allowed over the link to another switch?", options: ["show interfaces trunk", "show mac address-table", "show vlan brief", "show port-security"], answer: 0, why: "show interfaces trunk lists each trunk with its allowed VLANs." },
    { q: "A port shows err-disabled. How do you bring it back?", options: ["Restart the switch", "Type shutdown and then no shutdown on the interface", "Delete the VLAN", "Replace the cable"], answer: 1, why: "After removing the cause, bounce the port. It does not recover by itself unless automatic recovery has been configured." },
    { q: "What does 'Gateway of last resort is not set' mean?", options: ["The router has no default route", "The router has no IP address on any of its interfaces", "The trunk is down", "DHCP has failed"], answer: 0, why: "Without a default route the router drops packets for any network it does not specifically know." },
    { q: "What is the safe way to add VLAN 40 to an existing trunk?", options: ["switchport trunk allowed vlan 40", "switchport trunk allowed vlan add 40", "switchport access vlan 40", "vlan 40 trunk"], answer: 1, why: "The word add keeps the existing list. Without it the list is replaced." },
    { q: "Which evidence best shows that an ACL line is blocking a user?", options: ["The line exists in the configuration", "Its match counter goes up each time the user tries", "The interface is up", "The user says so"], answer: 1, why: "A rising counter ties that exact line to that traffic." },
    { q: "A static route was typed with one wrong digit in the network. What does the router do?", options: ["Shows an error", "Accepts it without complaint", "Corrects it to the nearest network it knows", "Shuts the interface"], answer: 1, why: "Any valid network is accepted. Only reading the routing table back reveals the mistake." },
    { q: "What should you do straight after applying a fix?", options: ["Close the ticket", "Repeat the test or show command that revealed the fault", "Restart the device", "Save and log out"], answer: 1, why: "Confirm that the output has changed and that the user's original problem is gone. Then save and write it up." },
  ],
  tips: [
    "Read the ticket for scope before you type anything: one port, one VLAN, one site or everybody.",
    "show ip interface brief, show vlan brief, show interfaces trunk, show ip route, show access-lists. Know what question each one answers.",
    "Look first, change second. A change made on a guess adds a second fault to the first.",
    "After the fix, rerun the command that showed the fault, then save the configuration.",
    "Practise the same tickets in Packet Tracer: build a working network, ask a friend to break one thing, and find it.",
  ],
};
