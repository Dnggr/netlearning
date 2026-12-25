import type { Module } from "./types";

export const module8: Module = {
  slug: "configuring-devices",
  title: "Configuring devices",
  summary: "Type real commands: set up a switch, create VLANs and trunks, configure a router, hand out addresses and lock the devices down.",
  lessons: [
    {
      slug: "cli-basics",
      title: "The command line",
      body: [
        "Business switches and routers are configured by typing commands. This module uses the command style of Cisco IOS, because it is the one the CCNA exam uses and most other makers follow a similar pattern.",
        "The command line has **modes**, and the prompt tells you which one you are in. **Switch>** is user mode, where you can only look at a little. **Switch#** is privileged mode, where you can see everything. **Switch(config)#** is global configuration mode, where you change things. Deeper modes, such as **(config-if)#**, change one interface.",
        "You move down with enable, configure terminal and interface, and back up with exit. The command end jumps straight back to privileged mode.",
        "Changes take effect at once, but they live in the **running configuration**, which is lost at a restart. Saving copies it to the **startup configuration**.",
        "Set up a new switch. If you get stuck, the button shows the command.",
        { visual: "ios-basics" },
        {
          tip: "Three habits save time. Type ? to see what is possible at any point. Press Tab to complete a word. And shorten commands: conf t for configure terminal, int for interface, sh for show.",
        },
        {
          real: "Forgetting to save is the classic first mistake. Everything works for weeks, a power cut restarts the switch, and it comes back with none of your changes.",
        },
      ],
      check: {
        q: "The prompt reads SW1(config)#. Which mode are you in?",
        options: ["User mode", "Privileged mode", "Global configuration mode", "Interface configuration mode"],
        answer: 2,
        why: "(config) means global configuration mode. A plain > is user mode, # alone is privileged mode, and (config-if) is interface mode.",
      },
    },
    {
      slug: "switch-vlans",
      title: "Configuring VLANs on a switch",
      body: [
        "You met VLANs in module 4. Setting one up takes two actions: **create the VLAN**, then **put ports in it**.",
        "A port that leads to one end device is an **access port**, and it belongs to exactly one VLAN. Out of the box, every port is an access port in VLAN 1.",
        "Create two VLANs and move a port into one of them.",
        { visual: "ios-vlans" },
        "Always finish with a show command. **show vlan brief** lists every VLAN and the ports in it, and it is the first thing to look at when a device ends up in the wrong network.",
        {
          tip: "To configure many ports in one go, use a range: interface range fa0/1 - 12. Everything you type afterwards applies to all twelve.",
        },
        {
          real: "Leave VLAN 1 unused for real traffic. Every switch port starts in it, so a forgotten or newly added port quietly joins whatever is running there.",
        },
      ],
      check: {
        q: "Which command puts the current port into VLAN 10?",
        options: ["vlan 10", "switchport access vlan 10", "switchport mode trunk", "ip address vlan 10"],
        answer: 1,
        why: "vlan 10 creates the VLAN. switchport access vlan 10, typed inside the interface, assigns the port to it.",
      },
    },
    {
      slug: "trunks-and-inter-vlan",
      title: "Trunks and routing between VLANs",
      body: [
        "VLANs keep groups apart, which is the point. But Sales still needs to reach the server in IT. Two things make that possible.",
        "First, a **trunk**: a link that carries several VLANs at once, with each frame tagged with its VLAN number (802.1Q). Trunks run between switches, and from a switch to a router.",
        { visual: "ios-trunk" },
        "Second, a **router** to move packets between the VLANs. The simplest method uses one router port, split into **sub-interfaces**, one for each VLAN. Each sub-interface gets the gateway address for its VLAN. Because everything travels over one cable, this is called **router-on-a-stick**.",
        { visual: "ios-stick" },
        "In larger networks the router is replaced by a **layer 3 switch** in the distribution layer. The idea is the same, with a virtual interface per VLAN (interface vlan 10) holding the gateway address. It is much faster, because the traffic never leaves the switch.",
        {
          real: "The most common inter-VLAN fault is a trunk that does not allow one of the VLANs. Everything is configured correctly on both devices, and the frames are thrown away in between. Check show interfaces trunk first.",
        },
      ],
      check: {
        q: "On a router-on-a-stick, what does the command encapsulation dot1q 20 do on a sub-interface?",
        options: [
          "Creates VLAN 20 on the switch",
          "Tells the sub-interface to handle frames tagged for VLAN 20",
          "Sets the port speed to 20 Mbps",
          "Gives the port an IP address",
        ],
        answer: 1,
        why: "dot1q is the 802.1Q tag. The number tells the sub-interface which VLAN's frames belong to it.",
      },
    },
    {
      slug: "router-setup",
      title: "Configuring a router",
      body: [
        "A router out of the box does nothing. Its ports are switched off and have no addresses. Getting it working takes three steps.",
        "**Give each port an address** in the network it connects to. The router knows these networks at once: they appear in its routing table marked C, for connected.",
        "**Switch each port on** with no shutdown. Switch ports are on by default and router ports are off, which catches everyone out once.",
        "**Add routes** for networks that are not directly connected. A default route sends everything unknown to the provider.",
        { visual: "ios-router" },
        "In the routing table, **C** is a connected network, **S** is a static route you typed, and **S*** is the default route. A route learned through OSPF shows as **O**.",
        {
          tip: "show ip interface brief is the fastest health check on a router. It lists every port with its address and whether it is up. If a port shows administratively down, you forgot no shutdown.",
        },
      ],
      check: {
        q: "You gave a router port an address, but it still shows administratively down. What is missing?",
        options: ["A default route", "The no shutdown command", "A VLAN", "A hostname"],
        answer: 1,
        why: "Router ports are off by default. Administratively down means it was switched off by configuration, and no shutdown turns it on.",
      },
    },
    {
      slug: "servers-and-dhcp",
      title: "Servers and handing out addresses",
      body: [
        "A **server** is any computer that provides a service to others: files, a website, email, DNS, DHCP. From the network's point of view, setting one up always involves the same decisions.",
        "**A fixed address.** Clients have to find it every day, so a server never gets a changing address. Type the address in by hand, or reserve one for it in DHCP.",
        "**A name.** People should not type numbers, so add a DNS record that points a name at the server's address.",
        "**The right place.** Internal servers go in their own server VLAN, connected close to the core. Servers the public can reach go in the DMZ.",
        "**Open ports.** Allow only the ports the service needs: 443 for a web server, 53 for DNS. Close the rest.",
        "In a small network the router itself often acts as the DHCP server. Configure a pool for the Sales VLAN.",
        { visual: "ios-dhcp" },
        "When the DHCP server is in a different VLAN from the clients, their broadcasts cannot reach it. The command **ip helper-address**, typed on the clients' gateway interface, forwards the requests to the server.",
        {
          real: "Always exclude the addresses you have given out by hand before creating a pool. Otherwise DHCP will sooner or later hand a laptop the same address as the printer, and both will drop in and out.",
        },
      ],
      check: {
        q: "Why do you exclude a range of addresses before creating a DHCP pool?",
        options: [
          "To make the pool faster",
          "So that DHCP never hands out addresses already given to servers, printers and the gateway",
          "Because routers cannot count above 20",
          "To hide those addresses from the internet",
        ],
        answer: 1,
        why: "Devices with fixed addresses do not ask DHCP, so the server does not know those addresses are taken unless you tell it.",
      },
    },
    {
      slug: "securing-devices",
      title: "Locking devices down",
      body: [
        "A switch with no password in an open cupboard is an open door to the whole network. A few commands close it.",
        "**Passwords.** enable secret protects privileged mode with an encrypted password. Never use the older enable password, which is stored in readable form.",
        "**SSH, not Telnet.** Both let you manage a device remotely, but Telnet sends everything, your password included, as readable text.",
        "**Unused ports off.** A dead wall socket cannot be used by a visitor.",
        { visual: "ios-secure" },
        "**Port security** goes one step further on the ports that are in use. It limits which devices may connect, by MAC address, and can shut the port when a stranger appears. Inside an interface: switchport port-security, then switchport port-security maximum 1, then switchport port-security violation shutdown.",
        "And keep a **backup** of every configuration somewhere other than on the device itself.",
        {
          real: "A port that port security has shut shows as err-disabled and stays that way after the stranger is unplugged. To bring it back, enter the interface, type shutdown, then no shutdown.",
        },
      ],
      check: {
        q: "Why is SSH preferred over Telnet for managing a switch?",
        options: ["SSH is faster", "SSH encrypts the session, and Telnet sends passwords as readable text", "Telnet needs a special cable", "SSH works without an IP address"],
        answer: 1,
        why: "Anyone who can capture the traffic can read a Telnet password. SSH encrypts everything.",
      },
    },
  ],
  quiz: [
    {
      q: "Which command takes you from Switch> to Switch#?",
      options: ["configure terminal", "enable", "login", "interface"],
      answer: 1,
      why: "enable moves from user mode to privileged mode. configure terminal then takes you into configuration mode.",
    },
    {
      q: "Which command saves your changes so that they survive a restart?",
      options: ["save all", "copy running-config startup-config", "show running-config", "end"],
      answer: 1,
      why: "The running configuration is lost at a restart. Copying it to the startup configuration keeps it.",
    },
    {
      q: "What is an access port?",
      options: ["A port that carries many VLANs between two switches", "A port for one end device, in a single VLAN", "The port used for remote management", "A port that is switched off"],
      answer: 1,
      why: "Access ports connect end devices and belong to one VLAN. Ports that carry many VLANs are trunks.",
    },
    {
      q: "Which command makes a port carry several VLANs to another switch?",
      options: ["switchport mode access", "switchport mode trunk", "vlan 10,20", "no shutdown"],
      answer: 1,
      why: "A trunk carries frames from many VLANs, each with an 802.1Q tag.",
    },
    {
      q: "In router-on-a-stick, what gets an IP address for each VLAN?",
      options: ["Each access port", "A sub-interface on the router", "The trunk port on the switch", "Each PC's switch port"],
      answer: 1,
      why: "One sub-interface per VLAN holds that VLAN's gateway address.",
    },
    {
      q: "What does S* mean in the output of show ip route?",
      options: ["A switched network", "A static default route", "A shut interface", "A secure route"],
      answer: 1,
      why: "S is a static route, and the star marks it as the default route, the gateway of last resort.",
    },
    {
      q: "Clients in VLAN 30 cannot get addresses from a DHCP server in VLAN 99. Which command solves it?",
      options: ["ip helper-address on the VLAN 30 gateway", "switchport mode trunk on the PCs' ports", "no shutdown on the server", "enable secret on the router"],
      answer: 0,
      why: "DHCP requests are broadcasts and stop at the router. The helper address forwards them to the server.",
    },
    {
      q: "A port shows err-disabled after an unknown laptop was plugged in. What caused it?",
      options: ["A broken cable", "Port security shut the port", "The VLAN was deleted", "The laptop asked for an address in another VLAN"],
      answer: 1,
      why: "Port security saw a MAC address it did not expect and disabled the port.",
    },
  ],
  tips: [
    "Read the prompt before you type. > is user mode, # is privileged, (config)# changes the device, (config-if)# changes one port.",
    "Use ? and Tab constantly. Nobody remembers every command, and the device will tell you what it accepts.",
    "After every change, run a show command to confirm it, then save with copy running-config startup-config.",
    "The four show commands to know by heart: show ip interface brief, show vlan brief, show interfaces trunk, show ip route.",
    "Router ports are off until you type no shutdown. Switch ports are on from the start.",
    "For real practice, build the same things in Cisco Packet Tracer. It is free: make an account at netacad.com and download it from there, then sign in with the same account when you first open it. The simulator here teaches the commands, and Packet Tracer lets you make your own mistakes.",
  ],
};
