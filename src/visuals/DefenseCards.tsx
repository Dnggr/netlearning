const cards = [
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

// Questions a panel asks about a network design. Select one to see how to answer it.
export function DefenseCards() {
  return (
    <div className="grid gap-2">
      {cards.map((card) => (
        <details key={card.q} className="group rounded-lg border-2 border-ink bg-surface open:bg-panel">
          <summary className="cursor-pointer px-4 py-3 font-bold transition-transform hover:translate-x-1">{card.q}</summary>
          <div className="pop px-4 pb-4">
            <p>
              <strong>What they are really asking:</strong> {card.asks}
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
