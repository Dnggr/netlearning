import type { Module } from "./types";

export const module7: Module = {
  slug: "network-design",
  title: "Designing a network",
  summary: "Core, distribution and access switches, where the firewall goes, planning addresses, the standards to follow, and how to defend your design.",
  lessons: [
    {
      slug: "three-layers",
      title: "Core, distribution and access",
      body: [
        "A network that grows without a plan ends up as switches plugged into switches, and nobody can say what happens when one of them fails. The **hierarchical model** fixes that by giving every switch one of three jobs.",
        "Select each layer in the diagram to see what it does, where it goes and what happens when it fails.",
        { visual: "hierarchy" },
        "The **access layer** is where devices plug in. The **distribution layer** gathers the access switches, routes between VLANs and applies the rules. The **core layer** is the fast backbone that joins everything together.",
        "The benefit is that every problem has a known size. A failed access switch affects one floor. A fault in one building's distribution stays in that building. And the core is kept so simple that it rarely gives trouble.",
        {
          tip: "How to recognise each one in a diagram. Access: PCs and phones hang off it. Distribution: only switches connect to it, and it holds the VLAN gateways. Core: it connects distribution switches, servers and the firewall, and nothing else.",
        },
        {
          real: "The core switch belongs in the main equipment room, on backup power, as a pair. If someone proposes plugging a printer into the core because a port happens to be free, the answer is no: end devices go on access switches.",
        },
      ],
      check: {
        q: "Which layer normally holds the default gateways for the VLANs and applies rules between them?",
        options: ["Access", "Distribution", "Core", "The provider"],
        answer: 1,
        why: "Distribution is the control point: routing between VLANs and filtering happen there. Access connects devices, and the core only moves traffic fast.",
      },
    },
    {
      slug: "right-size",
      title: "Choosing the right size",
      body: [
        "Three layers are right for a campus and wrong for a shop with ten people. A design that is too big wastes money, and one that is too small cannot grow. Good design matches the model to the size.",
        { visual: "design-size" },
        "Merging core and distribution into one pair of switches is called a **collapsed core**. It keeps the benefits that matter, redundancy and a clear place for routing, while halving the number of expensive switches. Most networks you will meet are built this way.",
        "Whatever the size, **redundancy** follows one rule: no single cable or device above the access layer should be able to stop everyone. That is why core and distribution switches come in pairs, and why every access switch has two uplinks.",
        {
          real: "The usual trigger for adding a distribution layer is a second building. Running every access switch in building B back to a core in building A needs a lot of long fibre. A distribution pair in building B needs two fibres.",
        },
      ],
      check: {
        q: "A company has 250 users on three floors of one building. Which design fits best?",
        options: [
          "One large switch for everyone",
          "A collapsed core with an access switch on each floor",
          "A full three-layer design with separate core and distribution",
          "A hub on each floor",
        ],
        answer: 1,
        why: "One building does not need a separate distribution layer. A pair of layer 3 switches as the collapsed core, with access switches on each floor, gives redundancy without the extra cost.",
      },
    },
    {
      slug: "firewall-placement",
      title: "Where the firewall goes",
      body: [
        "A firewall decides which traffic may pass between parts of the network that trust each other differently. It can only inspect what flows through it, so **where you put it** matters as much as its rules.",
        "The order from outside to inside is: the provider's line, the edge router if you have one, then the firewall, then your core. Nothing from the internet should be able to reach a switch without crossing the firewall first.",
        "The firewall divides the network into **zones**. Try sending traffic between them.",
        { visual: "firewall-zones" },
        "Servers that the public must reach, such as a website or a mail server, go in their own zone called a **DMZ**. If one of them is broken into, the attacker is in the DMZ and still has a firewall between them and your staff and data.",
        "Rules are read from the top down, and the first one that matches wins. A good rule set allows what is needed, by name, and ends by denying everything else. This is called **least privilege**.",
        {
          tip: "A second layer of defence sits inside: rules on the distribution switches or an internal firewall between VLANs, so that a problem in the guest network cannot spread to finance. Relying on the edge firewall alone is the most common weakness in student designs.",
        },
      ],
      check: {
        q: "Why is a public web server placed in a DMZ and not in the inside network?",
        options: [
          "It makes the website faster",
          "If the server is broken into, the attacker still cannot reach the inside network",
          "Servers need a different kind of cable",
          "So that it does not need an IP address",
        ],
        answer: 1,
        why: "A server reachable from the internet is the most likely thing to be attacked. The DMZ keeps a firewall between it and everything that matters.",
      },
    },
    {
      slug: "planning",
      title: "Planning a design step by step",
      body: [
        "A design starts with questions, not with equipment. Work through these in order.",
        "**1. Requirements.** How many users and devices, in which rooms and buildings? Which applications matter most? How much downtime is acceptable? What is the budget, and how much growth is expected in three to five years?",
        "**2. Groups.** Which devices have different security needs? Staff, guests, servers, phones, cameras and network management each get their own VLAN.",
        "**3. Addresses.** Give each VLAN a subnet sized for its devices plus growth. Use a rule a stranger could follow, such as VLAN 20 using the network with 20 in it.",
        { visual: "subnet-planner" },
        "**4. Topology.** Choose the size of hierarchy from the last lesson, then add the redundant links.",
        "**5. Equipment.** Only now pick devices: count the ports per closet, add about a quarter spare, check uplink speed, and check the power budget for phones and access points.",
        "**6. Security and services.** Place the firewall and the zones. Decide where DHCP, DNS and the servers live.",
        "**7. Documentation.** Draw a physical diagram (what is cabled to what), a logical diagram (VLANs, subnets, routing), and an address table. A design nobody else can read is not finished.",
        {
          real: "The most common planning mistake is sizing for today. A subnet that is exactly full on day one means renumbering a department within the year. Leave room.",
        },
      ],
      check: {
        q: "A department has 60 devices and is expected to grow. Which subnet size is the sensible choice?",
        options: ["A /26, with room for 62", "A /25, with room for 126", "A /30, with room for 2", "A /16, with room for 65,534"],
        answer: 1,
        why: "A /26 fits 62 devices, which leaves almost no room once you count the gateway and any growth. A /25 gives headroom without wasting a huge range.",
      },
    },
    {
      slug: "standards",
      title: "The standards to know",
      body: [
        "Equipment from different makers works together because everyone builds to the same published **standards**. Naming the right standard also shows that your design choices were not arbitrary.",
        "The **IEEE 802** family covers local networks. **802.3** is wired Ethernet. **802.11** is Wi-Fi. **802.1Q** covers VLAN tagging and, these days, spanning tree as well. **802.1X** makes a device log in before its port opens. **802.3af**, **at** and **bt** deliver power over the network cable.",
        "Some familiar names have moved. Spanning tree was **802.1D** and its faster version **802.1w**, and link bundling (LACP) was **802.3ad**. Spanning tree now lives inside **802.1Q**, and link bundling inside **802.1AX**. Exams and engineers still use the old names, so learn both.",
        "**Power over Ethernet** is quoted twice: what the switch port supplies, and what reaches the device after the cable loses some. 802.3af gives 15.4 watts at the port and 12.95 at the device, 802.3at gives 30 and 25.5, and 802.3bt reaches 90 and 71.3. A camera or an access point lists the figure it needs at the device.",
        "**TIA-568** covers cabling: the wire order in a plug, the cable categories, and the length limit. The whole path from switch to PC, patch cords included, may be **100 metres**. The fixed cable in the wall, called the permanent link, may be **90 metres**. The remaining 10 metres is the budget for all the patch cords, so long cords mean a shorter run in the wall.",
        "The internet's own rules are published as **RFCs**. The one you will cite most is **RFC 1918**, which defines the private address ranges.",
        { visual: "standards-match" },
        "Cable categories matter for speed. **Cat 5e** carries 1 Gbps, and 2.5 Gbps, to 100 metres. **Cat 6** carries 1 and 5 Gbps to 100 metres, but 10 Gbps only to 37 metres, or up to 55 in good conditions. **Cat 6A** carries 10 Gbps for the full 100 metres, which is the reason to specify it. Beyond that, or between buildings, use fibre.",
        {
          tip: "For new work, Cat 6A to the desks and fibre between closets is a choice you can defend for the next fifteen years. Cables in walls are the most expensive part of a network to replace.",
        },
      ],
      check: {
        q: "Which standard defines the tag that tells VLANs apart on a trunk?",
        options: ["IEEE 802.11", "IEEE 802.1Q", "TIA-568", "RFC 1918"],
        answer: 1,
        why: "802.1Q inserts a tag carrying the VLAN number into each frame on a trunk. 802.11 is Wi-Fi, TIA-568 is cabling and RFC 1918 is private addressing.",
      },
    },
    {
      slug: "defending-your-design",
      title: "Defending your design",
      body: [
        "Sooner or later you present a design to people whose job is to find its weak points: a panel, a manager, a client. They are not testing whether you can draw. They are testing whether every part of the drawing has a reason.",
        "A simple structure works for almost every question: **requirement, decision, reason, trade-off**. \"We needed the network to survive one failure, so we used two core switches, because a single one would stop the whole company. It costs more, and we judged an outage to cost more still.\"",
        "These are the questions that come up again and again. Open each one before your defence and prepare your own answer.",
        { visual: "defense-cards" },
        "Three habits make a defence go well. **Use numbers**: users, ports, addresses, costs. **Know your weak points** and raise them yourself, with the reason you accepted them. **Say what you would do with more money**, which shows that the limits were choices and not oversights.",
        {
          tip: "When you do not know an answer, say so, and then say how you would find out. \"I have not tested that. I would check it by unplugging the uplink and watching traffic\" is a strong answer. A confident guess that turns out wrong is the worst one.",
        },
        {
          real: "Panels almost always ask the single-point-of-failure question, because most student designs have one: a single firewall, a single uplink to the provider, or one switch that every server hangs from. Find yours before they do.",
        },
      ],
      check: {
        q: "A panel member asks why your design has two core switches. Which answer is strongest?",
        options: [
          "Because that is how it is usually done",
          "Because the textbook shows two",
          "With one, a single failure stops all 300 users. The second costs less than an hour of that outage",
          "Because two looks more professional",
        ],
        answer: 2,
        why: "It names the requirement, the risk and the cost. The other answers give no reason the panel can weigh.",
      },
    },
  ],
  quiz: [
    {
      q: "What is the main job of the core layer?",
      options: ["Connecting PCs and printers", "Moving traffic between parts of the network as fast as possible", "Filtering traffic between VLANs", "Handing out IP addresses"],
      answer: 1,
      why: "The core is the backbone. It is kept simple and fast, and it does not connect end users or do heavy filtering.",
    },
    {
      q: "Where does a desktop PC plug in?",
      options: ["The core switch", "The distribution switch", "An access switch", "The firewall"],
      answer: 2,
      why: "End devices always connect to the access layer.",
    },
    {
      q: "What is a collapsed core?",
      options: [
        "A core switch that has failed",
        "Core and distribution combined in one pair of switches",
        "A network with no switches",
        "Access and core combined, with no routing",
      ],
      answer: 1,
      why: "In small and medium networks one pair of layer 3 switches does both the core and the distribution job.",
    },
    {
      q: "Why does each access switch have two uplinks to different distribution switches?",
      options: ["To double the number of VLANs", "So that one failed cable or switch does not cut off its users", "Because one cable cannot carry a trunk", "To save power"],
      answer: 1,
      why: "Redundant uplinks mean a single failure above the access layer does not disconnect anyone.",
    },
    {
      q: "Where is the edge firewall placed?",
      options: ["Between the access switches and the PCs", "Between the provider and your core", "Behind the servers", "Next to the printer"],
      answer: 1,
      why: "Every packet entering or leaving the network must pass through it, so it sits at the edge, in front of the core.",
    },
    {
      q: "Which traffic should a firewall block by default?",
      options: ["Inside to internet", "Internet to the DMZ web server on port 443", "DMZ to inside", "Guest Wi-Fi to internet"],
      answer: 2,
      why: "If a DMZ server is taken over, this rule is what stops the attacker reaching the inside network.",
    },
    {
      q: "What is the maximum length of a copper cable run under TIA-568?",
      options: ["55 metres", "90 metres", "100 metres", "305 metres"],
      answer: 2,
      why: "100 metres for the whole path, of which the fixed cable in the wall may be 90. The other 10 is the allowance for patch cords at both ends.",
    },
    {
      q: "What comes first when you design a network?",
      options: ["Choosing the switch model", "Gathering the requirements", "Drawing the rack layout", "Configuring VLANs"],
      answer: 1,
      why: "Users, locations, applications, uptime, budget and growth decide everything that follows.",
    },
  ],
  tips: [
    "Access connects devices. Distribution routes and filters. The core moves traffic fast and does nothing else.",
    "Never plug end devices into the core, and never let traffic reach the inside without crossing the firewall.",
    "One building usually means a collapsed core. Several buildings usually mean a distribution pair in each.",
    "Give every group with different security needs its own VLAN, and make the VLAN number visible in the subnet.",
    "Size subnets and switches for growth: about a quarter spare ports, and never a subnet that is full on day one.",
    "For every part of a design be ready to say: the requirement, the decision, the reason and the trade-off.",
    "Find your single points of failure before the panel does, and have a reason for each one you kept.",
  ],
};
