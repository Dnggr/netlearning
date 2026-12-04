import type { Module } from "./types";

export const module9: Module = {
  slug: "cause-effect-solution",
  title: "Cause, effect, solution",
  summary: "Work back from what the user sees to what is really wrong, fix it, and stop it coming back.",
  lessons: [
    {
      slug: "the-chain",
      title: "From effect back to cause",
      body: [
        "Every network fault has three parts. The **effect** is what somebody notices: \"the internet is slow\". The **cause** is what is actually wrong: a damaged cable. The **solution** is what removes the cause.",
        "Users report effects, and beginners treat effects. Restarting the switch makes the slowness go away for a day, and then it returns, because the cable is still damaged. A fault is only solved when you can name its cause.",
        "One effect can have several causes. \"Cannot reach the server\" might be a cable, a VLAN, an address, a route or a firewall rule. Your job is to find evidence that rules causes out until one is left. Module 6 gave you the method. This module gives you the catalogue.",
        "Open a few of these and notice the pattern: each has an effect, a cause, a solution, and a command that proves it.",
        { visual: "fault-library" },
        {
          tip: "A good test for whether you found the cause: can you explain why the effect appeared when it did, and why it affected those people and not others? If you cannot, keep looking.",
        },
        {
          real: "\"It works again after a restart\" is not a solution. It tells you the cause is something a restart clears for a while: a full table, a memory leak, an expired lease. Write down what you saw before restarting, or the evidence is gone.",
        },
      ],
      check: {
        q: "The office Wi-Fi drops every afternoon. Restarting the access point helps until the next day. What have you found?",
        options: ["The cause", "The solution", "A way to hide the effect for a while", "Proof that the access point is broken"],
        answer: 2,
        why: "The fault returns, so its cause is still there. The restart only clears the effect. Something builds up during the day, and that is what to look for.",
      },
    },
    {
      slug: "switching-faults",
      title: "Faults in the switched network",
      body: [
        "Faults at layers 1 and 2 share a signature: the problem stays inside one network. Devices cannot reach their own gateway, or get an address from the wrong range, or a single port misbehaves.",
        "The evidence comes from four commands. **show interfaces status** tells you whether each port is up, and at what speed and duplex. **show vlan brief** tells you which VLAN each port is in. **show interfaces trunk** tells you which VLANs cross each trunk. **show mac address-table** tells you which device the switch has seen on which port.",
        "Match each effect to its most likely cause.",
        { visual: "fault-switching" },
        "Notice how much the scope tells you. One port: the cable, the device or that port's settings. One VLAN across a link: the trunk. Everybody at once, with every light flashing: a loop.",
        {
          real: "A switching loop is the one fault that can take down an entire building in seconds. A single broadcast is copied round and round until the switches have no capacity for anything else. It is nearly always caused by someone connecting two wall sockets together or plugging a small unmanaged switch in twice.",
        },
      ],
      check: {
        q: "VLAN 30 works on the first switch. On the second switch, only VLAN 30 devices are cut off. What do you check first?",
        options: ["The default route on the router", "The allowed VLANs on the trunk between the switches", "The DNS server", "The provider's line"],
        answer: 1,
        why: "Other VLANs cross the link, so the cable is fine. One VLAN failing between two switches points at the trunk's allowed list, or at the VLAN not existing on the second switch.",
      },
    },
    {
      slug: "routing-faults",
      title: "Faults in routing and services",
      body: [
        "Faults at layer 3 and above have a different signature: the local network works, and something further away does not.",
        "Routing has a rule that explains half of these faults: **a conversation needs a route in both directions**. A packet that reaches its destination is worth nothing if the reply has no way back. From the sender's chair, both look exactly the same: no answer.",
        "The other half come from things that sit on the path and make decisions: NAT, ACLs, firewalls, DNS. Here the route is fine, and something is refusing or failing to translate.",
        { visual: "fault-routing" },
        "A useful split: if **ping works and the application does not**, the route is fine, so look at ports and rules. If **nothing works past a certain hop**, look at routing on that hop and the one after it.",
        {
          tip: "When you suspect a missing return route, test from the other end. Ping your own network from the far router. If that fails, you have found it.",
        },
      ],
      check: {
        q: "You can ping a server, but its website will not load. Other websites load. Where do you look?",
        options: ["At the cable to your PC", "At a rule blocking the web port, or the web service itself", "At your default gateway", "At the routing table for a missing route"],
        answer: 1,
        why: "The ping proves the path in both directions. What fails is one port on one server: an ACL or firewall rule, or the web service is not running.",
      },
    },
    {
      slug: "fix-and-prevent",
      title: "Fix it, prove it, prevent it",
      body: [
        "Finding the cause is most of the work. Three steps remain, and skipping them is why the same faults return.",
        "**Fix one thing.** Make the smallest change that removes the cause. Before you change a configuration, save a copy of the old one, so you can go back.",
        "**Prove it.** Repeat the exact test that failed. Then ask the person who reported it to confirm. Then check you have not broken something next to it.",
        "**Prevent it.** Ask why the cause was possible at all. A port in the wrong VLAN is the cause. The root cause may be that nobody labels ports, so the same thing will happen next month.",
        "A common technique is to ask **why** until you reach something you can change for good. The PC lost its connection. Why? Its port was shut down. Why? Port security saw a second device. Why? Someone plugged in a small switch to get more sockets. Why? The room has two sockets for six desks. The lasting solution is more sockets.",
        "Finally, **write it down** in four lines: effect, cause, solution, prevention. The next person, who may be you in a year, will find the answer in a minute.",
        {
          real: "Good teams keep these notes in one searchable place. After a year it is the most valuable document they own, because most tickets are repeats.",
        },
      ],
      check: {
        q: "You moved a port to the right VLAN and the user is working again. What is still missing?",
        options: [
          "Nothing, the job is done",
          "Restarting the switch to be safe",
          "Finding out how the port ended up in the wrong VLAN, and writing the fault down",
          "Replacing the cable",
        ],
        answer: 2,
        why: "The cause is removed, but not the reason it could happen. Without that, and without a record, the same ticket comes back.",
      },
    },
  ],
  quiz: [
    {
      q: "A user says \"the network is slow\". What is that?",
      options: ["A cause", "An effect", "A solution", "A root cause"],
      answer: 1,
      why: "It is what the user notices. The cause still has to be found.",
    },
    {
      q: "A PC shows an address beginning with 169.254. What is the cause?",
      options: ["DNS is not answering", "No DHCP server answered", "The gateway is wrong", "An ACL blocks the PC"],
      answer: 1,
      why: "A device gives itself a 169.254 address when its DHCP request gets no reply.",
    },
    {
      q: "A link is up but slow, and its error counters keep climbing. What is the likely cause?",
      options: ["A missing route", "A duplex mismatch or a damaged cable", "A wrong DNS server", "An empty DHCP pool"],
      answer: 1,
      why: "Errors on a link that is up point at layer 1: the cable, or the two ends disagreeing about duplex.",
    },
    {
      q: "Which command shows the VLAN each switch port belongs to?",
      options: ["show ip route", "show vlan brief", "show access-lists", "show ip dhcp binding"],
      answer: 1,
      why: "show vlan brief lists every VLAN with its ports.",
    },
    {
      q: "A packet reaches the far network, but no reply comes back. What is the likely cause?",
      options: ["The far router has no route back to you", "Your cable is unplugged", "Your PC has no IP address", "The switch is in a loop"],
      answer: 0,
      why: "Routing must work in both directions. The request arrived, so the missing piece is the return route.",
    },
    {
      q: "After you add one deny line to an empty ACL and apply it, all traffic stops. Why?",
      options: [
        "The router restarted",
        "Every ACL ends with a hidden deny for everything not permitted",
        "ACLs switch the interface off",
        "The line was typed in the wrong mode",
      ],
      answer: 1,
      why: "Once an ACL is applied, anything it does not permit is dropped by the implicit deny at the end.",
    },
    {
      q: "The whole building's network crawls and every switch light flashes together. What do you suspect?",
      options: ["A DNS failure", "A switching loop", "A wrong subnet mask on one PC", "An expired DHCP lease"],
      answer: 1,
      why: "Broadcasts circling without end use up every switch. Find and remove the looping cable.",
    },
    {
      q: "What is the difference between a cause and a root cause?",
      options: [
        "There is none",
        "The root cause is the reason the cause was able to happen",
        "The root cause is always a hardware fault",
        "The cause is found by the user and the root cause by the provider",
      ],
      answer: 1,
      why: "The cause explains this fault. The root cause explains why it could happen, and fixing it stops the repeats.",
    },
  ],
  tips: [
    "Users report effects. Do not stop until you can name the cause and show the evidence.",
    "Scope is your best clue: one port, one VLAN, one PC, or everybody.",
    "Ping works but the application does not: look at ports and rules. Nothing works past one hop: look at routing.",
    "Every route needs a way back. Test from the far end as well.",
    "Save the configuration before you change it, change one thing, and repeat the test that failed.",
    "Write four lines for every fault: effect, cause, solution, prevention.",
  ],
};
