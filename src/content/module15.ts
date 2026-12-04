import type { Module } from "./types";

export const module15: Module = {
  slug: "cloud-networking",
  title: "Cloud networking",
  summary: "Virtual networks, subnets, route tables, gateways and security groups: the ideas you know, running in someone else's data centre.",
  lessons: [
    {
      slug: "same-ideas-new-names",
      title: "The same ideas with new names",
      body: [
        "Companies now run much of their equipment in the cloud: rented servers in the data centres of Amazon (AWS), Microsoft (Azure) or Google. There are no cables to plug in, but there is still a network, and someone has to design it.",
        "Nearly everything maps onto what you already know. You get a private address range and call it a **virtual network**: a VPC on AWS and Google, a VNet on Azure. You cut it into **subnets**, exactly as in module 3.",
        "Each subnet is tied to a **route table**, which works like the routing table in module 4. An **internet gateway** is the door to the internet. A subnet whose route table has a default route to that gateway is a **public subnet**. One without it is a **private subnet**.",
        "A standard layout has three layers. Select each one.",
        { visual: "cloud-tiers" },
        "Two things are different from an office network. First, **nothing is reachable until you allow it**: a new server has no way in from the internet by default. Second, a cloud region is split into **availability zones**, which are separate data centres. You spread your subnets over at least two, so that losing one building does not stop the service.",
        {
          real: "Job adverts for network roles now ask for cloud knowledge almost as often as for Cisco. You do not need to be a cloud architect. You need to be able to look at a virtual network and say why a server can or cannot be reached.",
        },
      ],
      tricks: [
        "Translation table: **VPC or VNet** is your network. **Subnet** is a subnet. **Route table** is a routing table. **Security group** is a firewall around one server. **Internet gateway** is the edge router.",
        "Public or private is decided by one line: does the subnet's route table send **0.0.0.0/0** to an internet gateway?",
        "Cloud providers keep a few addresses in every subnet for themselves. On AWS it is five, so a /24 gives 251 usable addresses, not 254.",
        "All three big providers have a free tier. Building one virtual network with a public and a private subnet teaches more than a week of reading.",
      ],
      check: {
        q: "What makes a cloud subnet a public subnet?",
        options: ["Its name contains the word public", "Its route table has a default route to an internet gateway", "It uses public IP addresses for every server", "It has no security group"],
        answer: 1,
        why: "The route table decides. Without a route to an internet gateway, nothing in the subnet can be reached from the internet, whatever it is called.",
      },
    },
    {
      slug: "security-groups",
      title: "Security groups: the firewall around each server",
      body: [
        "In the cloud, the main firewall is not a box at the edge. It is a **security group**: a set of rules wrapped around each individual server.",
        "A security group is a list of what is allowed in and out, by protocol, port and source. Everything not on the list is denied. There are no deny rules, only allows.",
        "It is **stateful**, like the firewall in module 7. If you allow a request in, the reply is allowed out without a rule of its own.",
        "The feature that makes security groups powerful is that a rule's source can be **another security group** in place of an address range. The database group can say: allow port 5432 from the application servers' group. Add a tenth application server and it is covered at once, with no addresses to update.",
        "There is a second, coarser filter called a **network ACL**. It applies to a whole subnet, is stateless, and reads its rules in order like the ACLs in module 10. Most designs leave it open and do the real work in security groups.",
        { visual: "cloud-match" },
        {
          real: "The most common cloud security mistake is a rule allowing SSH or a database port from 0.0.0.0/0, which means from the entire internet. Automated scanners find such a port within minutes. Allow management ports only from your own office address or over a VPN.",
        },
      ],
      tricks: [
        "A server in the cloud is unreachable? Check in this order: **security group**, **route table**, **network ACL**, then the server's own firewall and whether the service is running.",
        "**0.0.0.0/0** as a source means everyone on the internet. It is correct for port 443 on a public website and wrong for almost everything else.",
        "Security group: stateful, allow only, per server. Network ACL: stateless, allow and deny, per subnet. That comparison is a standard interview question.",
        "Name your groups after their role, such as web, app and db, and reference groups from each other instead of typing addresses.",
      ],
      check: {
        q: "You allow inbound port 443 in a security group. What else do you need for the replies to get out?",
        options: ["An outbound rule for port 443", "Nothing, because security groups are stateful", "A network ACL", "A NAT gateway"],
        answer: 1,
        why: "A stateful firewall remembers each allowed connection and lets its replies through automatically.",
      },
    },
    {
      slug: "connecting-it-all",
      title: "Connecting clouds, offices and users",
      body: [
        "A cloud network is rarely alone. It has to reach the office, other cloud networks and the public.",
        "**The office.** A **site-to-site VPN** builds an encrypted tunnel over the internet between the office router and the cloud network. Larger companies rent a private line for the same purpose: Direct Connect on AWS, ExpressRoute on Azure. For this to work the address ranges must not overlap, so plan them together.",
        "**Other cloud networks.** **Peering** joins two virtual networks so that they can route to each other privately. With many networks, a central hub does the same job, called a transit gateway on AWS.",
        "**The public.** Visitors do not connect to your servers directly. They reach a **load balancer**, which spreads them over several servers and stops sending traffic to any server that fails its health check.",
        "**Private servers going out.** A server in a private subnet still needs updates. A **NAT gateway** in a public subnet lets it start connections outwards while staying unreachable from outside, which is the NAT of module 4 again.",
        "**Names.** Each provider has a DNS service, such as Route 53 on AWS, that points your domain at the load balancer.",
        {
          tip: "When an office design and a cloud design meet, the first question is always the address plan. If the office uses 10.0.0.0/16 and someone builds the cloud network on 10.0.0.0/16 as well, the two can never be connected without renumbering one of them.",
        },
      ],
      tricks: [
        "Plan non-overlapping ranges from day one, for example 10.0.0.0/16 for the office and 10.10.0.0/16, 10.20.0.0/16 for cloud networks.",
        "A load balancer marks a server unhealthy when its health check fails. If a site returns errors while the servers look fine, check that the security group allows the health check in.",
        "Peering is not transitive: if A peers with B and B with C, A still cannot reach C. That is the reason hub designs exist.",
        "NAT gateways and data leaving the cloud cost money per gigabyte. Knowing that a design choice has a monthly price is part of the job in the cloud.",
      ],
      check: {
        q: "Servers in a private subnet need to download security updates but must not be reachable from the internet. What do you add?",
        options: ["A public IP address on each server", "A NAT gateway in a public subnet, and a default route to it", "An internet gateway route in the private subnet", "A security group rule allowing all inbound traffic"],
        answer: 1,
        why: "A NAT gateway lets connections start from inside and lets only the replies back. The other options make the servers reachable.",
      },
    },
  ],
  quiz: [
    { q: "What is a VPC or VNet?", options: ["A type of cable", "Your own private virtual network inside a cloud provider", "A physical router you rent", "A DNS record"], answer: 1, why: "It is a private address range in the cloud that you divide into subnets and control with route tables and security rules." },
    { q: "What decides where a cloud subnet sends traffic for other networks?", options: ["Its security group", "Its route table", "Its availability zone", "Its name"], answer: 1, why: "Every subnet is associated with a route table, which works like a router's routing table." },
    { q: "Why are subnets spread over two or more availability zones?", options: ["To get more IP addresses", "So that the service survives one data centre failing", "Because one zone only allows one subnet", "To avoid using security groups"], answer: 1, why: "Zones are separate data centres. Spreading across them is the cloud version of redundant switches." },
    { q: "Which statement about security groups is true?", options: ["They are stateless and need rules in both directions", "They are stateful and contain only allow rules", "They apply to a whole subnet", "They route traffic between subnets"], answer: 1, why: "Security groups wrap individual servers, remember connections, and deny whatever is not allowed." },
    { q: "A security group rule allows SSH, port 22, from 0.0.0.0/0. What does that mean?", options: ["SSH is allowed from inside the subnet only", "SSH is allowed from every address on the internet", "SSH is blocked", "SSH is allowed from the office only"], answer: 1, why: "0.0.0.0/0 matches every address. Management ports should be limited to known sources." },
    { q: "What does a load balancer do when one of its servers fails a health check?", options: ["Restarts the server", "Stops sending visitors to that server", "Shuts down the whole service", "Deletes the security group"], answer: 1, why: "Traffic goes only to healthy servers, so visitors do not notice a single failure." },
    { q: "How is an office network normally joined to a cloud network?", options: ["With a longer cable", "With a site-to-site VPN or a private line", "By using the same IP range in both", "With a load balancer"], answer: 1, why: "A VPN tunnel or a dedicated line carries private traffic between the two, as long as the address ranges do not overlap." },
    { q: "Network A is peered with B, and B with C. Can A reach C through B?", options: ["Yes, always", "No, peering is not transitive", "Only over HTTPS", "Only if all three use the same range"], answer: 1, why: "Each peering connects exactly two networks. A and C need their own connection or a central hub." },
  ],
  tips: [
    "Virtual network, subnet, route table, gateway, firewall rule: it is the network you already know, configured in a web page.",
    "Unreachable server: security group, route table, network ACL, the server's firewall, the service.",
    "Public things go in public subnets and should be few. Everything else is private.",
    "Never open management or database ports to 0.0.0.0/0.",
    "Agree address ranges across offices and clouds before anything is built.",
    "Use a free tier account to build one small network by hand. Then delete it, so that it costs nothing.",
  ],
};
