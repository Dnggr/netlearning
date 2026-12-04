import type { Module } from "./types";

export const module1: Module = {
  slug: "how-networks-work",
  title: "How networks work",
  summary: "Devices, cables, shapes and sizes of networks, and how a message gets from you to a server.",
  lessons: [
    {
      slug: "what-is-a-network",
      title: "What is a network?",
      body: [
        "A **network** is two or more devices connected so they can share data. Your phone on Wi-Fi, a card reader in a shop, a game console downloading an update: all of them are on a network.",
        "Data does not travel as one big lump. It is cut into small pieces called **packets**. Each packet carries a label that says where it came from and where it is going, like the addresses on an envelope.",
        { visual: "packet-journey" },
        "Every stop along the way has one job: read the label and pass the packet one step closer. No single device knows the whole route. That is why the same idea works for two computers in a room and for the whole internet.",
        {
          real: "When a video call freezes for a moment, some packets arrived late or got lost. The app either waits for them or skips them, and you see that as a stutter.",
        },
      ],
      check: {
        q: "Besides the data itself, what does every packet carry?",
        options: [
          "A map of the full route it will take",
          "The address it came from and the address it is going to",
          "The Wi-Fi password",
          "Nothing, the cable knows where to send it",
        ],
        answer: 1,
        why: "A packet carries a source and a destination address. Each device on the way reads the destination and decides only the next step.",
      },
    },
    {
      slug: "devices",
      title: "The devices",
      body: [
        "Devices on a network fall into two groups. **End devices** are the ones people use or that provide a service: PCs, phones, printers, servers. **Network devices** sit in between and move the data along.",
        "The two classic boxes for connecting devices in one room are the **hub** and the **switch**. They look the same from outside. Send a message from A and compare what each one does with it.",
        { visual: "hub-vs-switch" },
        "A hub is a repeater: whatever comes in one port goes out of all the others. A switch learns which device is on which port and sends each message only where it needs to go. Hubs are obsolete, but knowing why helps you understand what a switch is doing for you.",
        "A **router** connects different networks to each other, for example your home network to your internet provider. A **wireless access point** lets devices join the network by radio instead of a cable. A **modem** converts between your provider's line (fibre, cable TV, phone line) and ordinary Ethernet.",
        {
          real: "The box your internet provider gave you is usually four devices in one case: a modem, a router, a small switch (the ports on the back) and a wireless access point.",
        },
      ],
      check: {
        q: "A switch has learned where every PC is. It receives a message for PC C. Where does it send it?",
        options: [
          "Out of every port, so C is sure to get it",
          "Only out of the port where C is connected",
          "Back to the sender to confirm first",
          "To the router, which then finds C",
        ],
        answer: 1,
        why: "A switch keeps a table of which device is on which port and forwards only to that port. Sending to every port is what a hub does.",
      },
    },
    {
      slug: "cables",
      title: "Cables and wireless",
      body: [
        "Data needs something to travel through. There are three common choices.",
        "**Copper twisted pair** is the ordinary network cable. Inside are eight wires twisted into four pairs. The twists cancel out electrical interference. One cable run should be no longer than 100 metres.",
        "**Fibre optic** cable carries light through a thin strand of glass. It reaches many kilometres and ignores electrical interference, so it links buildings, cities and continents.",
        "**Wireless** uses radio waves. It is convenient, but everyone nearby shares the same air, and walls weaken the signal.",
        "The eight copper wires go into the plug in a fixed order. The most common standard is called **T568B**. Try wiring a plug yourself.",
        { visual: "cable-builder" },
        {
          tip: "Use the same order on both ends. That makes a straight-through cable, which is what you need almost everywhere today. Modern ports detect what is on the other end and adapt, so crossover cables are rarely needed.",
        },
        {
          real: "\"Connected, but slow\" is often a damaged cable. Gigabit Ethernet needs all four pairs. With one pair broken the link can fall back to 100 Mbps, which needs only two.",
        },
      ],
      check: {
        q: "What is the longest recommended run for a copper Ethernet cable?",
        options: ["10 metres", "50 metres", "100 metres", "1 kilometre"],
        answer: 2,
        why: "Twisted-pair Ethernet is specified for runs of up to 100 metres. Beyond that the signal becomes too weak, so you add a switch in between or use fibre.",
      },
    },
    {
      slug: "topologies",
      title: "Topologies",
      body: [
        "A **topology** is the shape of a network: which device is connected to which. The shape decides what happens when something breaks.",
        "Pick a shape below, then cut cables or switch off devices and watch who you can still reach.",
        { visual: "topology-breaker" },
        "Almost every local network today is a **star**: each device has its own cable to a central switch. It is cheap and a broken cable affects only one device, but the switch in the middle is a single point of failure.",
        "A **mesh** has many paths between devices, so it survives failures. It also needs far more cables, so it is used where staying online matters most, such as between the routers of the internet.",
        {
          real: "Offices usually combine the two: a star from each desk to a switch, and extra links between the important switches so that one failed cable does not take a whole floor offline.",
        },
      ],
      check: {
        q: "In a star network, which single failure disconnects everyone?",
        options: ["Any one cable", "Any one PC", "The central switch", "Nothing, a star has no weak point"],
        answer: 2,
        why: "Every device depends on the central switch. A broken cable or PC only affects that one device.",
      },
    },
    {
      slug: "lan-wan",
      title: "LAN, WAN and the internet",
      body: [
        "Networks are also described by how much ground they cover.",
        "A **LAN** (local area network) covers one place such as a home, an office or a school. You own the equipment and it is fast.",
        "A **WAN** (wide area network) connects LANs that are far apart. You normally rent it from a provider, because you cannot run your own cable across a city.",
        "The **internet** is the biggest WAN: thousands of provider networks connected to each other.",
        { visual: "network-scale" },
        {
          real: "\"Is it my Wi-Fi or the internet?\" Try opening your router's settings page. If that loads but websites do not, your LAN is fine and the problem is on the provider's side.",
        },
      ],
      check: {
        q: "A company connects its head office to a branch in another city over a line rented from a provider. What is that link?",
        options: ["A LAN", "A WAN", "A hub", "A topology"],
        answer: 1,
        why: "A WAN connects networks across long distances, usually over a provider's lines. Each office on its own is a LAN.",
      },
    },
  ],
  quiz: [
    {
      q: "What is a packet?",
      options: [
        "A type of network cable",
        "A small piece of data with source and destination addresses",
        "A program that speeds up downloads",
        "The plug at the end of an Ethernet cable",
      ],
      answer: 1,
      why: "Data is split into packets, and each one is labelled with where it came from and where it is going.",
    },
    {
      q: "Which device connects two different networks, such as your home and your internet provider?",
      options: ["Hub", "Switch", "Router", "Access point"],
      answer: 2,
      why: "Routers move packets between networks. Switches and hubs connect devices inside one network.",
    },
    {
      q: "Why did switches replace hubs?",
      options: [
        "Switches are wireless",
        "Switches send data only to the port that needs it",
        "Hubs need fibre cables",
        "Hubs can connect only two devices",
      ],
      answer: 1,
      why: "A hub repeats everything to every port. A switch forwards only to the destination, which is faster and more private.",
    },
    {
      q: "Why are the wires in a network cable twisted in pairs?",
      options: [
        "To make the cable stronger",
        "To cancel out electrical interference",
        "To make it cheaper to produce",
        "To carry electrical power",
      ],
      answer: 1,
      why: "Twisting makes interference hit both wires of a pair equally, so it cancels out at the other end.",
    },
    {
      q: "You need to link two buildings 800 metres apart. Which medium fits best?",
      options: ["Copper twisted pair", "Fibre optic", "A longer patch cable", "A hub in the middle"],
      answer: 1,
      why: "Copper is limited to about 100 metres per run. Fibre reaches kilometres and is not affected by electrical interference.",
    },
    {
      q: "Which topology keeps working after the most cable failures?",
      options: ["Bus", "Star", "Ring", "Mesh"],
      answer: 3,
      why: "A mesh has many alternative paths, so traffic can go around a broken link.",
    },
    {
      q: "Wi-Fi works on your laptop and you can open your router's settings page, but no website loads. Where is the problem most likely?",
      options: ["In your laptop's Wi-Fi", "In your LAN cabling", "On the WAN side, towards your provider", "In the website you tried"],
      answer: 2,
      why: "Reaching the router proves the LAN works. If nothing beyond it loads, look at the connection to the provider.",
    },
    {
      q: "In T568B, which wire goes on pin 1?",
      options: ["Blue", "White/orange", "Brown", "Green"],
      answer: 1,
      why: "T568B starts white/orange, orange, white/green, blue, white/blue, green, white/brown, brown.",
    },
  ],
  tips: [
    "Check the physical things first: is it plugged in, is the link light on, is Wi-Fi switched on? A surprising share of network problems end here.",
    "Link lights tell you a lot. No light means no connection at all. Many ports use a different colour for a slower link.",
    "T568B order: white/orange, orange, white/green, blue, white/blue, green, white/brown, brown. Striped wires sit on the odd pins, and the green pair is split around the blue pair in the middle.",
    "Restarting a home router fixes many problems because it is a small computer that has been running for months. Wait 30 seconds before switching it back on.",
    "When you describe a problem, say what works as well as what does not. \"I can print but not browse\" narrows it down far more than \"the network is down\".",
  ],
};
