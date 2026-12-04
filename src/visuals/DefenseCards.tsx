const defense = [
  {
    q: "Why did you choose this topology?",
    asks: "Whether the design came from the requirements or from habit.",
    answer: "Start from the numbers: how many users, how many floors or buildings, and how much growth. Then name the model and why it fits. \"With 300 users on four floors, a collapsed core gives us redundancy without the cost of a separate distribution layer.\"",
  },
  {
    q: "What happens if this switch fails?",
    asks: "Whether you have found your single points of failure.",
    answer: "Walk through it device by device. An access switch failing affects only its own users. Core and distribution are in pairs, with two uplinks from every access switch, so losing one changes nothing for users. If something is a single point of failure, say so and explain why you accepted it, usually cost.",
  },
  {
    q: "Why is the firewall placed there?",
    asks: "Whether traffic can get in or out without being inspected.",
    answer: "Show that every path between the internet and the inside crosses the firewall, that public servers sit in a DMZ, and that the inside cannot be reached from the DMZ. Point at the diagram while you say it.",
  },
  {
    q: "Why these VLANs and subnets?",
    asks: "Whether your addressing has a logic someone else could follow.",
    answer: "Explain the rule: one VLAN per group with different security needs, each sized for its devices plus growth, numbered so the VLAN ID and the subnet match (VLAN 20 is 10.10.20.0). A plan with a visible rule is easy to extend and to troubleshoot.",
  },
  {
    q: "Which standards does this follow?",
    asks: "Whether equipment from different makers will work together, and whether the cabling will pass inspection.",
    answer: "Name them where they apply: TIA-568 cabling with runs under 100 metres, IEEE 802.3 Ethernet, 802.1Q trunks, 802.11 Wi-Fi, 802.3at power for access points, private addressing from RFC 1918.",
  },
  {
    q: "How does it handle growth?",
    asks: "Whether the design still works in three years.",
    answer: "Give numbers: free ports per switch, spare addresses per subnet, spare uplink capacity. Then say what you would add first, and show that adding it does not mean redesigning the rest.",
  },
  {
    q: "Why did you not choose something cheaper?",
    asks: "Whether you can separate what is needed from what is nice to have.",
    answer: "Tie each cost to a requirement or a risk. \"The second core switch costs this much. Without it, one failure stops the whole company, and an hour of that costs more.\" If you cannot tie a cost to anything, the panel is right and you should cut it.",
  },
  {
    q: "How do you know it works?",
    asks: "Whether you tested it or only drew it.",
    answer: "Show evidence: a simulation or lab build, ping and traceroute results between VLANs, a failover test where you unplugged a link and traffic kept flowing, and the saved configurations.",
  },
];

type Card = { q: string; asks: string; answer: string };

// Questions with a model answer. Select one to open it.
function Cards({ cards, asks }: { cards: Card[]; asks: string }) {
  return (
    <div className="grid gap-2">
      {cards.map((card) => (
        <details key={card.q} className="group rounded-lg border-2 border-ink bg-surface open:bg-panel">
          <summary className="cursor-pointer px-4 py-3 font-bold transition-transform hover:translate-x-1">{card.q}</summary>
          <div className="pop px-4 pb-4">
            <p>
              <strong>{asks}</strong> {card.asks}
            </p>
            <p className="mt-2">
              <strong>A strong answer:</strong> {card.answer}
            </p>
          </div>
        </details>
      ))}
    </div>
  );
}

export const DefenseCards = () => <Cards cards={defense} asks="What they are really asking:" />;

const technical: Card[] = [
  { q: "What happens when you type a web address and press Enter?", asks: "Whether you can connect DNS, ARP, routing, TCP and HTTP into one story.", answer: "Go in order and keep it to a minute. The PC resolves the name with DNS. The address is in another network, so it uses ARP to find the gateway's MAC address and sends the packet there. Routers forward it hop by hop, and NAT swaps the private source address on the way out. TCP does its three-way handshake with the server, TLS sets up encryption, and the browser sends an HTTP GET. Then offer to go deeper on any step." },
  { q: "What is the difference between a hub, a switch and a router?", asks: "Whether you think in layers.", answer: "A hub repeats every signal out of every port, at layer 1. A switch reads MAC addresses and sends a frame only to the right port, at layer 2. A router reads IP addresses and moves packets between networks, at layer 3. Add one consequence: a switch separates collision domains and a router separates broadcast domains." },
  { q: "What is a VLAN, and why would you use one?", asks: "Whether you know the reason and not only the definition.", answer: "A VLAN splits one switch into separate layer 2 networks. Use it to keep groups apart for security, to keep broadcasts small, and to group people by role rather than by which socket they sit at. Mention that VLANs need a router or layer 3 switch to talk to each other, and a trunk to cross between switches." },
  { q: "What is the difference between TCP and UDP?", asks: "Whether you can pick the right one for a job.", answer: "TCP sets up a connection, numbers the data and resends what is lost, so everything arrives in order: web, email, file transfer. UDP just sends, with no handshake and no resending, so it is faster: voice, video, DNS lookups. Give one example of each without being asked." },
  { q: "What subnet is 192.168.10.77/27 in?", asks: "Whether you can subnet quickly and out loud.", answer: "Say your working: /27 is 255.255.255.224, the block size is 32, the blocks start at 0, 32, 64, 96. 77 is in the 64 block. Network 192.168.10.64, broadcast .95, hosts .65 to .94, 30 usable. Speaking the method matters more than speed, because it shows you are not guessing." },
  { q: "What is the default gateway for?", asks: "Whether you understand how a PC decides where to send a packet.", answer: "A PC compares the destination with its own network using the mask. If the destination is local, it sends directly. If not, it sends the packet to the default gateway, the router that leads out of its network. A wrong gateway gives the classic symptom: local works, everything else fails." },
  { q: "What does DHCP do, and what happens when it fails?", asks: "Whether you recognise the symptom on a real PC.", answer: "DHCP hands out an address, mask, gateway and DNS server in four messages: discover, offer, request, acknowledge. When no server answers, a Windows PC gives itself a 169.254 address and reaches nothing. Then say what you would check: the server, the pool, and the helper address if the server is in another VLAN." },
  { q: "What is NAT, and why do we need it?", asks: "Whether you understand private addresses.", answer: "Private addresses such as 192.168.x.x cannot be routed on the internet. NAT on the edge router replaces the private source address with the public one and remembers the swap, using port numbers to tell connections apart, so thousands of devices share one public address." },
  { q: "How does a switch learn where devices are?", asks: "Whether you know the MAC address table.", answer: "It reads the source MAC address of every frame that arrives and records the port it came in on. For a destination it knows, it sends the frame out of that one port. For one it does not know, or for a broadcast, it floods the frame out of every port except the one it arrived on." },
  { q: "What is the difference between a static route and a dynamic route?", asks: "Whether you know when each is appropriate.", answer: "A static route is typed in by hand: simple and predictable, good for small networks and default routes, but it does not adapt when a link fails. A dynamic route is learned from a routing protocol such as OSPF, which finds new paths by itself. Mention administrative distance: static 1, OSPF 110." },
];
export const TechnicalCards = () => <Cards cards={technical} asks="What they are listening for:" />;

const behavioural: Card[] = [
  { q: "Tell me about a problem you troubleshot.", asks: "Whether you have a method, or guess.", answer: "Use the shape: situation, what you checked and in what order, what you found, how you fixed it, how you proved it, what you did to stop it returning. A lab problem counts. \"In my Packet Tracer project VLAN 20 could not reach the server. Ping to the gateway worked, so I looked past the switch. show interfaces trunk showed VLAN 20 was not allowed. I added it, retested, and added a trunk check to my test table.\"" },
  { q: "A user says the internet is down. What do you do?", asks: "Whether you ask questions before touching anything.", answer: "First scope it: is it only this user or everyone, and what changed? Then test from near to far: the PC's address, the gateway, an internet address, a name. Name the conclusion each result leads to. Finish with: fix, confirm with the user, write it up." },
  { q: "You do not know the answer to a question. What do you say?", asks: "Whether you are honest and can find things out.", answer: "\"I do not know that yet. Here is what I do know that is close to it, and here is how I would find out.\" Then actually reason from what you know. Interviewers ask questions past your level on purpose to see this." },
  { q: "You have no work experience. Why should we hire you?", asks: "Whether you have done anything real on your own.", answer: "Point at evidence: the project you built and documented, the labs you can do without notes, the certificate you are working towards. \"I have not been paid to do this yet, but I designed, built, tested and wrote up a three-VLAN office network, and I can walk you through it.\"" },
  { q: "How do you handle an angry user?", asks: "Whether you stay calm and keep the user informed.", answer: "Listen without interrupting, repeat the problem back so they know you understood, say what you will do next and when you will update them, and then do it. People are rarely angry about the fault itself. They are angry about not knowing what is happening." },
  { q: "You made a change and it broke something. What do you do?", asks: "Whether you own mistakes and work safely.", answer: "Undo the change first to restore service, tell the people affected, then work out what went wrong. Explain how you prevent it: save the configuration before changing it, change one thing at a time, do risky work in a maintenance window, have a way back." },
  { q: "How do you keep learning?", asks: "Whether you will still be growing in two years.", answer: "Be specific: the certificate you are studying for, the lab you run at home, what you built last month, what you are learning next. Vague answers about passion do not count. Evidence does." },
  { q: "Do you have any questions for us?", asks: "Whether you care about the work.", answer: "Always have two or three. \"What does the network look like: sites, vendors, size? What would my first month involve? How does the team handle changes and documentation? What does someone who does well in this role do differently?\"" },
];
export const BehaviouralCards = () => <Cards cards={behavioural} asks="What they are listening for:" />;
